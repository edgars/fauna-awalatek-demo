# Gestión de MainCities

## Why

El sistema legado mantiene MainCities en la pantalla "Main Cities" sobre la tabla `main_city` (7 campo(s)). La
aplicación moderna debe preservar ese registro — listar, crear, editar y eliminar — con las
reglas de negocio que el legado aplica, citadas por la clave `RK-…`.

## What Changes

- Rutas `/main_cities`, `/main_cities/new`, `/main_cities/[id]/edit` y API `/api/main_cities`.
- 0 requirement(s) de negocio del legado.
- 1 lookup(s) hacia otras entidades.

## Capabilities

### New Capabilities

- `main-cities`: registro de MainCities: lista, formularios, eliminación y reglas de negocio

### Modified Capabilities

_none_

## Impact

- Tabla `main_city` (migración propia).
- API `/api/main_cities` y páginas de lista/formulario.
- Depende de la change de fundación.
