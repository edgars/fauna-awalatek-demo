# Gestión de CompaniesIncidents

## Why

El sistema legado mantiene CompaniesIncidents en la pantalla "Companies Incidents" sobre la tabla `companies_incident` (6 campo(s)). La
aplicación moderna debe preservar ese registro — listar, crear, editar y eliminar — con las
reglas de negocio que el legado aplica, citadas por la clave `RK-…`.

## What Changes

- Rutas `/companies_incidents`, `/companies_incidents/new`, `/companies_incidents/[id]/edit` y API `/api/companies_incidents`.
- 0 requirement(s) de negocio del legado.
- 2 lookup(s) hacia otras entidades.

## Capabilities

### New Capabilities

- `companies-incidents`: registro de CompaniesIncidents: lista, formularios, eliminación y reglas de negocio

### Modified Capabilities

_none_

## Impact

- Tabla `companies_incident` (migración propia).
- API `/api/companies_incidents` y páginas de lista/formulario.
- Depende de la change de fundación.
