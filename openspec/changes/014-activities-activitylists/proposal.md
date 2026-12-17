# Gestión de ActivitiesActivitylists

## Why

El sistema legado mantiene ActivitiesActivitylists en la pantalla "Activities Activitylists" sobre la tabla `activities_activitylist` (6 campo(s)). La
aplicación moderna debe preservar ese registro — listar, crear, editar y eliminar — con las
reglas de negocio que el legado aplica, citadas por la clave `RK-…`.

## What Changes

- Rutas `/activities_activitylists`, `/activities_activitylists/new`, `/activities_activitylists/[id]/edit` y API `/api/activities_activitylists`.
- 0 requirement(s) de negocio del legado.
- 4 lookup(s) hacia otras entidades.

## Capabilities

### New Capabilities

- `activities-activitylists`: registro de ActivitiesActivitylists: lista, formularios, eliminación y reglas de negocio

### Modified Capabilities

_none_

## Impact

- Tabla `activities_activitylist` (migración propia).
- API `/api/activities_activitylists` y páginas de lista/formulario.
- Depende de la change de fundación.
