# Autenticación y acceso

## Why

El paquete generado no tiene login, sesión, logout ni control de acceso en ninguna change, y trata
`users_user` como un CRUD común (hallazgo de autenticación de los informes de conferencia g3 y g4).
En el legado toda pantalla web exige login (`@login_required`, `LOGIN_URL='main-login'` en
`settings/common.py`), solo entra por `/auth/` quien es administrador de empresa (`users/views.py`), las
contraseñas se guardan con Argon2 y la API del app móvil se autentica con JWT (simplejwt: access 5 min,
refresh 1 día, rotación y blacklist; token inválido responde 452). Casi todas las tablas tienen
`user_created` → `users_user`, así que el usuario y el login tienen que existir justo después de la
fundación (D-04).

## What Changes

- Tabla `users_user` completa (campos de `AbstractUser` + `email` único que es el login, `avatar`,
  `sendNotifications`, `created`, `modified`), **sin** la M2M `companies` (queda en 028).
- Tablas `auth_group` y `users_user_groups`; siembra de los grupos "Administrador de Empresa" y "admin".
- Hash de contraseña Argon2.
- `username` derivado del email al crear (RK-d7e39dcc3424) y email único (RK-41e4971eabe4).
- Login web en `/auth` y logout en `/auth/logout` con RK-44f00407de5a y RK-ec0f561f4dbd (D-05).
- Guarda de rutas: toda pantalla web y toda API exigen usuario autenticado; el grupo
  "Administración" exige `isStaff` o `isSuperuser` (D-05, D-06, D-27); access JWT inválido responde
  `452 "token_not_valid"` como el legado (A-035-03).
- JWT del app móvil con el contrato del legado: `POST /api/main/login/` (`{email, password}` →
  `{refresh, access}`), `POST /api/main/refresh/` (rotación + blacklist) y `POST /api/main/logout/`
  (blacklist del `refresh_token`) (A-035-02, A-035-03, A-035-04, D-035-01, D-035-02).
- Script de creación del primer superusuario.

## Capabilities

### New Capabilities

- `auth-and-access`: usuarios, grupos, contraseñas, sesión web, guarda de rutas y JWT del app móvil.

### Modified Capabilities

_none_

## Impact

- Depende de: 001-project-foundation.
- Prisma: modelos `UsersUser` (`users_user`), `AuthGroup` (`auth_group`), `UsersUserGroup`
  (`users_user_groups`), `AuthSession` (`auth_session`), `AuthRefreshToken` (`auth_refresh_token`).
- Código: `lib/auth/*`, `proxy.ts` (se añade la comprobación de la cookie; ya existe desde la 001),
  `app/(app)/layout.tsx` y `app/(app)/(admin)/layout.tsx` (guardas), `app/auth/*`,
  `app/api/main/{login,refresh,logout}/route.ts`, `lib/api/request-guard.ts` (opción `form`, D-035-02),
  `scripts/create-superuser.ts`.
- Variables de entorno nuevas: `AUTH_SECRET`, `JWT_ACCESS_TTL`, `JWT_REFRESH_TTL`, `SESSION_TTL`.
- Changes que pasan a usar esta: 028-users-users (pantalla de administración de usuarios + M2M
  `companies`, ya no crea `users_user`), 036-company-context, 044-mobile-account-api y toda change con
  `user_created`.

## Out of scope

- M2M `users_user_companies` y pantalla de administración de usuarios (028).
- Permisos finos `user_permissions` del admin de Django (D-27).
- Registro, usuario actual y perfil por API (044); dispositivos v1 GCM/APNS, `/register_device/`,
  `/send_push_notification/` y la página estática `/auth/register/` (D-10, A-84).
- Vistas `/accounts/...` de Django (recuperar/cambiar contraseña): montadas en `asi-backend/urls.py` pero
  ninguna pantalla del legado las enlaza (A-85, A-035-07).
- Migración de datos/hashes del legado.
- Reglas **no implementadas por ser código muerto del legado** (A-035-01): `UserLoginSerializer`,
  `UserLogoutSerializer`, `UserSignUpSerializer` y `AccountVerificationSerializer` de
  `main/serializers.py` no los usa ninguna vista ni URL:
  RK-92b568055324 ("Invalid credentials", línea 89), RK-d86c9b8f4409 ("Account is not active yet.",
  línea 91, lee `is_verified`, campo inexistente), RK-cadf2748d6bb ("Invalid operation", línea 110),
  RK-5981af974822 ("Passwords don't match.", línea 135), RK-d4ed04e09be7 ("Verification link has
  expired", línea 176), RK-e67e9b592d44 y RK-b4230d8bfe1d ("Invalid token", líneas 178 y 180).
