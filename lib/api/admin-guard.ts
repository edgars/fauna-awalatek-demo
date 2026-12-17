import { ApiError } from "./errors";

// Punto único de acceso de administración (D-002-05, que sustituye a D-002-01; D-06). Toda ruta
// de un registro de "Administración" llama a `assertAdminApi` primero, dentro de `withApi`, y las
// pantallas de alta/edición consultan `hasAdminAccess`.
//
// Mientras no exista verificación de identidad y rol, se niega todo: la change siguiente a la
// 035 cambia solo el cuerpo de estas funciones por `requireStaff` (401 sin sesión, 403 sin
// `isStaff`/`isSuperuser`).

export const NOT_AUTHENTICATED = { detail: "Las credenciales de autenticación no se proveyeron." };

/** ¿Quien pide puede administrar? Hoy, sin verificación de identidad, nunca. */
export async function hasAdminAccess(request?: Request): Promise<boolean> {
  // TODO(review): D-002-05 requireStaff de la 035 (401/403): hasta entonces se niega todo.
  void request;
  return false;
}

/** Lanza `ApiError` 401/403 (que `withApi` convierte en respuesta) si no puede administrar. */
export async function assertAdminApi(request: Request): Promise<void> {
  if (!(await hasAdminAccess(request))) {
    throw new ApiError(401, NOT_AUTHENTICATED);
  }
}
