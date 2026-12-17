import { createHash, randomBytes } from "node:crypto";
import type { PrismaClient } from "../../generated/prisma/client";

// Sesiones reales de prueba para las rutas protegidas (revisión 1 de la 003, ítem 1).
// Siguen el contrato de la 035 (`design.md` › D-31 y tasks 1.1/1.3/3.1): usuario en `users_user`
// (modelo `UsersUser`), fila en `auth_session` (modelo `AuthSession`, `id` = SHA-256 hex del token
// opaco, `userId`, `expiresAt`) y cookie `fauna_session=<token>`. Mientras la 035 no esté juntada
// esas tablas no existen y las funciones devuelven `null`: las pruebas siguen sin cookie.
export const SESSION_COOKIE = "fauna_session";

type Delegate = { create(args: { data: Record<string, unknown> }): Promise<{ id: number | string }> };

export async function hasAuthTables(db: PrismaClient): Promise<boolean> {
  const rows = await db.$queryRawUnsafe<{ name: string }[]>(
    "SELECT name FROM sqlite_master WHERE type = 'table' AND name IN ('users_user', 'auth_session')",
  );
  return rows.length === 2;
}

export type Role = "staff" | "superuser" | "user";

/** Crea un usuario con el rol pedido y una sesión vigente; devuelve el valor del encabezado `Cookie`. */
export async function createSessionCookie(db: PrismaClient, role: Role): Promise<string | null> {
  if (!(await hasAuthTables(db))) return null;
  const delegates = db as unknown as Record<string, Delegate>;
  const tag = `${role}-${randomBytes(4).toString("hex")}`;
  const user = await delegates.usersUser.create({
    data: {
      email: `${tag}@prueba.local`,
      username: tag,
      password: "!",
      isStaff: role === "staff",
      isSuperuser: role === "superuser",
      isActive: true,
    },
  });
  const token = randomBytes(32).toString("base64url");
  await delegates.authSession.create({
    data: {
      id: createHash("sha256").update(token).digest("hex"),
      userId: user.id,
      expiresAt: new Date(Date.now() + 60 * 60 * 1000),
    },
  });
  return `${SESSION_COOKIE}=${token}`;
}
