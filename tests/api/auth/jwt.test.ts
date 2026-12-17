import { decodeJwt } from "jose";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { createTestDb, type TestDb } from "../../helpers/db";
import { jsonRequest, makeCompanyAdmin, makeUser, PASSWORD } from "../../helpers/auth";
import { getDb } from "@/lib/db";
import { withApi } from "@/lib/api/handler";
import { guardWrite } from "@/lib/api/request-guard";
import { SESSION_COOKIE } from "@/lib/auth/constants";
import { requireApiStaff, requireApiUser } from "@/lib/auth/guards";
import { blacklist, InvalidTokenError, issueTokens, verifyAccess, verifyRefresh } from "@/lib/auth/jwt";
import { createSession } from "@/lib/auth/session";
import { POST as loginRoute } from "@/app/api/main/login/route";
import { POST as refreshRoute } from "@/app/api/main/refresh/route";
import { POST as logoutRoute } from "@/app/api/main/logout/route";

const BASE = "http://localhost:3000";
const login = (req: Request) => loginRoute(req, { params: Promise.resolve({}) });
const refresh = (req: Request) => refreshRoute(req, { params: Promise.resolve({}) });
const logout = (req: Request) => logoutRoute(req, { params: Promise.resolve({}) });

// API protegida de prueba (solo en tests/): devuelve el usuario que identifica la guarda.
const protectedApi = withApi(async (request) => {
  const user = await requireApiUser(request);
  return Response.json({ id: user.id, username: user.username });
});
const staffApi = withApi(async (request) => {
  const user = await requireApiStaff(request);
  return Response.json({ id: user.id });
});
const call = (handler: typeof protectedApi, headers: Record<string, string> = {}, method = "GET") =>
  handler(
    new Request(`${BASE}/api/prueba`, {
      method,
      headers: method === "GET" ? headers : { "Content-Type": "application/json", ...headers },
      body: method === "GET" ? undefined : "{}",
    }),
    { params: Promise.resolve({}) },
  );

async function tokensFor(email: string) {
  const response = await login(jsonRequest(`${BASE}/api/main/login/`, { email, password: PASSWORD }));
  expect(response.status).toBe(200);
  return (await response.json()) as { access: string; refresh: string };
}

let db: TestDb;
beforeAll(() => {
  db = createTestDb();
});
afterAll(async () => {
  await db.cleanup();
});

describe("Requirement: Obtener tokens JWT", () => {
  it("Scenario: Login móvil correcto", async () => {
    const user = await makeUser({ firstName: "Luis", lastName: "Pérez" });
    const tokens = await tokensFor(user.email);
    expect(Object.keys(tokens).sort()).toEqual(["access", "refresh"]);
    const claims = decodeJwt(tokens.access);
    expect(claims).toMatchObject({ token_type: "access", user_id: user.id });
    // Claim `user` exacta (UserTokenSerializer del legado), sin campos de más.
    expect(claims.user).toEqual({
      id: user.id,
      username: user.username,
      first_name: "Luis",
      last_name: "Pérez",
      email: user.email,
    });
    expect(Object.keys(claims).sort()).toEqual(["exp", "iat", "jti", "token_type", "user", "user_id"]);
    expect(claims.exp! - claims.iat!).toBe(300);
    expect(typeof claims.jti).toBe("string");
    const refreshClaims = decodeJwt(tokens.refresh);
    expect(refreshClaims.token_type).toBe("refresh");
    expect(refreshClaims.exp! - refreshClaims.iat!).toBe(86400);
    const row = await getDb().usersUser.findUniqueOrThrow({ where: { id: user.id } });
    expect(row.lastLogin).toBeInstanceOf(Date);
    expect(await getDb().authRefreshToken.count({ where: { jti: refreshClaims.jti as string } })).toBe(1);
  });

  it("Scenario: Login móvil con formulario", async () => {
    const user = await makeUser();
    const response = await login(
      new Request(`${BASE}/api/main/login/`, {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams({ email: user.email, password: PASSWORD }).toString(),
      }),
    );
    expect(response.status).toBe(200);
    expect(Object.keys(await response.json()).sort()).toEqual(["access", "refresh"]);

    const multipart = new FormData();
    multipart.set("email", user.email);
    multipart.set("password", PASSWORD);
    const viaMultipart = await login(new Request(`${BASE}/api/main/login/`, { method: "POST", body: multipart }));
    expect(viaMultipart.status).toBe(200);
  });

  it("Scenario: Login móvil con contraseña errónea", async () => {
    const user = await makeUser();
    const response = await login(jsonRequest(`${BASE}/api/main/login/`, { email: user.email, password: "mala" }));
    expect(response.status).toBe(401);
    const body = await response.json();
    expect(body).toEqual({ detail: "No active account found with the given credentials" });
    expect(await getDb().authRefreshToken.count({ where: { userId: user.id } })).toBe(0);
  });

  it("Scenario: Cuenta inactiva", async () => {
    const user = await makeUser({ isActive: false });
    const response = await login(jsonRequest(`${BASE}/api/main/login/`, { email: user.email, password: PASSWORD }));
    expect(response.status).toBe(401);
    expect(await response.json()).toEqual({ detail: "No active account found with the given credentials" });
  });

  it("campo ausente → 400 con la forma del DRF", async () => {
    const response = await login(jsonRequest(`${BASE}/api/main/login/`, { password: PASSWORD }));
    expect(response.status).toBe(400);
    expect(await response.json()).toEqual({ email: ["Este campo es requerido."] });
  });

  it("el JWT no mira grupos: un usuario sin acceso web obtiene tokens", async () => {
    const user = await makeUser();
    await tokensFor(user.email);
  });
});

describe("Requirement: Refrescar con rotación", () => {
  it("Scenario: Refresh válido", async () => {
    const user = await makeUser();
    const first = await tokensFor(user.email);
    const response = await refresh(jsonRequest(`${BASE}/api/main/refresh/`, { refresh: first.refresh }));
    expect(response.status).toBe(200);
    const next = await response.json();
    expect(Object.keys(next).sort()).toEqual(["access", "refresh"]);
    expect(next.refresh).not.toBe(first.refresh);
    expect((await verifyAccess(next.access)).user_id).toBe(user.id);
    await expect(verifyRefresh(first.refresh)).rejects.toBeInstanceOf(InvalidTokenError);
    const again = await refresh(jsonRequest(`${BASE}/api/main/refresh/`, { refresh: first.refresh }));
    expect(again.status).toBe(452);
  });

  it("Scenario: Refresh reutilizado", async () => {
    const user = await makeUser();
    const first = await tokensFor(user.email);
    await refresh(jsonRequest(`${BASE}/api/main/refresh/`, { refresh: first.refresh }));
    const response = await refresh(jsonRequest(`${BASE}/api/main/refresh/`, { refresh: first.refresh }));
    expect(response.status).toBe(452);
    expect(await response.json()).toBe("token_not_valid");
  });

  it("refresh basura, de un access, expirado o de usuario inactivo → 452; campo ausente → 400", async () => {
    const user = await makeUser();
    const tokens = await tokensFor(user.email);
    for (const value of ["abc", tokens.access]) {
      const response = await refresh(jsonRequest(`${BASE}/api/main/refresh/`, { refresh: value }));
      expect(response.status).toBe(452);
    }
    const old = await issueTokens(user, getDb(), Date.now() - 86401 * 1000);
    expect((await refresh(jsonRequest(`${BASE}/api/main/refresh/`, { refresh: old.refresh }))).status).toBe(452);

    await getDb().usersUser.update({ where: { id: user.id }, data: { isActive: false } });
    expect((await refresh(jsonRequest(`${BASE}/api/main/refresh/`, { refresh: tokens.refresh }))).status).toBe(452);

    const missing = await refresh(jsonRequest(`${BASE}/api/main/refresh/`, {}));
    expect(missing.status).toBe(400);
    expect(Object.keys(await missing.json())).toEqual(["refresh"]);
  });
});

describe("Requirement: Logout móvil con blacklist", () => {
  it("Scenario: Logout invalida el refresh", async () => {
    const user = await makeUser();
    const tokens = await tokensFor(user.email);
    const response = await logout(
      jsonRequest(`${BASE}/api/main/logout/`, { refresh_token: tokens.refresh }, { Authorization: `Bearer ${tokens.access}` }),
    );
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ detail: "Sesión cerrada correctamente" });
    const after = await refresh(jsonRequest(`${BASE}/api/main/refresh/`, { refresh: tokens.refresh }));
    expect(after.status).toBe(452);
  });

  it("Scenario: Logout con token inválido", async () => {
    const user = await makeUser();
    const tokens = await tokensFor(user.email);
    const response = await logout(
      jsonRequest(`${BASE}/api/main/logout/`, { refresh_token: "abc" }, { Authorization: `Bearer ${tokens.access}` }),
    );
    expect(response.status).toBe(400);
    expect(await response.text()).toBe("");
    const missing = await logout(jsonRequest(`${BASE}/api/main/logout/`, {}, { Authorization: `Bearer ${tokens.access}` }));
    expect(missing.status).toBe(400);
    expect(await missing.text()).toBe("");
    await logout(jsonRequest(`${BASE}/api/main/logout/`, { refresh_token: tokens.refresh }, { Authorization: `Bearer ${tokens.access}` }));
    const twice = await logout(
      jsonRequest(`${BASE}/api/main/logout/`, { refresh_token: tokens.refresh }, { Authorization: `Bearer ${tokens.access}` }),
    );
    expect(twice.status).toBe(400);
  });

  it("Scenario: Logout sin Bearer", async () => {
    const user = await makeUser();
    const tokens = await tokensFor(user.email);
    const response = await logout(jsonRequest(`${BASE}/api/main/logout/`, { refresh_token: tokens.refresh }));
    expect(response.status).toBe(401);
    expect(await verifyRefresh(tokens.refresh)).toBeTruthy();
  });

  it("Scenario: Logout sin Bearer (con cookie de sesión web válida)", async () => {
    // Revisión 1, ítem 1: el legado solo autentica por JWT; la cookie web no sirve aquí.
    const user = await makeCompanyAdmin();
    const tokens = await tokensFor(user.email);
    const { token } = await createSession(user.id);
    const response = await logout(
      jsonRequest(`${BASE}/api/main/logout/`, { refresh_token: tokens.refresh }, { cookie: `${SESSION_COOKIE}=${token}` }),
    );
    expect(response.status).toBe(401);
    expect(await verifyRefresh(tokens.refresh)).toBeTruthy();
  });
});

describe("Requirement: Guarda de rutas", () => {
  it("Scenario: API sin credencial", async () => {
    const response = await call(protectedApi);
    expect(response.status).toBe(401);
    expect(await response.json()).toEqual({ detail: "Authentication credentials were not provided." });
    expect((await call(protectedApi, { cookie: `${SESSION_COOKIE}=inventada` })).status).toBe(401);
    expect((await call(protectedApi, { Authorization: "Basic abc" })).status).toBe(401);
  });

  it("Scenario: Access expirado", async () => {
    const user = await makeUser();
    const old = await issueTokens(user, getDb(), Date.now() - 301 * 1000);
    const response = await call(protectedApi, { Authorization: `Bearer ${old.access}` });
    expect(response.status).toBe(452);
    expect(await response.json()).toBe("token_not_valid");
    // Firma inválida y refresh usado como access: también 452.
    const fresh = await issueTokens(user);
    expect((await call(protectedApi, { Authorization: `Bearer ${fresh.access}x` })).status).toBe(452);
    expect((await call(protectedApi, { Authorization: `Bearer ${fresh.refresh}` })).status).toBe(452);
  });

  it("Scenario: Access válido", async () => {
    const user = await makeUser();
    const tokens = await tokensFor(user.email);
    const response = await call(protectedApi, { Authorization: `Bearer ${tokens.access}` });
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ id: user.id, username: user.username });
    // La cookie de sesión de las pantallas también identifica al usuario.
    const { token } = await createSession(user.id);
    expect(await (await call(protectedApi, { cookie: `${SESSION_COOKIE}=${token}` })).json()).toEqual({
      id: user.id,
      username: user.username,
    });
  });

  it("Scenario: Administración sin ser personal", async () => {
    const user = await makeCompanyAdmin();
    const { token } = await createSession(user.id);
    const response = await call(staffApi, { cookie: `${SESSION_COOKIE}=${token}` }, "POST");
    expect(response.status).toBe(403);
    expect(await response.json()).toEqual({ detail: "No tienes acceso a esta sección." });
    const staff = await makeUser({ isStaff: true });
    const staffSession = await createSession(staff.id);
    expect((await call(staffApi, { cookie: `${SESSION_COOKIE}=${staffSession.token}` }, "POST")).status).toBe(200);
  });

  it("usuario del token inactivo o inexistente → 401", async () => {
    const user = await makeUser();
    const tokens = await issueTokens(user);
    await getDb().usersUser.update({ where: { id: user.id }, data: { isActive: false } });
    expect((await call(protectedApi, { Authorization: `Bearer ${tokens.access}` })).status).toBe(401);
    await getDb().usersUser.delete({ where: { id: user.id } });
    expect((await call(protectedApi, { Authorization: `Bearer ${tokens.access}` })).status).toBe(401);
  });
});

describe("lib/auth/jwt.ts", () => {
  it("emisión, verificación y blacklist", async () => {
    const user = await makeUser();
    const tokens = await issueTokens(user);
    const claims = await verifyRefresh(tokens.refresh);
    await blacklist(claims.jti);
    await expect(verifyRefresh(tokens.refresh)).rejects.toBeInstanceOf(InvalidTokenError);
    await expect(verifyAccess(tokens.refresh)).rejects.toBeInstanceOf(InvalidTokenError);
    expect((await verifyAccess(tokens.access)).user.username).toBe(user.username);
  });
});

describe("guarda de escritura: opción form (D-035-02)", () => {
  const formRequest = () =>
    new Request(`${BASE}/api/x`, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: "a=1",
    });

  it("sin la opción, form-urlencoded → 415 (el defecto no cambia)", () => {
    expect(guardWrite(formRequest())?.status).toBe(415);
    expect(guardWrite(formRequest(), { multipart: true })?.status).toBe(415);
  });

  it("con la opción, form-urlencoded pasa; Origin ajeno sigue en 403", () => {
    expect(guardWrite(formRequest(), { form: true })).toBeNull();
    const foreign = new Request(`${BASE}/api/x`, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded", Origin: "https://otro.example" },
      body: "a=1",
    });
    expect(guardWrite(foreign, { form: true })?.status).toBe(403);
  });
});
