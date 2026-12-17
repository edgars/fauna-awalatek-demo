import * as crypto from "node:crypto";
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { createTestDb, type TestDb } from "../../helpers/db";
import { jsonRequest, makeUser, PASSWORD } from "../../helpers/auth";
import { getDb } from "@/lib/db";

// Revisión 1, ítem 2: rotación de un solo uso y atómica. Solo se intercepta randomUUID para
// provocar un fallo real (jti repetido) al registrar el refresh nuevo.
vi.mock("node:crypto", async (importOriginal) => {
  const original = await importOriginal<typeof import("node:crypto")>();
  return { ...original, randomUUID: vi.fn(original.randomUUID) };
});

const { POST: loginRoute } = await import("@/app/api/main/login/route");
const { POST: refreshRoute } = await import("@/app/api/main/refresh/route");
const BASE = "http://localhost:3000";
const ctx = { params: Promise.resolve({}) };
const refresh = (value: string) => refreshRoute(jsonRequest(`${BASE}/api/main/refresh/`, { refresh: value }), ctx);

async function tokensFor(email: string) {
  const response = await loginRoute(jsonRequest(`${BASE}/api/main/login/`, { email, password: PASSWORD }), ctx);
  return (await response.json()) as { access: string; refresh: string };
}

let db: TestDb;
beforeAll(() => {
  db = createTestDb();
});
afterAll(async () => {
  await db.cleanup();
});
afterEach(() => {
  vi.mocked(crypto.randomUUID).mockRestore?.();
});

describe("Requirement: Refrescar con rotación", () => {
  it("Scenario: Refresh reutilizado (dos peticiones simultáneas)", async () => {
    const user = await makeUser();
    const tokens = await tokensFor(user.email);
    const before = await getDb().authRefreshToken.count({ where: { userId: user.id } });
    const responses = await Promise.all([refresh(tokens.refresh), refresh(tokens.refresh), refresh(tokens.refresh)]);
    const statuses = responses.map((r) => r.status).sort();
    expect(statuses).toEqual([200, 452, 452]);
    for (const r of responses.filter((r) => r.status === 452)) expect(await r.json()).toBe("token_not_valid");
    // Solo se registró un refresh nuevo.
    expect(await getDb().authRefreshToken.count({ where: { userId: user.id } })).toBe(before + 1);
  });

  it("dos rotaciones del mismo refresh ya verificado: solo una emite par", async () => {
    // Las dos peticiones pasaron la verificación antes de que cualquiera lo rotara.
    const { rotateRefresh, verifyRefresh, InvalidTokenError } = await import("@/lib/auth/jwt");
    const user = await makeUser();
    const tokens = await tokensFor(user.email);
    const a = await verifyRefresh(tokens.refresh);
    const b = await verifyRefresh(tokens.refresh);
    const results = await Promise.allSettled([rotateRefresh(a, user), rotateRefresh(b, user)]);
    expect(results.filter((r) => r.status === "fulfilled")).toHaveLength(1);
    const rejected = results.filter((r): r is PromiseRejectedResult => r.status === "rejected");
    expect(rejected).toHaveLength(1);
    expect(rejected[0].reason).toBeInstanceOf(InvalidTokenError);
  });

  it("si falla el registro del refresh nuevo, el anterior sigue valiendo", async () => {
    const user = await makeUser();
    const tokens = await tokensFor(user.email);
    const other = await makeUser();
    await getDb().authRefreshToken.create({
      data: { jti: "jtirepetido", userId: other.id, expiresAt: new Date(Date.now() + 60_000) },
    });
    vi.mocked(crypto.randomUUID).mockReturnValue("jti-repetido" as ReturnType<typeof crypto.randomUUID>);
    vi.spyOn(console, "error").mockImplementation(() => undefined);
    const failed = await refresh(tokens.refresh);
    expect(failed.status).toBe(500);
    vi.mocked(crypto.randomUUID).mockReset();
    const original = await vi.importActual<typeof import("node:crypto")>("node:crypto");
    vi.mocked(crypto.randomUUID).mockImplementation(original.randomUUID);
    const retry = await refresh(tokens.refresh);
    expect(retry.status).toBe(200);
  });
});
