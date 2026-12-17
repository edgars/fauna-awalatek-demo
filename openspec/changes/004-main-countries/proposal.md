# Gestión de MainCountries

## Why

El sistema legado mantiene MainCountries en la pantalla "Main Countries" sobre la tabla `main_country` (3 campo(s)). La
aplicación moderna debe preservar ese registro — listar, crear, editar y eliminar — con las
reglas de negocio que el legado aplica, citadas por la clave `RK-…`.

## What Changes

- Rutas `/main_countries`, `/main_countries/new`, `/main_countries/[id]/edit` y API `/api/main_countries`.
- 1 requirement(s) de negocio del legado.
- 0 lookup(s) hacia otras entidades.

## Capabilities

### New Capabilities

- `main-countries`: registro de MainCountries: lista, formularios, eliminación y reglas de negocio

### Modified Capabilities

_none_

## Impact

- Tabla `main_country` (migración propia).
- API `/api/main_countries` y páginas de lista/formulario.
- Depende de la change de fundación.
