# Gestión de ZonesZones

## Why

El sistema legado mantiene ZonesZones en la pantalla "Zones Zones" sobre la tabla `zones_zone` (1 campo(s)). La
aplicación moderna debe preservar ese registro — listar, crear, editar y eliminar — con las
reglas de negocio que el legado aplica, citadas por la clave `RK-…`.

## What Changes

- Rutas `/zones_zones`, `/zones_zones/new`, `/zones_zones/[id]/edit` y API `/api/zones_zones`.
- 0 requirement(s) de negocio del legado.
- 0 lookup(s) hacia otras entidades.

## Capabilities

### New Capabilities

- `zones-zones`: registro de ZonesZones: lista, formularios, eliminación y reglas de negocio

### Modified Capabilities

_none_

## Impact

- Tabla `zones_zone` (migración propia).
- API `/api/zones_zones` y páginas de lista/formulario.
- Depende de la change de fundación.
