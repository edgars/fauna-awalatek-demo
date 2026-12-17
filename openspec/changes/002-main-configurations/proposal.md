# Gestión de MainConfigurations

## Why

El sistema legado mantiene MainConfigurations en la pantalla "Main Configurations" sobre la tabla `main_configuration` (2 campo(s)). La
aplicación moderna debe preservar ese registro — listar, crear, editar y eliminar — con las
reglas de negocio que el legado aplica, citadas por la clave `RK-…`.

## What Changes

- Rutas `/main_configurations`, `/main_configurations/new`, `/main_configurations/[id]/edit` y API `/api/main_configurations`.
- 0 requirement(s) de negocio del legado.
- 0 lookup(s) hacia otras entidades.

## Capabilities

### New Capabilities

- `main-configurations`: registro de MainConfigurations: lista, formularios, eliminación y reglas de negocio

### Modified Capabilities

_none_

## Impact

- Tabla `main_configuration` (migración propia).
- API `/api/main_configurations` y páginas de lista/formulario.
- Depende de la change de fundación.
