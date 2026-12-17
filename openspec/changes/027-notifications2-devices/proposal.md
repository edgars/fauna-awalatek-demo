# Gestión de Notifications2Devices

## Why

El sistema legado mantiene Notifications2Devices en la pantalla "Notifications2 Devices" sobre la tabla `notifications2_device` (3 campo(s)). La
aplicación moderna debe preservar ese registro — listar, crear, editar y eliminar — con las
reglas de negocio que el legado aplica, citadas por la clave `RK-…`.

## What Changes

- Rutas `/notifications2_devices`, `/notifications2_devices/new`, `/notifications2_devices/[id]/edit` y API `/api/notifications2_devices`.
- 1 requirement(s) de negocio del legado.
- 1 lookup(s) hacia otras entidades.

## Capabilities

### New Capabilities

- `notifications2-devices`: registro de Notifications2Devices: lista, formularios, eliminación y reglas de negocio

### Modified Capabilities

_none_

## Impact

- Tabla `notifications2_device` (migración propia).
- API `/api/notifications2_devices` y páginas de lista/formulario.
- Depende de la change de fundación.
