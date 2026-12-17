# Gestión de CompaniesExcelconfigs

## Why

El sistema legado mantiene CompaniesExcelconfigs en la pantalla "Companies Excelconfigs" sobre la tabla `companies_excelconfig` (2 campo(s)). La
aplicación moderna debe preservar ese registro — listar, crear, editar y eliminar — con las
reglas de negocio que el legado aplica, citadas por la clave `RK-…`.

## What Changes

- Rutas `/companies_excelconfigs`, `/companies_excelconfigs/new`, `/companies_excelconfigs/[id]/edit` y API `/api/companies_excelconfigs`.
- 0 requirement(s) de negocio del legado.
- 1 lookup(s) hacia otras entidades.

## Capabilities

### New Capabilities

- `companies-excelconfigs`: registro de CompaniesExcelconfigs: lista, formularios, eliminación y reglas de negocio

### Modified Capabilities

_none_

## Impact

- Tabla `companies_excelconfig` (migración propia).
- API `/api/companies_excelconfigs` y páginas de lista/formulario.
- Depende de la change de fundación.
