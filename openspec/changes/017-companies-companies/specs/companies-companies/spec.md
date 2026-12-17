# Spec Delta

## Purpose

Registro de CompaniesCompanies: la aplicación SHALL mantener los registros de `companies_company` como lo hacía el sistema legado — listar, crear, editar y eliminar — aplicando las reglas de negocio extraídas del legado.

## ADDED Requirements

### Requirement: Listar CompaniesCompanies
El sistema SHALL mostrar en `/companies_companies` una lista paginada de CompaniesCompanies con búsqueda y las columnas: `name`, `projectName`, `fullName`, `wikiTitle`, `publicTitleForm`.

#### Scenario: Abrir la lista
- **WHEN** el operador abre `/companies_companies`
- **THEN** ve la tabla con las columnas `name`, `projectName`, `fullName`, `wikiTitle`, `publicTitleForm`, paginada
- **AND** puede filtrar con la búsqueda

### Requirement: Crear CompaniesCompanies
El sistema SHALL permitir crear un registro de CompaniesCompanies en `/companies_companies/new` con los campos, en este orden: `name`, `projectName`, `fullName`, `wikiTitle`, `publicTitleForm`, `eventName`, `slug`, `alias`, `nit`, `tag`, `website`, `email`, `phone`, `street`, `city`, `wikiIcon`, `publicBackground`, `sidebarBackground`, `textColor`, `zoneId`, `extraZones`, `extraPoints`, `extraLines`, `emergenciesAllowed`, `extraEmergencyCategories`, `reportSentText`,…

#### Scenario: Guardar un registro válido
- **WHEN** el operador rellena el formulario y guarda
- **THEN** el registro se graba en `companies_company` y la lista lo muestra

### Requirement: Editar CompaniesCompanies
El sistema SHALL permitir editar un registro existente de CompaniesCompanies en `/companies_companies/[id]/edit`, con el formulario prellenado.

#### Scenario: Modificar un registro
- **WHEN** el operador abre un registro de la lista, cambia un campo y guarda
- **THEN** el registro se actualiza y la lista refleja el cambio

### Requirement: Eliminar CompaniesCompanies
El sistema SHALL permitir eliminar un registro de CompaniesCompanies tras una confirmación explícita.

#### Scenario: Eliminar con confirmación
- **GIVEN** un registro abierto para edición
- **WHEN** el operador pulsa *Eliminar* y confirma
- **THEN** el registro se borra de `companies_company` y la lista deja de mostrarlo
- **AND** cancelar la confirmación no cambia nada

### Requirement: Campos obligatorios de CompaniesCompanies
El sistema SHALL rechazar guardar CompaniesCompanies sin los campos obligatorios: `name`, `fullName`, `slug`, `nit`, `tag`, `companyRegistration`, `formType`.

#### Scenario: Guardar sin un campo obligatorio
- **WHEN** el operador guarda con `name` vacío
- **THEN** el formulario muestra un error inline en el campo y nada se graba
- **AND** la API responde `400` con el mensaje del campo

### Requirement: `zoneId` referencia MapsZonemap
El campo `zoneId` de CompaniesCompanies SHALL elegirse entre los registros de MapsZonemap (lista de `/api/maps_zonemaps`) y guardar el id del registro elegido.

#### Scenario: Elegir un registro relacionado
- **WHEN** el operador abre el campo `zoneId`
- **THEN** ve los registros de MapsZonemap y, al elegir uno, su id se guarda en `zoneId`

