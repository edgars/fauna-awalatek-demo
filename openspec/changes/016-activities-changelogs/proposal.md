# Gestión de ActivitiesChangelogs

## Why

El sistema legado mantiene ActivitiesChangelogs en la pantalla "Activities Changelogs" sobre la tabla `activities_changelog` (6 campo(s)). La
aplicación moderna debe preservar ese registro — listar, crear, editar y eliminar — con las
reglas de negocio que el legado aplica, citadas por la clave `RK-…`.

## What Changes

- Rutas `/activities_changelogs`, `/activities_changelogs/new`, `/activities_changelogs/[id]/edit` y API `/api/activities_changelogs`.
- 0 requirement(s) de negocio del legado.
- 1 lookup(s) hacia otras entidades.

## Capabilities

### New Capabilities

- `activities-changelogs`: registro de ActivitiesChangelogs: lista, formularios, eliminación y reglas de negocio

### Modified Capabilities

_none_

## Impact

- Tabla `activities_changelog` (migración propia).
- API `/api/activities_changelogs` y páginas de lista/formulario.
- Depende de la change de fundación.
