# Gestión de PecsMenus

## Why

El sistema legado mantiene PecsMenus en la pantalla "Pecs Menus" sobre la tabla `pecs_menu` (2 campo(s)). La
aplicación moderna debe preservar ese registro — listar, crear, editar y eliminar — con las
reglas de negocio que el legado aplica, citadas por la clave `RK-…`.

## What Changes

- Rutas `/pecs_menus`, `/pecs_menus/new`, `/pecs_menus/[id]/edit` y API `/api/pecs_menus`.
- 0 requirement(s) de negocio del legado.
- 1 lookup(s) hacia otras entidades.

## Capabilities

### New Capabilities

- `pecs-menus`: registro de PecsMenus: lista, formularios, eliminación y reglas de negocio

### Modified Capabilities

_none_

## Impact

- Tabla `pecs_menu` (migración propia).
- API `/api/pecs_menus` y páginas de lista/formulario.
- Depende de la change de fundación.
