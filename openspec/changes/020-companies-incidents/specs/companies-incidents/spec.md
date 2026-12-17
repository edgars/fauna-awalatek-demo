# Spec Delta

## Purpose

Registro de CompaniesIncidents: la aplicación SHALL mantener los registros de `companies_incident` como lo hacía el sistema legado — listar, crear, editar y eliminar — aplicando las reglas de negocio extraídas del legado.

## ADDED Requirements

### Requirement: Listar CompaniesIncidents
El sistema SHALL mostrar en `/companies_incidents` una lista paginada de CompaniesIncidents con búsqueda y las columnas: `title`, `companyId`, `emergencyTypes`, `mainEmergencyId`, `order`.

#### Scenario: Abrir la lista
- **WHEN** el operador abre `/companies_incidents`
- **THEN** ve la tabla con las columnas `title`, `companyId`, `emergencyTypes`, `mainEmergencyId`, `order`, paginada
- **AND** puede filtrar con la búsqueda

### Requirement: Crear CompaniesIncidents
El sistema SHALL permitir crear un registro de CompaniesIncidents en `/companies_incidents/new` con los campos, en este orden: `title`, `description`, `companyId`, `emergencyTypes`, `mainEmergencyId`, `order`.

#### Scenario: Guardar un registro válido
- **WHEN** el operador rellena el formulario y guarda
- **THEN** el registro se graba en `companies_incident` y la lista lo muestra

### Requirement: Editar CompaniesIncidents
El sistema SHALL permitir editar un registro existente de CompaniesIncidents en `/companies_incidents/[id]/edit`, con el formulario prellenado.

#### Scenario: Modificar un registro
- **WHEN** el operador abre un registro de la lista, cambia un campo y guarda
- **THEN** el registro se actualiza y la lista refleja el cambio

### Requirement: Eliminar CompaniesIncidents
El sistema SHALL permitir eliminar un registro de CompaniesIncidents tras una confirmación explícita.

#### Scenario: Eliminar con confirmación
- **GIVEN** un registro abierto para edición
- **WHEN** el operador pulsa *Eliminar* y confirma
- **THEN** el registro se borra de `companies_incident` y la lista deja de mostrarlo
- **AND** cancelar la confirmación no cambia nada

### Requirement: Campos obligatorios de CompaniesIncidents
El sistema SHALL rechazar guardar CompaniesIncidents sin los campos obligatorios: `title`, `companyId`, `order`.

#### Scenario: Guardar sin un campo obligatorio
- **WHEN** el operador guarda con `title` vacío
- **THEN** el formulario muestra un error inline en el campo y nada se graba
- **AND** la API responde `400` con el mensaje del campo

### Requirement: `companyId` referencia CompaniesCompany
El campo `companyId` de CompaniesIncidents SHALL elegirse entre los registros de CompaniesCompany (lista de `/api/companies_companies`) y guardar el id del registro elegido.

#### Scenario: Elegir un registro relacionado
- **WHEN** el operador abre el campo `companyId`
- **THEN** ve los registros de CompaniesCompany y, al elegir uno, su id se guarda en `companyId`

### Requirement: `mainEmergencyId` referencia MainEmergencytypes
El campo `mainEmergencyId` de CompaniesIncidents SHALL elegirse entre los registros de MainEmergencytypes (lista de `/api/main_emergencytypes`) y guardar el id del registro elegido.

#### Scenario: Elegir un registro relacionado
- **WHEN** el operador abre el campo `mainEmergencyId`
- **THEN** ve los registros de MainEmergencytypes y, al elegir uno, su id se guarda en `mainEmergencyId`

