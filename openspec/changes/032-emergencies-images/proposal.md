# Gestión de EmergenciesImages

## Why

El sistema legado mantiene EmergenciesImages en la pantalla "Emergencies Images" sobre la tabla `emergencies_image` (7 campo(s)). La
aplicación moderna debe preservar ese registro — listar, crear, editar y eliminar — con las
reglas de negocio que el legado aplica, citadas por la clave `RK-…`.

## What Changes

- Rutas `/emergencies_images`, `/emergencies_images/new`, `/emergencies_images/[id]/edit` y API `/api/emergencies_images`.
- 1 requirement(s) de negocio del legado, 1 marcado(s) **NEEDS REVIEW**.
- 2 lookup(s) hacia otras entidades.

## Capabilities

### New Capabilities

- `emergencies-images`: registro de EmergenciesImages: lista, formularios, eliminación y reglas de negocio

### Modified Capabilities

_none_

## Impact

- Tabla `emergencies_image` (migración propia).
- API `/api/emergencies_images` y páginas de lista/formulario.
- Depende de la change de fundación.
