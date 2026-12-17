# Gestión de MainStates

## Why

El sistema legado mantiene MainStates en la pantalla "Main States" sobre la tabla `main_state` (5 campo(s)). La
aplicación moderna debe preservar ese registro — listar, crear, editar y eliminar — con las
reglas de negocio que el legado aplica, citadas por la clave `RK-…`.

## What Changes

- Rutas `/main_states`, `/main_states/new`, `/main_states/[id]/edit` y API `/api/main_states`.
- 0 requirement(s) de negocio del legado.
- 1 lookup(s) hacia otras entidades.

## Capabilities

### New Capabilities

- `main-states`: registro de MainStates: lista, formularios, eliminación y reglas de negocio

### Modified Capabilities

_none_

## Impact

- Tabla `main_state` (migración propia).
- API `/api/main_states` y páginas de lista/formulario.
- Depende de la change de fundación.
