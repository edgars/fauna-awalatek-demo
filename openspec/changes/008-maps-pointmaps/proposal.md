# Gestión de MapsPointmaps

## Why

El sistema legado mantiene MapsPointmaps en la pantalla "Maps Pointmaps" sobre la tabla `maps_pointmap` (17 campo(s)). La
aplicación moderna debe preservar ese registro — listar, crear, editar y eliminar — con las
reglas de negocio que el legado aplica, citadas por la clave `RK-…`.

## What Changes

- Rutas `/maps_pointmaps`, `/maps_pointmaps/new`, `/maps_pointmaps/[id]/edit` y API `/api/maps_pointmaps`.
- 0 requirement(s) de negocio del legado.
- 1 lookup(s) hacia otras entidades.

## Capabilities

### New Capabilities

- `maps-pointmaps`: registro de MapsPointmaps: lista, formularios, eliminación y reglas de negocio

### Modified Capabilities

_none_

## Impact

- Tabla `maps_pointmap` (migración propia).
- API `/api/maps_pointmaps` y páginas de lista/formulario.
- Depende de la change de fundación.
