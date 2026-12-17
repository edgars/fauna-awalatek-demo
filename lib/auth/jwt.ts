import { randomUUID } from "node:crypto";
import { errors as joseErrors, jwtVerify, SignJWT, type JWTPayload } from "jose";
import type { PrismaClient, UsersUser } from "@/generated/prisma/client";
import { getDb } from "@/lib/db";
import { authEnv } from "@/lib/env";

// JWT del app móvil con el contrato del simplejwt del legado (A-035-02, A-035-03): HS256 con
// AUTH_SECRET, claims token_type/exp/iat/jti/user_id + `user`; refresh registrado en
// `auth_refresh_token` para rotación y blacklist (D-31).

// D-035-01: mensajes de las bibliotecas del legado en su texto original (msgid).
// TODO(review): el legado los traducía con LANGUAGE_CODE='es-co'; la traducción no se pudo verificar.
export const NO_ACTIVE_ACCOUNT_MESSAGE = "No active account found with the given credentials";
// TODO(review): texto original de DRF (NotAuthenticated), traducción no verificada (D-035-01).
export const NOT_AUTHENTICATED_MESSAGE = "Authentication credentials were not provided.";
// TODO(review): textos originales de simplejwt (JWTAuthentication.get_user), traducción no verificada (A-035-08).
export const USER_NOT_FOUND_MESSAGE = "User not found";
export const USER_INACTIVE_MESSAGE = "User is inactive";

/** `main/exceptions.py` del legado: todo InvalidToken → HTTP 452 con cuerpo `"token_not_valid"`. */
export const TOKEN_NOT_VALID = "token_not_valid";
export const TOKEN_NOT_VALID_STATUS = 452;

export class InvalidTokenError extends Error {
  constructor(reason: string) {
    super(reason);
    this.name = "InvalidTokenError";
  }
}

export type TokenUserClaim = { id: number; username: string; first_name: string; last_name: string; email: string };

export type TokenClaims = JWTPayload & {
  token_type: "access" | "refresh";
  jti: string;
  user_id: number;
  user: TokenUserClaim;
};

export type TokenPair = { refresh: string; access: string };

function secret(): Uint8Array {
  return new TextEncoder().encode(authEnv().AUTH_SECRET);
}

function userClaim(user: Pick<UsersUser, "id" | "username" | "firstName" | "lastName" | "email">): TokenUserClaim {
  // UserTokenSerializer del legado: id, username, first_name, last_name, email.
  return { id: user.id, username: user.username, first_name: user.firstName, last_name: user.lastName, email: user.email };
}

async function sign(type: "access" | "refresh", user: UsersUser, ttl: number, now: number): Promise<{ token: string; jti: string; exp: number }> {
  const jti = randomUUID().replaceAll("-", "");
  const iat = Math.floor(now / 1000);
  const exp = iat + ttl;
  const token = await new SignJWT({ token_type: type, user_id: user.id, user: userClaim(user) })
    .setProtectedHeader({ alg: "HS256", typ: "JWT" })
    .setIssuedAt(iat)
    .setExpirationTime(exp)
    .setJti(jti)
    .sign(secret());
  return { token, jti, exp };
}

type RefreshStore = Pick<PrismaClient, "authRefreshToken">;

async function signPair(user: UsersUser, now: number) {
  const env = authEnv();
  const access = await sign("access", user, env.JWT_ACCESS_TTL, now);
  const refresh = await sign("refresh", user, env.JWT_REFRESH_TTL, now);
  return { access, refresh };
}

async function registerRefresh(store: RefreshStore, user: UsersUser, refresh: { jti: string; exp: number }, now: number) {
  await store.authRefreshToken.deleteMany({ where: { userId: user.id, expiresAt: { lte: new Date(now) } } });
  await store.authRefreshToken.create({
    data: { jti: refresh.jti, userId: user.id, expiresAt: new Date(refresh.exp * 1000) },
  });
}

/** Emite access + refresh y registra el refresh en `auth_refresh_token`. */
export async function issueTokens(user: UsersUser, db: PrismaClient = getDb(), now = Date.now()): Promise<TokenPair> {
  const { access, refresh } = await signPair(user, now);
  await registerRefresh(db, user, refresh, now);
  return { refresh: refresh.token, access: access.token };
}

/**
 * Rotación de un solo uso (ROTATE_REFRESH_TOKENS + BLACKLIST_AFTER_ROTATION): en una única
 * transacción pone en la blacklist el refresh usado (solo si aún no lo estaba) y registra el
 * nuevo. Si otra petición ya lo rotó → InvalidTokenError (452); si falla el registro del nuevo,
 * la transacción se deshace y el refresh anterior sigue valiendo (revisión 1, ítem 2).
 */
export async function rotateRefresh(
  claims: TokenClaims,
  user: UsersUser,
  db: PrismaClient = getDb(),
  now = Date.now(),
): Promise<TokenPair> {
  const { access, refresh } = await signPair(user, now);
  await db.$transaction(async (tx) => {
    const used = await tx.authRefreshToken.updateMany({
      where: { jti: claims.jti, blacklistedAt: null },
      data: { blacklistedAt: new Date(now) },
    });
    if (used.count !== 1) throw new InvalidTokenError("blacklisted");
    await registerRefresh(tx, user, refresh, now);
  });
  return { refresh: refresh.token, access: access.token };
}

async function decode(token: string, type: "access" | "refresh", now?: number): Promise<TokenClaims> {
  let payload: JWTPayload;
  try {
    ({ payload } = await jwtVerify(token, secret(), {
      algorithms: ["HS256"],
      currentDate: now === undefined ? undefined : new Date(now),
    }));
  } catch (error) {
    throw new InvalidTokenError(error instanceof joseErrors.JOSEError ? error.code : "malformed");
  }
  if (payload.token_type !== type) throw new InvalidTokenError("wrong_type");
  if (typeof payload.jti !== "string" || typeof payload.user_id !== "number") throw new InvalidTokenError("claims");
  return payload as TokenClaims;
}

/** Access válido (firma, expiración y `token_type`); si no, InvalidTokenError. */
export function verifyAccess(token: string, now?: number): Promise<TokenClaims> {
  return decode(token, "access", now);
}

/** Refresh válido, registrado y fuera de la blacklist; si no, InvalidTokenError. */
export async function verifyRefresh(token: string, db: PrismaClient = getDb(), now?: number): Promise<TokenClaims> {
  const claims = await decode(token, "refresh", now);
  const row = await db.authRefreshToken.findUnique({ where: { jti: claims.jti } });
  if (!row || row.blacklistedAt !== null) throw new InvalidTokenError("blacklisted");
  return claims;
}

/**
 * Pone el refresh en la blacklist. Devuelve `true` solo si esta llamada lo revocó (una sola
 * sentencia condicional: si otra petición lo revocó antes, `false`; revisión 2).
 */
export async function blacklist(jti: string, db: PrismaClient = getDb()): Promise<boolean> {
  const result = await db.authRefreshToken.updateMany({
    where: { jti, blacklistedAt: null },
    data: { blacklistedAt: new Date() },
  });
  return result.count === 1;
}

/** Respuesta 452 `"token_not_valid"` del handler de excepciones del legado. */
export function tokenNotValidResponse(): Response {
  return Response.json(TOKEN_NOT_VALID, { status: TOKEN_NOT_VALID_STATUS });
}
