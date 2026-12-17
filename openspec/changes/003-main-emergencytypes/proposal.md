# Gestión de MainEmergencytypes

## Why

El sistema legado mantiene MainEmergencytypes en la pantalla "Main Emergencytypes" sobre la tabla `main_emergencytypes` (7 campo(s)). La
aplicación moderna debe preservar ese registro — listar, crear, editar y eliminar — con las
reglas de negocio que el legado aplica, citadas por la clave `RK-…`.

## What Changes

- Rutas `/main_emergencytypes`, `/main_emergencytypes/new`, `/main_emergencytypes/[id]/edit` y API `/api/main_emergencytypes`.
- 0 requirement(s) de negocio del legado.
- 0 lookup(s) hacia otras entidades.

## Capabilities

### New Capabilities

- `main-emergencytypes`: registro de MainEmergencytypes: lista, formularios, eliminación y reglas de negocio

### Modified Capabilities

_none_

## Impact

- Tabla `main_emergencytypes` (migración propia).
- API `/api/main_emergencytypes` y páginas de lista/formulario.
- Depende de la change de fundación.
