import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { createTestDb, type TestDb } from "../../helpers/db";
import { makeCompanyAdmin, makeUser, PASSWORD, uniqueEmail } from "../../helpers/auth";
import { getDb } from "@/lib/db";
import { ADMIN_GROUP, COMPANY_ADMIN_GROUP, SESSION_COOKIE } from "@/lib/auth/constants";
import { createSession, getSessionUser, hashSessionToken } from "@/lib/auth/session";

// Solo se sustituye el almacén de cookies y la señal de redirección del framework; la acción
// corre contra el sqlite descartable.
const jar = new Map<string, { value: string; options?: unknown }>();
class Redirected extends Error {
  constructor(readonly url: string) {
    super(`redirect ${url}`);
  }
}
vi.mock("next/headers", () => ({
  cookies: async () => ({
    get: (name: string) => (jar.has(name) ? { name, value: jar.get(name)!.value } : undefined),
    set: (name: string, value: string, options?: unknown) => jar.set(name, { value, options }),
    delete: (name: string) => jar.delete(name),
  }),
}));
vi.mock("next/navigation", () => ({
  redirect: (url: string) => {
    throw new Redirected(url);
  },
}));

const { login } = await import("@/app/auth/actions");
const { GET: logout } = await import("@/app/auth/logout/route");
const { createSuperuser } = await import("@/scripts/create-superuser");

function form(username: string, password: string): FormData {
  const data = new FormData();
  data.set("username", username);
  data.set("password", password);
  return data;
}

async function attempt(username: string, password: string) {
  try {
    const state = await login({ error: null }, form(username, password));
    return { state, redirectedTo: null as string | null };
  } catch (error) {
    if (error instanceof Redirected) return { state: null, redirectedTo: error.url };
    throw error;
  }
}

async function sessionsOf(userId: number) {
  return getDb().authSession.count({ where: { userId } });
}

let db: TestDb;
beforeAll(() => {
  db = createTestDb();
});
afterAll(async () => {
  await db.cleanup();
});
beforeEach(() => jar.clear());

describe("Requirement: Login web restringido", () => {
  it("Scenario: Administrador de empresa entra", async () => {
    const user = await makeCompanyAdmin();
    expect(user.lastLogin).toBeNull();
    const result = await attempt(user.email, PASSWORD);
    expect(result.redirectedTo).toBe("/");
    expect(await sessionsOf(user.id)).toBe(1);
    const cookie = jar.get(SESSION_COOKIE)!;
    expect(cookie.options).toMatchObject({ httpOnly: true, sameSite: "lax", path: "/" });
    expect(await getDb().authSession.findUnique({ where: { id: hashSessionToken(cookie.value) } })).not.toBeNull();
    const row = await getDb().usersUser.findUniqueOrThrow({ where: { id: user.id } });
    expect(row.lastLogin).toBeInstanceOf(Date);
  });

  it("Scenario: Personal entra", async () => {
    const user = await makeUser({ isStaff: true });
    const result = await attempt(user.email, PASSWORD);
    expect(result.redirectedTo).toBe("/");
    expect(await sessionsOf(user.id)).toBe(1);
  });

  it("Scenario: Usuario sin acceso", async () => {
    const user = await makeUser({ groups: [ADMIN_GROUP] });
    const result = await attempt(user.email, PASSWORD);
    expect(result.state).toEqual({ error: "No tienes acceso a esta sección." });
    expect(await sessionsOf(user.id)).toBe(0);
    expect(jar.has(SESSION_COOKIE)).toBe(false);
  });

  it("Scenario: Credenciales erróneas", async () => {
    const user = await makeCompanyAdmin();
    const wrongPassword = await attempt(user.email, "incorrecta");
    const unknownEmail = await attempt(uniqueEmail("nadie"), PASSWORD);
    for (const result of [wrongPassword, unknownEmail]) {
      expect(result.state).toEqual({ error: "Usuario o contraseña inválidos." });
    }
    expect(await sessionsOf(user.id)).toBe(0);
    expect(jar.has(SESSION_COOKIE)).toBe(false);
  });

  it("Scenario: Usuario inactivo", async () => {
    const user = await makeUser({ groups: [COMPANY_ADMIN_GROUP], isActive: false });
    const result = await attempt(user.email, PASSWORD);
    expect(result.state).toEqual({ error: "Usuario o contraseña inválidos." });
    expect(await sessionsOf(user.id)).toBe(0);
  });

  it("Scenario: El login ignora next", async () => {
    const user = await makeCompanyAdmin();
    const data = form(user.email, PASSWORD);
    data.set("next", "https://otro.example");
    const error = await login({ error: null }, data).catch((e) => e);
    expect(error).toBeInstanceOf(Redirected);
    expect((error as Redirected).url).toBe("/");
  });

  it("el campo se compara con el email, no con el username", async () => {
    const user = await makeCompanyAdmin();
    const result = await attempt(user.username, PASSWORD);
    expect(result.state).toEqual({ error: "Usuario o contraseña inválidos." });
  });
});

describe("Requirement: Logout web", () => {
  it("Scenario: Salir", async () => {
    const user = await makeCompanyAdmin();
    const { token } = await createSession(user.id);
    expect(await getSessionUser(token)).not.toBeNull();
    const response = await logout(
      new Request("http://localhost:3000/auth/logout", { headers: { cookie: `${SESSION_COOKIE}=${token}` } }),
    );
    expect(response.status).toBe(302);
    expect(response.headers.get("location")).toBe("/auth");
    expect(response.headers.get("set-cookie")).toMatch(new RegExp(`^${SESSION_COOKIE}=;.*Max-Age=0`));
    expect(await getSessionUser(token)).toBeNull();
    expect(await sessionsOf(user.id)).toBe(0);
  });
});

describe("sesión web (lib/auth/session.ts)", () => {
  it("ida y vuelta, sesión expirada y limpieza de expiradas al crear", async () => {
    const user = await makeCompanyAdmin();
    const { token, expiresAt } = await createSession(user.id);
    expect(expiresAt.getTime() - Date.now()).toBeGreaterThan(1209600 * 1000 - 5000);
    expect((await getSessionUser(token))?.id).toBe(user.id);
    expect(await getSessionUser("no-existe")).toBeNull();

    const old = await createSession(user.id, getDb(), new Date(Date.now() - 1209601 * 1000));
    expect(await getSessionUser(old.token)).toBeNull();
    expect(await getDb().authSession.findUnique({ where: { id: hashSessionToken(old.token) } })).toBeNull();

    const stale = await createSession(user.id, getDb(), new Date(Date.now() - 1209601 * 1000));
    await createSession(user.id);
    expect(await getDb().authSession.findUnique({ where: { id: hashSessionToken(stale.token) } })).toBeNull();
  });

  it("usuario desactivado pierde la sesión", async () => {
    const user = await makeCompanyAdmin();
    const { token } = await createSession(user.id);
    await getDb().usersUser.update({ where: { id: user.id }, data: { isActive: false } });
    expect(await getSessionUser(token)).toBeNull();
  });
});

describe("Requirement: Primer superusuario", () => {
  it("Scenario: Crear el primer acceso", async () => {
    const user = await createSuperuser({ email: "admin@x.co", password: "una-clave-segura" });
    expect(user.username).toBe("admin");
    expect(user.isStaff).toBe(true);
    expect(user.isSuperuser).toBe(true);
    const result = await attempt("admin@x.co", "una-clave-segura");
    expect(result.redirectedTo).toBe("/");
    expect(await sessionsOf(user.id)).toBe(1);
  });
});
