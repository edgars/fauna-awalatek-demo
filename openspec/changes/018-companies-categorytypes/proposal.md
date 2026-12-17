# Gestión de CompaniesCategorytypes

## Why

El sistema legado mantiene CompaniesCategorytypes en la pantalla "Companies Categorytypes" sobre la tabla `companies_categorytype` (1 campo(s)). La
aplicación moderna debe preservar ese registro — listar, crear, editar y eliminar — con las
reglas de negocio que el legado aplica, citadas por la clave `RK-…`.

## What Changes

- Rutas `/companies_categorytypes`, `/companies_categorytypes/new`, `/companies_categorytypes/[id]/edit` y API `/api/companies_categorytypes`.
- 0 requirement(s) de negocio del legado.
- 0 lookup(s) hacia otras entidades.

## Capabilities

### New Capabilities

- `companies-categorytypes`: registro de CompaniesCategorytypes: lista, formularios, eliminación y reglas de negocio

### Modified Capabilities

_none_

## Impact

- Tabla `companies_categorytype` (migración propia).
- API `/api/companies_categorytypes` y páginas de lista/formulario.
- Depende de la change de fundación.
