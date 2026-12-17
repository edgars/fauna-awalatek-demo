import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { createTestDb, type TestDb } from "../../helpers/db";
import { jsonRequest, makeUser, PASSWORD } from "../../helpers/auth";
import { getDb } from "@/lib/db";

// Intercalación determinista: con `race.on`, justo después de que el logout verifica el refresh,
// "otra petición" lo revoca (como haría un logout o una rotación concurrentes).
const race = { on: false };
vi.mock("@/lib/auth/jwt", async (importOriginal) => {
  const real = await importOriginal<typeof import("@/lib/auth/jwt")>();
  return {
    ...real,
    verifyRefresh: async (...args: Parameters<typeof real.verifyRefresh>) => {
      const claims = await real.verifyRefresh(...args);
      if (race.on) await real.blacklist(claims.jti);
      return claims;
    },
  };
});

const { blacklist, verifyRefresh } = await import("@/lib/auth/jwt");
const { POST: loginRoute } = await import("@/app/api/main/login/route");
const { POST: refreshRoute } = await import("@/app/api/main/refresh/route");
const { POST: logoutRoute } = await import("@/app/api/main/logout/route");

// Revisión 2: el logout solo responde 200 si su propia actualización revocó el refresh.
const BASE = "http://localhost:3000";
const ctx = { params: Promise.resolve({}) };

async function tokensFor(email: string) {
  const response = await loginRoute(jsonRequest(`${BASE}/api/main/login/`, { email, password: PASSWORD }), ctx);
  return (await response.json()) as { access: string; refresh: string };
}
const logout = (access: string, refresh: string) =>
  logoutRoute(jsonRequest(`${BASE}/api/main/logout/`, { refresh_token: refresh }, { Authorization: `Bearer ${access}` }), ctx);
const rotate = (refresh: string) => refreshRoute(jsonRequest(`${BASE}/api/main/refresh/`, { refresh }), ctx);

let db: TestDb;
beforeAll(() => {
  db = createTestDb();
});
afterAll(async () => {
  await db.cleanup();
});

describe("Requirement: Logout móvil con blacklist", () => {
  it("Scenario: Logout con token inválido (revocado por otra petición entre verificar y revocar)", async () => {
    const user = await makeUser();
    const tokens = await tokensFor(user.email);
    race.on = true;
    try {
      const response = await logout(tokens.access, tokens.refresh);
      expect(response.status).toBe(400);
      expect(await response.text()).toBe("");
    } finally {
      race.on = false;
    }
  });

  it("Scenario: Logout con token inválido (dos logouts simultáneos del mismo refresh)", async () => {
    const user = await makeUser();
    const tokens = await tokensFor(user.email);
    const responses = await Promise.all([1, 2, 3].map(() => logout(tokens.access, tokens.refresh)));
    expect(responses.map((r) => r.status).sort()).toEqual([200, 400, 400]);
    for (const r of responses.filter((r) => r.status === 400)) expect(await r.text()).toBe("");
  });

  it("logout y rotación simultáneos: nunca 200 en los dos", async () => {
    for (let i = 0; i < 5; i += 1) {
      const user = await makeUser();
      const tokens = await tokensFor(user.email);
      const [out, rotated] = await Promise.all([logout(tokens.access, tokens.refresh), rotate(tokens.refresh)]);
      expect([out.status, rotated.status].filter((s) => s === 200)).toHaveLength(1);
    }
  });

  it("blacklist informa si revocó: falso cuando ya estaba revocado", async () => {
    const user = await makeUser();
    const tokens = await tokensFor(user.email);
    const claims = await verifyRefresh(tokens.refresh);
    expect(await blacklist(claims.jti)).toBe(true);
    expect(await blacklist(claims.jti)).toBe(false);
    expect(await getDb().authRefreshToken.count({ where: { jti: claims.jti, blacklistedAt: null } })).toBe(0);
  });
});
