# Gestión de CompaniesCategories

## Why

El sistema legado mantiene CompaniesCategories en la pantalla "Companies Categories" sobre la tabla `companies_category` (5 campo(s)). La
aplicación moderna debe preservar ese registro — listar, crear, editar y eliminar — con las
reglas de negocio que el legado aplica, citadas por la clave `RK-…`.

## What Changes

- Rutas `/companies_categories`, `/companies_categories/new`, `/companies_categories/[id]/edit` y API `/api/companies_categories`.
- 0 requirement(s) de negocio del legado.
- 2 lookup(s) hacia otras entidades.

## Capabilities

### New Capabilities

- `companies-categories`: registro de CompaniesCategories: lista, formularios, eliminación y reglas de negocio

### Modified Capabilities

_none_

## Impact

- Tabla `companies_category` (migración propia).
- API `/api/companies_categories` y páginas de lista/formulario.
- Depende de la change de fundación.
