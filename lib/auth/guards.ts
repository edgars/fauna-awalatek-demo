import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { cache } from "react";
import { ApiError } from "@/lib/api/errors";
import { FORBIDDEN_MESSAGE } from "@/components/states/forbidden-state";
import { SESSION_COOKIE } from "./constants";
import {
  InvalidTokenError,
  NOT_AUTHENTICATED_MESSAGE,
  TOKEN_NOT_VALID,
  TOKEN_NOT_VALID_STATUS,
  USER_INACTIVE_MESSAGE,
  USER_NOT_FOUND_MESSAGE,
  verifyAccess,
} from "./jwt";
import { getSessionUser, readSessionCookie } from "./session";
import { findUserById, isStaffUser, type AuthUser } from "./users";

// Guarda en dos niveles (D-06, D-27): toda pantalla y API exige usuario; el grupo
// "Administración" exige además isStaff/isSuperuser. Sin user_permissions.

/** Usuario de la sesión de la petición actual (una sola consulta por render). */
export const currentUser = cache(async (): Promise<AuthUser | null> => {
  await connection(); // solo en petición: la sesión depende del reloj y de la cookie
  const store = await cookies();
  return getSessionUser(store.get(SESSION_COOKIE)?.value);
});

/** Pantallas: sin sesión válida redirige a /auth. */
export async function requireUser(): Promise<AuthUser> {
  const user = await currentUser();
  if (!user) redirect("/auth");
  return user;
}

/**
 * Pantallas del grupo "Administración": sin sesión redirige a /auth; con sesión pero sin
 * isStaff/isSuperuser devuelve `null` y el layout muestra el estado "sin permiso".
 */
export async function requireStaff(): Promise<AuthUser | null> {
  const user = await requireUser();
  return isStaffUser(user) ? user : null;
}

const WWW_AUTHENTICATE = { "WWW-Authenticate": 'Bearer realm="api"' };

class UnauthorizedError extends ApiError {
  constructor(detail: string) {
    super(401, { detail }, WWW_AUTHENTICATE);
  }
}

function bearerToken(request: Request): string | null | undefined {
  const header = request.headers.get("authorization");
  if (!header) return undefined;
  const [scheme, token, ...rest] = header.trim().split(/\s+/);
  if (scheme !== "Bearer") return undefined; // otro esquema: como si no hubiera credencial (DRF)
  if (!token || rest.length > 0) return null;
  return token;
}

/**
 * APIs: cookie de sesión (pantallas) o `Authorization: Bearer <access>` (app móvil, D-10).
 * Sin credencial → 401; Bearer inválido, expirado o que no es access → 452 "token_not_valid"
 * (A-035-03); usuario del token inexistente o inactivo → 401.
 */
export async function requireApiUser(request: Request): Promise<AuthUser> {
  const token = bearerToken(request);
  if (token === undefined) {
    const user = await getSessionUser(readSessionCookie(request));
    if (!user) throw new UnauthorizedError(NOT_AUTHENTICATED_MESSAGE);
    return user;
  }
  return requireBearerUser(request);
}

/**
 * Solo `Authorization: Bearer <access>` (JWTAuthentication, única autenticación del REST del
 * legado): la cookie de sesión web no sirve. Lo usa el logout móvil (revisión 1, ítem 1).
 */
export async function requireBearerUser(request: Request): Promise<AuthUser> {
  const token = bearerToken(request);
  if (!token) throw new UnauthorizedError(NOT_AUTHENTICATED_MESSAGE);
  let userId: number;
  try {
    userId = (await verifyAccess(token)).user_id;
  } catch (error) {
    if (error instanceof InvalidTokenError) throw new ApiError(TOKEN_NOT_VALID_STATUS, TOKEN_NOT_VALID);
    throw error;
  }
  const user = await findUserById(userId);
  if (!user) throw new UnauthorizedError(USER_NOT_FOUND_MESSAGE);
  if (!user.isActive) throw new UnauthorizedError(USER_INACTIVE_MESSAGE);
  return user;
}

/** APIs del grupo "Administración": además exige isStaff/isSuperuser → 403. */
export async function requireApiStaff(request: Request): Promise<AuthUser> {
  const user = await requireApiUser(request);
  if (!isStaffUser(user)) throw new ApiError(403, { detail: FORBIDDEN_MESSAGE });
  return user;
}
