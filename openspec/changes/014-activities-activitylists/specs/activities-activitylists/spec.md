# Spec Delta

## Purpose

Registro de ActivitiesActivitylists: la aplicación SHALL mantener los registros de `activities_activitylist` como lo hacía el sistema legado — listar, crear, editar y eliminar — aplicando las reglas de negocio extraídas del legado.

## ADDED Requirements

### Requirement: Listar ActivitiesActivitylists
El sistema SHALL mostrar en `/activities_activitylists` una lista paginada de ActivitiesActivitylists con búsqueda y las columnas: `name`, `assignedTo`, `companyId`, `projectId`, `clientId`.

#### Scenario: Abrir la lista
- **WHEN** el operador abre `/activities_activitylists`
- **THEN** ve la tabla con las columnas `name`, `assignedTo`, `companyId`, `projectId`, `clientId`, paginada
- **AND** puede filtrar con la búsqueda

### Requirement: Crear ActivitiesActivitylists
El sistema SHALL permitir crear un registro de ActivitiesActivitylists en `/activities_activitylists/new` con los campos, en este orden: `name`, `assignedTo`, `companyId`, `projectId`, `clientId`, `userCreatedId`.

#### Scenario: Guardar un registro válido
- **WHEN** el operador rellena el formulario y guarda
- **THEN** el registro se graba en `activities_activitylist` y la lista lo muestra

### Requirement: Editar ActivitiesActivitylists
El sistema SHALL permitir editar un registro existente de ActivitiesActivitylists en `/activities_activitylists/[id]/edit`, con el formulario prellenado.

#### Scenario: Modificar un registro
- **WHEN** el operador abre un registro de la lista, cambia un campo y guarda
- **THEN** el registro se actualiza y la lista refleja el cambio

### Requirement: Eliminar ActivitiesActivitylists
El sistema SHALL permitir eliminar un registro de ActivitiesActivitylists tras una confirmación explícita.

#### Scenario: Eliminar con confirmación
- **GIVEN** un registro abierto para edición
- **WHEN** el operador pulsa *Eliminar* y confirma
- **THEN** el registro se borra de `activities_activitylist` y la lista deja de mostrarlo
- **AND** cancelar la confirmación no cambia nada

### Requirement: Campos obligatorios de ActivitiesActivitylists
El sistema SHALL rechazar guardar ActivitiesActivitylists sin los campos obligatorios: `name`, `assignedTo`, `companyId`, `userCreatedId`.

#### Scenario: Guardar sin un campo obligatorio
- **WHEN** el operador guarda con `name` vacío
- **THEN** el formulario muestra un error inline en el campo y nada se graba
- **AND** la API responde `400` con el mensaje del campo

### Requirement: `companyId` referencia CompaniesCompany
El campo `companyId` de ActivitiesActivitylists SHALL elegirse entre los registros de CompaniesCompany (lista de `/api/companies_companies`) y guardar el id del registro elegido.

#### Scenario: Elegir un registro relacionado
- **WHEN** el operador abre el campo `companyId`
- **THEN** ve los registros de CompaniesCompany y, al elegir uno, su id se guarda en `companyId`

### Requirement: `projectId` referencia ActivitiesProject
El campo `projectId` de ActivitiesActivitylists SHALL elegirse entre los registros de ActivitiesProject (lista de `/api/activities_projects`) y guardar el id del registro elegido.

#### Scenario: Elegir un registro relacionado
- **WHEN** el operador abre el campo `projectId`
- **THEN** ve los registros de ActivitiesProject y, al elegir uno, su id se guarda en `projectId`

### Requirement: `clientId` referencia ActivitiesClient
El campo `clientId` de ActivitiesActivitylists SHALL elegirse entre los registros de ActivitiesClient (lista de `/api/activities_clients`) y guardar el id del registro elegido.

#### Scenario: Elegir un registro relacionado
- **WHEN** el operador abre el campo `clientId`
- **THEN** ve los registros de ActivitiesClient y, al elegir uno, su id se guarda en `clientId`

### Requirement: `userCreatedId` referencia UsersUser
El campo `userCreatedId` de ActivitiesActivitylists SHALL elegirse entre los registros de UsersUser (lista de `/api/users_users`) y guardar el id del registro elegido.

#### Scenario: Elegir un registro relacionado
- **WHEN** el operador abre el campo `userCreatedId`
- **THEN** ve los registros de UsersUser y, al elegir uno, su id se guarda en `userCreatedId`

