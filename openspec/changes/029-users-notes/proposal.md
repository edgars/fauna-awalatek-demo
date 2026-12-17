# Gestión de UsersNotes

## Why

El sistema legado mantiene UsersNotes en la pantalla "Users Notes" sobre la tabla `users_note` (3 campo(s)). La
aplicación moderna debe preservar ese registro — listar, crear, editar y eliminar — con las
reglas de negocio que el legado aplica, citadas por la clave `RK-…`.

## What Changes

- Rutas `/users_notes`, `/users_notes/new`, `/users_notes/[id]/edit` y API `/api/users_notes`.
- 0 requirement(s) de negocio del legado.
- 1 lookup(s) hacia otras entidades.

## Capabilities

### New Capabilities

- `users-notes`: registro de UsersNotes: lista, formularios, eliminación y reglas de negocio

### Modified Capabilities

_none_

## Impact

- Tabla `users_note` (migración propia).
- API `/api/users_notes` y páginas de lista/formulario.
- Depende de la change de fundación.
