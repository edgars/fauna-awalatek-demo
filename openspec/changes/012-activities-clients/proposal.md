# Gestión de ActivitiesClients

## Why

El sistema legado mantiene ActivitiesClients en la pantalla "Activities Clients" sobre la tabla `activities_client` (2 campo(s)). La
aplicación moderna debe preservar ese registro — listar, crear, editar y eliminar — con las
reglas de negocio que el legado aplica, citadas por la clave `RK-…`.

## What Changes

- Rutas `/activities_clients`, `/activities_clients/new`, `/activities_clients/[id]/edit` y API `/api/activities_clients`.
- 2 requirement(s) de negocio del legado, 2 marcado(s) **NEEDS REVIEW**.
- 1 lookup(s) hacia otras entidades.

## Capabilities

### New Capabilities

- `activities-clients`: registro de ActivitiesClients: lista, formularios, eliminación y reglas de negocio

### Modified Capabilities

_none_

## Impact

- Tabla `activities_client` (migración propia).
- API `/api/activities_clients` y páginas de lista/formulario.
- Depende de la change de fundación.
