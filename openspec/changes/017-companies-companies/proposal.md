# Gestión de CompaniesCompanies

## Why

El sistema legado mantiene CompaniesCompanies en la pantalla "Companies Companies" sobre la tabla `companies_company` (32 campo(s)). La
aplicación moderna debe preservar ese registro — listar, crear, editar y eliminar — con las
reglas de negocio que el legado aplica, citadas por la clave `RK-…`.

## What Changes

- Rutas `/companies_companies`, `/companies_companies/new`, `/companies_companies/[id]/edit` y API `/api/companies_companies`.
- 0 requirement(s) de negocio del legado.
- 1 lookup(s) hacia otras entidades.

## Capabilities

### New Capabilities

- `companies-companies`: registro de CompaniesCompanies: lista, formularios, eliminación y reglas de negocio

### Modified Capabilities

_none_

## Impact

- Tabla `companies_company` (migración propia).
- API `/api/companies_companies` y páginas de lista/formulario.
- Depende de la change de fundación.
