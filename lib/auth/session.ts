import { createHash, randomBytes } from "node:crypto";
import type { PrismaClient } from "@/generated/prisma/client";
import { getDb } from "@/lib/db";
import { authEnv } from "@/lib/env";
import { SESSION_COOKIE } from "./constants";
import { findUserById, type AuthUser } from "./users";

// Sesión web (D-31): token opaco de 32 bytes (base64url) en la cookie `fauna_session`; en
// `auth_session` solo se guarda su SHA-256, así un volcado de la base no da sesiones válidas.

export function hashSessionToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

export type NewSession = { token: string; expiresAt: Date };

/** Crea la sesión del usuario y borra antes sus sesiones expiradas. */
export async function createSession(userId: number, db: PrismaClient = getDb(), now = new Date()): Promise<NewSession> {
  const token = randomBytes(32).toString("base64url");
  const expiresAt = new Date(now.getTime() + authEnv().SESSION_TTL * 1000);
  await db.authSession.deleteMany({ where: { userId, expiresAt: { lte: now } } });
  await db.authSession.create({ data: { id: hashSessionToken(token), userId, expiresAt } });
  return { token, expiresAt };
}

/** Usuario activo de la sesión, o `null` si no existe, expiró o el usuario está inactivo. */
export async function getSessionUser(
  token: string | undefined | null,
  db: PrismaClient = getDb(),
  now = new Date(),
): Promise<AuthUser | null> {
  if (!token) return null;
  const id = hashSessionToken(token);
  const session = await db.authSession.findUnique({ where: { id } });
  if (!session) return null;
  if (session.expiresAt <= now) {
    await db.authSession.deleteMany({ where: { id } });
    return null;
  }
  const user = await findUserById(session.userId, db);
  return user && user.isActive ? user : null;
}

export async function destroySession(token: string | undefined | null, db: PrismaClient = getDb()): Promise<void> {
  if (!token) return;
  await db.authSession.deleteMany({ where: { id: hashSessionToken(token) } });
}

/** Opciones de la cookie: httpOnly, sameSite=lax, secure en producción, path=/. */
export function sessionCookieOptions(expiresAt: Date) {
  return {
    httpOnly: true,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    path: "/",
    expires: expiresAt,
  };
}

/** Cabecera Set-Cookie que borra la cookie de sesión. */
export function clearSessionCookieHeader(): string {
  const secure = process.env.NODE_ENV === "production" ? "; Secure" : "";
  return `${SESSION_COOKIE}=; Path=/; Max-Age=0; Expires=Thu, 01 Jan 1970 00:00:00 GMT; HttpOnly; SameSite=Lax${secure}`;
}

/** Lee la cookie de sesión de la cabecera `Cookie` de una petición. */
export function readSessionCookie(request: Request): string | null {
  const header = request.headers.get("cookie");
  if (!header) return null;
  for (const part of header.split(";")) {
    const index = part.indexOf("=");
    if (index === -1) continue;
    if (part.slice(0, index).trim() === SESSION_COOKIE) {
      const value = part.slice(index + 1).trim();
      return value ? decodeURIComponent(value) : null;
    }
  }
  return null;
}
