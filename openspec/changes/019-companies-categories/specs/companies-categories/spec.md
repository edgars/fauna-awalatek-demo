# Spec Delta

## Purpose

Registro de CompaniesCategories: la aplicación SHALL mantener los registros de `companies_category` como lo hacía el sistema legado — listar, crear, editar y eliminar — aplicando las reglas de negocio extraídas del legado.

## ADDED Requirements

### Requirement: Listar CompaniesCategories
El sistema SHALL mostrar en `/companies_categories` una lista paginada de CompaniesCategories con búsqueda y las columnas: `name`, `typeId`, `companyId`, `zones`, `icon`.

#### Scenario: Abrir la lista
- **WHEN** el operador abre `/companies_categories`
- **THEN** ve la tabla con las columnas `name`, `typeId`, `companyId`, `zones`, `icon`, paginada
- **AND** puede filtrar con la búsqueda

### Requirement: Crear CompaniesCategories
El sistema SHALL permitir crear un registro de CompaniesCategories en `/companies_categories/new` con los campos, en este orden: `name`, `typeId`, `companyId`, `zones`, `icon`.

#### Scenario: Guardar un registro válido
- **WHEN** el operador rellena el formulario y guarda
- **THEN** el registro se graba en `companies_category` y la lista lo muestra

### Requirement: Editar CompaniesCategories
El sistema SHALL permitir editar un registro existente de CompaniesCategories en `/companies_categories/[id]/edit`, con el formulario prellenado.

#### Scenario: Modificar un registro
- **WHEN** el operador abre un registro de la lista, cambia un campo y guarda
- **THEN** el registro se actualiza y la lista refleja el cambio

### Requirement: Eliminar CompaniesCategories
El sistema SHALL permitir eliminar un registro de CompaniesCategories tras una confirmación explícita.

#### Scenario: Eliminar con confirmación
- **GIVEN** un registro abierto para edición
- **WHEN** el operador pulsa *Eliminar* y confirma
- **THEN** el registro se borra de `companies_category` y la lista deja de mostrarlo
- **AND** cancelar la confirmación no cambia nada

### Requirement: Campos obligatorios de CompaniesCategories
El sistema SHALL rechazar guardar CompaniesCategories sin los campos obligatorios: `name`.

#### Scenario: Guardar sin un campo obligatorio
- **WHEN** el operador guarda con `name` vacío
- **THEN** el formulario muestra un error inline en el campo y nada se graba
- **AND** la API responde `400` con el mensaje del campo

### Requirement: `typeId` referencia CompaniesCategorytype
El campo `typeId` de CompaniesCategories SHALL elegirse entre los registros de CompaniesCategorytype (lista de `/api/companies_categorytypes`) y guardar el id del registro elegido.

#### Scenario: Elegir un registro relacionado
- **WHEN** el operador abre el campo `typeId`
- **THEN** ve los registros de CompaniesCategorytype y, al elegir uno, su id se guarda en `typeId`

### Requirement: `companyId` referencia CompaniesCompany
El campo `companyId` de CompaniesCategories SHALL elegirse entre los registros de CompaniesCompany (lista de `/api/companies_companies`) y guardar el id del registro elegido.

#### Scenario: Elegir un registro relacionado
- **WHEN** el operador abre el campo `companyId`
- **THEN** ve los registros de CompaniesCompany y, al elegir uno, su id se guarda en `companyId`

