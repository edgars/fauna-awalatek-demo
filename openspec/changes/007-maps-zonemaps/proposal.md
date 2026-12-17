# Gestión de MapsZonemaps

## Why

El sistema legado mantiene MapsZonemaps en la pantalla "Maps Zonemaps" sobre la tabla `maps_zonemap` (20 campo(s)). La
aplicación moderna debe preservar ese registro — listar, crear, editar y eliminar — con las
reglas de negocio que el legado aplica, citadas por la clave `RK-…`.

## What Changes

- Rutas `/maps_zonemaps`, `/maps_zonemaps/new`, `/maps_zonemaps/[id]/edit` y API `/api/maps_zonemaps`.
- 2 requirement(s) de negocio del legado.
- 1 lookup(s) hacia otras entidades.

## Capabilities

### New Capabilities

- `maps-zonemaps`: registro de MapsZonemaps: lista, formularios, eliminación y reglas de negocio

### Modified Capabilities

_none_

## Impact

- Tabla `maps_zonemap` (migración propia).
- API `/api/maps_zonemaps` y páginas de lista/formulario.
- Depende de la change de fundación.
