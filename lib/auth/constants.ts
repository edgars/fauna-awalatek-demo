// Constantes de autenticación sin dependencias de servidor (las importa también proxy.ts).

/** Cookie de la sesión web (D-31): token opaco; en `auth_session` se guarda su SHA-256. */
export const SESSION_COOKIE = "fauna_session";

/** Grupo que da acceso a la web (`COMPANY_ADMIN_GROUPS` del legado, D-05). */
export const COMPANY_ADMIN_GROUP = "Administrador de Empresa";
/** Grupo sembrado por D-04; solo no da acceso a la web (A-035-07). */
export const ADMIN_GROUP = "admin";

/** RK-ec0f561f4dbd: texto del legado (`users/views.py:23`). */
export const INVALID_CREDENTIALS_MESSAGE = "Usuario o contraseña inválidos.";
