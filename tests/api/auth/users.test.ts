import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { createTestDb, type TestDb } from "../../helpers/db";
import { makeCompanyAdmin, makeUser, PASSWORD, uniqueEmail } from "../../helpers/auth";
import { getDb } from "@/lib/db";
import { ValidationError } from "@/lib/api/errors";
import { hashPassword, verifyPassword } from "@/lib/auth/password";
import { deriveUsername } from "@/lib/auth/username";
import {
  canUseWeb,
  createUser,
  EMAIL_TAKEN_MESSAGE,
  toPublicUser,
  updateUser,
} from "@/lib/auth/users";
import { ADMIN_GROUP, COMPANY_ADMIN_GROUP } from "@/lib/auth/constants";

let db: TestDb;
beforeAll(() => {
  db = createTestDb();
});
afterAll(async () => {
  await db.cleanup();
});

describe("Requirement: Tabla de usuarios completa", () => {
  it("Scenario: Crear un usuario con valores por defecto", async () => {
    const before = Date.now();
    const user = await createUser({ email: uniqueEmail(), password: PASSWORD });
    expect(user.sendNotifications).toBe(true);
    expect(user.isActive).toBe(true);
    expect(user.isStaff).toBe(false);
    expect(user.isSuperuser).toBe(false);
    expect(user.firstName).toBe("");
    expect(user.lastName).toBe("");
    expect(user.avatar).toBeNull();
    expect(user.lastLogin).toBeNull();
    expect(user.created.getTime()).toBeGreaterThanOrEqual(before - 1000);
    expect(user.modified.getTime()).toBeGreaterThanOrEqual(before - 1000);
    expect(user.dateJoined).toBeInstanceOf(Date);
  });

  it("Scenario: La contraseña no sale por la API", async () => {
    const user = await makeUser();
    const body = JSON.parse(JSON.stringify(toPublicUser(user)));
    expect(body).not.toHaveProperty("password");
    expect(body.email).toBe(user.email);
    expect(JSON.stringify(body)).not.toContain(user.password);
  });

  it("sin la M2M companies: la migración de la 035 no crea users_user_companies", () => {
    const dir = path.resolve(__dirname, "../../../prisma/migrations");
    const folder = readdirSync(dir).find((d) => d.endsWith("_035_auth_and_access"));
    expect(folder).toBeDefined();
    const sql = readFileSync(path.join(dir, folder!, "migration.sql"), "utf8");
    expect(sql).not.toContain("users_user_companies");
    expect(sql).toContain('CREATE TABLE "users_user"');
  });

  it("tamaños de design.md: email ≤ 254 y nombres ≤ 150", async () => {
    await expect(createUser({ email: `${"a".repeat(250)}@x.co`, password: PASSWORD })).rejects.toThrow();
    await expect(makeUser({ firstName: "n".repeat(151) })).rejects.toThrow();
    const ok = await makeUser({ firstName: "n".repeat(150) });
    expect(ok.firstName).toHaveLength(150);
  });

  it("auth_session y auth_refresh_token se borran en cascada con el usuario", async () => {
    const user = await makeUser();
    const prisma = getDb();
    await prisma.authSession.create({ data: { id: "h1", userId: user.id, expiresAt: new Date(Date.now() + 1000) } });
    await prisma.authRefreshToken.create({ data: { jti: "j1", userId: user.id, expiresAt: new Date(Date.now() + 1000) } });
    expect(await prisma.authRefreshToken.findUnique({ where: { jti: "j1" } })).toMatchObject({ blacklistedAt: null });
    await prisma.usersUser.delete({ where: { id: user.id } });
    expect(await prisma.authSession.count({ where: { userId: user.id } })).toBe(0);
    expect(await prisma.authRefreshToken.count({ where: { userId: user.id } })).toBe(0);
    expect(await prisma.usersUserGroup.count({ where: { userId: user.id } })).toBe(0);
  });
});

describe("Requirement: Email único como identificador de login", () => {
  it("Scenario: Email repetido", async () => {
    const email = uniqueEmail("ana");
    await createUser({ email, password: PASSWORD });
    const count = await getDb().usersUser.count();
    const error = await createUser({ email, password: PASSWORD }).catch((e) => e);
    expect(error).toBeInstanceOf(ValidationError);
    expect((error as ValidationError).fields).toEqual({ email: [EMAIL_TAKEN_MESSAGE] });
    expect(EMAIL_TAKEN_MESSAGE).toBe("A user with that email already exists.");
    expect(await getDb().usersUser.count()).toBe(count);
  });

  it("editar al email de otro usuario también se rechaza", async () => {
    const a = await makeUser();
    const b = await makeUser();
    await expect(updateUser(b.id, { email: a.email })).rejects.toBeInstanceOf(ValidationError);
    const same = await updateUser(a.id, { email: a.email, firstName: "Ana" });
    expect(same.firstName).toBe("Ana");
  });
});

describe("Requirement: Username derivado del email al crear", () => {
  it("Scenario: Username libre", async () => {
    const user = await createUser({ email: "ana@x.co", password: PASSWORD });
    expect(user.username).toBe("ana");
  });

  it("Scenario: Username ocupado", async () => {
    // `ana` ya existe (escenario anterior); se crean varios para forzar más de un dígito.
    const users = [];
    for (let i = 0; i < 3; i += 1) users.push(await createUser({ email: `ana@otra${i}.co`, password: PASSWORD }));
    const all = await getDb().usersUser.findMany({ select: { username: true } });
    for (const user of users) {
      expect(user.username).toMatch(/^ana\d+$/);
      expect(all.filter((u) => u.username === user.username)).toHaveLength(1);
    }
    expect(await deriveUsername("ana@nueva.co")).toMatch(/^ana\d+$/);
  });

  it("Scenario: Editar no cambia el username", async () => {
    const user = await createUser({ email: "luis@x.co", password: PASSWORD });
    const updated = await updateUser(user.id, { email: "otro.nombre@y.co" });
    expect(updated.email).toBe("otro.nombre@y.co");
    expect(updated.username).toBe("luis");
  });
});

describe("Requirement: Contraseñas con Argon2", () => {
  it("Scenario: Hash guardado", async () => {
    const user = await createUser({ email: uniqueEmail(), password: "secreta123" });
    const row = await getDb().usersUser.findUniqueOrThrow({ where: { id: user.id } });
    expect(row.password).not.toBe("secreta123");
    expect(row.password.startsWith("$argon2id$")).toBe(true);
    expect(await verifyPassword(row.password, "secreta123")).toBe(true);
  });

  it("verifyPassword: correcta, incorrecta y hash inválido", async () => {
    const stored = await hashPassword("clave");
    expect(stored).not.toBe("clave");
    expect(await verifyPassword(stored, "clave")).toBe(true);
    expect(await verifyPassword(stored, "otra")).toBe(false);
    expect(await verifyPassword("pbkdf2_sha256$x", "clave")).toBe(false);
  });
});

describe("Requirement: Grupos de usuarios", () => {
  it("Scenario: Grupos sembrados", async () => {
    const groups = await getDb().authGroup.findMany({ orderBy: { id: "asc" } });
    expect(groups.map((g) => g.name)).toEqual(["Administrador de Empresa", "admin"]);
  });

  it("canUseWeb: los cuatro casos de D-05", async () => {
    expect(canUseWeb(await makeCompanyAdmin())).toBe(true);
    expect(canUseWeb(await makeUser({ isStaff: true }))).toBe(true);
    expect(canUseWeb(await makeUser({ isSuperuser: true }))).toBe(true);
    expect(canUseWeb(await makeUser({ groups: [ADMIN_GROUP] }))).toBe(false);
    expect(canUseWeb(await makeUser())).toBe(false);
    expect(COMPANY_ADMIN_GROUP).toBe("Administrador de Empresa");
  });
});
