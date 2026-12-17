# Gestión de MapsLinemaps

## Why

El sistema legado mantiene MapsLinemaps en la pantalla "Maps Linemaps" sobre la tabla `maps_linemap` (21 campo(s)). La
aplicación moderna debe preservar ese registro — listar, crear, editar y eliminar — con las
reglas de negocio que el legado aplica, citadas por la clave `RK-…`.

## What Changes

- Rutas `/maps_linemaps`, `/maps_linemaps/new`, `/maps_linemaps/[id]/edit` y API `/api/maps_linemaps`.
- 0 requirement(s) de negocio del legado.
- 2 lookup(s) hacia otras entidades.

## Capabilities

### New Capabilities

- `maps-linemaps`: registro de MapsLinemaps: lista, formularios, eliminación y reglas de negocio

### Modified Capabilities

_none_

## Impact

- Tabla `maps_linemap` (migración propia).
- API `/api/maps_linemaps` y páginas de lista/formulario.
- Depende de la change de fundación.
