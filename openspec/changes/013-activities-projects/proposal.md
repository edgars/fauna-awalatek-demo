# Gestión de ActivitiesProjects

## Why

El sistema legado mantiene ActivitiesProjects en la pantalla "Activities Projects" sobre la tabla `activities_project` (3 campo(s)). La
aplicación moderna debe preservar ese registro — listar, crear, editar y eliminar — con las
reglas de negocio que el legado aplica, citadas por la clave `RK-…`.

## What Changes

- Rutas `/activities_projects`, `/activities_projects/new`, `/activities_projects/[id]/edit` y API `/api/activities_projects`.
- 2 requirement(s) de negocio del legado, 2 marcado(s) **NEEDS REVIEW**.
- 2 lookup(s) hacia otras entidades.

## Capabilities

### New Capabilities

- `activities-projects`: registro de ActivitiesProjects: lista, formularios, eliminación y reglas de negocio

### Modified Capabilities

_none_

## Impact

- Tabla `activities_project` (migración propia).
- API `/api/activities_projects` y páginas de lista/formulario.
- Depende de la change de fundación.
