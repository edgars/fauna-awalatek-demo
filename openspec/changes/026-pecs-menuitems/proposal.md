# Gestión de PecsMenuitems

## Why

El sistema legado mantiene PecsMenuitems en la pantalla "Pecs Menuitems" sobre la tabla `pecs_menuitem` (7 campo(s)). La
aplicación moderna debe preservar ese registro — listar, crear, editar y eliminar — con las
reglas de negocio que el legado aplica, citadas por la clave `RK-…`.

## What Changes

- Rutas `/pecs_menuitems`, `/pecs_menuitems/new`, `/pecs_menuitems/[id]/edit` y API `/api/pecs_menuitems`.
- 1 requirement(s) de negocio del legado.
- 2 lookup(s) hacia otras entidades.

## Capabilities

### New Capabilities

- `pecs-menuitems`: registro de PecsMenuitems: lista, formularios, eliminación y reglas de negocio

### Modified Capabilities

_none_

## Impact

- Tabla `pecs_menuitem` (migración propia).
- API `/api/pecs_menuitems` y páginas de lista/formulario.
- Depende de la change de fundación.
