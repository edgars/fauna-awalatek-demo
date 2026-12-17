# Spec Delta

## Purpose

Registro de ActivitiesProjects: la aplicación SHALL mantener los registros de `activities_project` como lo hacía el sistema legado — listar, crear, editar y eliminar — aplicando las reglas de negocio extraídas del legado.

## ADDED Requirements

### Requirement: Listar ActivitiesProjects
El sistema SHALL mostrar en `/activities_projects` una lista paginada de ActivitiesProjects con búsqueda y las columnas: `name`, `clientId`, `companyId`.

#### Scenario: Abrir la lista
- **WHEN** el operador abre `/activities_projects`
- **THEN** ve la tabla con las columnas `name`, `clientId`, `companyId`, paginada
- **AND** puede filtrar con la búsqueda

### Requirement: Crear ActivitiesProjects
El sistema SHALL permitir crear un registro de ActivitiesProjects en `/activities_projects/new` con los campos, en este orden: `name`, `clientId`, `companyId`.

#### Scenario: Guardar un registro válido
- **WHEN** el operador rellena el formulario y guarda
- **THEN** el registro se graba en `activities_project` y la lista lo muestra

### Requirement: Editar ActivitiesProjects
El sistema SHALL permitir editar un registro existente de ActivitiesProjects en `/activities_projects/[id]/edit`, con el formulario prellenado.

#### Scenario: Modificar un registro
- **WHEN** el operador abre un registro de la lista, cambia un campo y guarda
- **THEN** el registro se actualiza y la lista refleja el cambio

### Requirement: Eliminar ActivitiesProjects
El sistema SHALL permitir eliminar un registro de ActivitiesProjects tras una confirmación explícita.

#### Scenario: Eliminar con confirmación
- **GIVEN** un registro abierto para edición
- **WHEN** el operador pulsa *Eliminar* y confirma
- **THEN** el registro se borra de `activities_project` y la lista deja de mostrarlo
- **AND** cancelar la confirmación no cambia nada

### Requirement: Store old values (before save of Proyecto)
El sistema SHALL aplicar la regla `RK-591b7248704b`: Store old values (before save of Proyecto) (origen: `models.py:310`)

#### Scenario: Regla aplicada
- **WHEN** se ejecuta la operación que el legado controla con esta regla
- **THEN** Store old values (before save of Proyecto)
- **AND** **NEEDS REVIEW** — regla ambigua en el fuente; ver `design.md` § Open Questions

### Requirement: Log changes (after save of Proyecto)
El sistema SHALL aplicar la regla `RK-a5e36e1c2e7a`: Log changes (after save of Proyecto) (origen: `models.py:329`)

#### Scenario: Regla aplicada
- **WHEN** se ejecuta la operación que el legado controla con esta regla
- **THEN** Log changes (after save of Proyecto)
- **AND** **NEEDS REVIEW** — regla ambigua en el fuente; ver `design.md` § Open Questions

### Requirement: Campos obligatorios de ActivitiesProjects
El sistema SHALL rechazar guardar ActivitiesProjects sin los campos obligatorios: `name`.

#### Scenario: Guardar sin un campo obligatorio
- **WHEN** el operador guarda con `name` vacío
- **THEN** el formulario muestra un error inline en el campo y nada se graba
- **AND** la API responde `400` con el mensaje del campo

### Requirement: `clientId` referencia ActivitiesClient
El campo `clientId` de ActivitiesProjects SHALL elegirse entre los registros de ActivitiesClient (lista de `/api/activities_clients`) y guardar el id del registro elegido.

#### Scenario: Elegir un registro relacionado
- **WHEN** el operador abre el campo `clientId`
- **THEN** ve los registros de ActivitiesClient y, al elegir uno, su id se guarda en `clientId`

### Requirement: `companyId` referencia CompaniesCompany
El campo `companyId` de ActivitiesProjects SHALL elegirse entre los registros de CompaniesCompany (lista de `/api/companies_companies`) y guardar el id del registro elegido.

#### Scenario: Elegir un registro relacionado
- **WHEN** el operador abre el campo `companyId`
- **THEN** ve los registros de CompaniesCompany y, al elegir uno, su id se guarda en `companyId`

