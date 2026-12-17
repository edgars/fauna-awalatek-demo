# Gestión de ActivitiesActivities

## Why

El sistema legado mantiene ActivitiesActivities en la pantalla "Activities Activities" sobre la tabla `activities_activity` (10 campo(s)). La
aplicación moderna debe preservar ese registro — listar, crear, editar y eliminar — con las
reglas de negocio que el legado aplica, citadas por la clave `RK-…`.

## What Changes

- Rutas `/activities_activities`, `/activities_activities/new`, `/activities_activities/[id]/edit` y API `/api/activities_activities`.
- 4 requirement(s) de negocio del legado, 1 marcado(s) **NEEDS REVIEW**.
- 2 lookup(s) hacia otras entidades.

## Capabilities

### New Capabilities

- `activities-activities`: registro de ActivitiesActivities: lista, formularios, eliminación y reglas de negocio

### Modified Capabilities

_none_

## Impact

- Tabla `activities_activity` (migración propia).
- API `/api/activities_activities` y páginas de lista/formulario.
- Depende de la change de fundación.
