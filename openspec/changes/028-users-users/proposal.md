# Gestión de UsersUsers

## Why

El sistema legado mantiene UsersUsers en la pantalla "Users Users" sobre la tabla `users_user` (13 campo(s)). La
aplicación moderna debe preservar ese registro — listar, crear, editar y eliminar — con las
reglas de negocio que el legado aplica, citadas por la clave `RK-…`.

## What Changes

- Rutas `/users_users`, `/users_users/new`, `/users_users/[id]/edit` y API `/api/users_users`.
- 1 requirement(s) de negocio del legado.
- 0 lookup(s) hacia otras entidades.

## Capabilities

### New Capabilities

- `users-users`: registro de UsersUsers: lista, formularios, eliminación y reglas de negocio

### Modified Capabilities

_none_

## Impact

- Tabla `users_user` (migración propia).
- API `/api/users_users` y páginas de lista/formulario.
- Depende de la change de fundación.
