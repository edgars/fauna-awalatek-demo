# Gestión de MapsRoads

## Why

El sistema legado mantiene MapsRoads en la pantalla "Maps Roads" sobre la tabla `maps_road` (4 campo(s)). La
aplicación moderna debe preservar ese registro — listar, crear, editar y eliminar — con las
reglas de negocio que el legado aplica, citadas por la clave `RK-…`.

## What Changes

- Rutas `/maps_roads`, `/maps_roads/new`, `/maps_roads/[id]/edit` y API `/api/maps_roads`.
- 0 requirement(s) de negocio del legado.
- 3 lookup(s) hacia otras entidades.

## Capabilities

### New Capabilities

- `maps-roads`: registro de MapsRoads: lista, formularios, eliminación y reglas de negocio

### Modified Capabilities

_none_

## Impact

- Tabla `maps_road` (migración propia).
- API `/api/maps_roads` y páginas de lista/formulario.
- Depende de la change de fundación.
