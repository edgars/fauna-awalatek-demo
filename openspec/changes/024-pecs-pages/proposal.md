# Gestión de PecsPages

## Why

El sistema legado mantiene PecsPages en la pantalla "Pecs Pages" sobre la tabla `pecs_page` (14 campo(s)). La
aplicación moderna debe preservar ese registro — listar, crear, editar y eliminar — con las
reglas de negocio que el legado aplica, citadas por la clave `RK-…`.

## What Changes

- Rutas `/pecs_pages`, `/pecs_pages/new`, `/pecs_pages/[id]/edit` y API `/api/pecs_pages`.
- 0 requirement(s) de negocio del legado.
- 1 lookup(s) hacia otras entidades.

## Capabilities

### New Capabilities

- `pecs-pages`: registro de PecsPages: lista, formularios, eliminación y reglas de negocio

### Modified Capabilities

_none_

## Impact

- Tabla `pecs_page` (migración propia).
- API `/api/pecs_pages` y páginas de lista/formulario.
- Depende de la change de fundación.
