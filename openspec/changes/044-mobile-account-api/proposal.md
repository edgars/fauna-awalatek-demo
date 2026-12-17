# API móvil de cuentas

## Why

El legado es el backend del app móvil y expone en `/api/main/` las operaciones de cuenta (`main/urls.py`,
`main/api.py:63-170`: `RegisterAPIView`, `CurrentUserAPIView`, `UserDetailAPIView`). Ninguna change del
paquete las tiene (informes g3 "API movel de usuario" y g4 tabla de rutas). D-10 manda reproducirlas en los
mismos caminos, autenticadas por JWT, en esta change.

## What Changes

- `POST /api/main/register/`: registro público; email existente → `409` "Ya existe un usuario con este
  correo o nombre de usuario"; `username` derivado por RK-d7e39dcc3424.
- `GET /api/main/current/`: usuario autenticado.
- `GET /api/main/user/<username>/`: ver un usuario por username.
- `PUT`/`PATCH /api/main/user/<username>/`: editar `firstName`, `lastName` y `avatar`, solo el propio usuario.
- `DELETE /api/main/user/<username>/`: eliminar solo el propio usuario.

## Capabilities

### New Capabilities

- `mobile-account-api`: registro, usuario actual y ver/editar/eliminar el propio usuario por la API del app.

### Modified Capabilities

_none_

## Impact

- Depende de: 035-auth-and-access (tabla `users_user`, `deriveUsername`, `assertEmailAvailable`,
  `assertSelf`, `toPublicUser`, `requireApiUser`), 028-users-users (M2M `companies`).
- Código: `app/api/main/register/route.ts`, `app/api/main/current/route.ts`,
  `app/api/main/user/[username]/route.ts`, `lib/uploads/avatar.ts` (escribe en el volumen de uploads, D-23).
- Fuera de alcance (D-10): dispositivos v1 `/api/main/devices/*`, `/register_device/`,
  `/send_push_notification/`, la página estática `/auth/register/`, documentación OpenAPI; cambio y
  recuperación de contraseña; edición de otros campos del usuario.
