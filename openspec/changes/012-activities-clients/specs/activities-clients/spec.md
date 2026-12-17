# Spec Delta

## Purpose

Registro de ActivitiesClients: la aplicación SHALL mantener los registros de `activities_client` como lo hacía el sistema legado — listar, crear, editar y eliminar — aplicando las reglas de negocio extraídas del legado.

## ADDED Requirements

### Requirement: Listar ActivitiesClients
El sistema SHALL mostrar en `/activities_clients` una lista paginada de ActivitiesClients con búsqueda y las columnas: `name`, `companyId`.

#### Scenario: Abrir la lista
- **WHEN** el operador abre `/activities_clients`
- **THEN** ve la tabla con las columnas `name`, `companyId`, paginada
- **AND** puede filtrar con la búsqueda

### Requirement: Crear ActivitiesClients
El sistema SHALL permitir crear un registro de ActivitiesClients en `/activities_clients/new` con los campos, en este orden: `name`, `companyId`.

#### Scenario: Guardar un registro válido
- **WHEN** el operador rellena el formulario y guarda
- **THEN** el registro se graba en `activities_client` y la lista lo muestra

### Requirement: Editar ActivitiesClients
El sistema SHALL permitir editar un registro existente de ActivitiesClients en `/activities_clients/[id]/edit`, con el formulario prellenado.

#### Scenario: Modificar un registro
- **WHEN** el operador abre un registro de la lista, cambia un campo y guarda
- **THEN** el registro se actualiza y la lista refleja el cambio

### Requirement: Eliminar ActivitiesClients
El sistema SHALL permitir eliminar un registro de ActivitiesClients tras una confirmación explícita.

#### Scenario: Eliminar con confirmación
- **GIVEN** un registro abierto para edición
- **WHEN** el operador pulsa *Eliminar* y confirma
- **THEN** el registro se borra de `activities_client` y la lista deja de mostrarlo
- **AND** cancelar la confirmación no cambia nada

### Requirement: Store old values (before save of Cliente)
El sistema SHALL aplicar la regla `RK-6fac5b471ed1`: Store old values (before save of Cliente) (origen: `models.py:310`)

#### Scenario: Regla aplicada
- **WHEN** se ejecuta la operación que el legado controla con esta regla
- **THEN** Store old values (before save of Cliente)
- **AND** **NEEDS REVIEW** — regla ambigua en el fuente; ver `design.md` § Open Questions

### Requirement: Log changes (after save of Cliente)
El sistema SHALL aplicar la regla `RK-0fe834dfd0eb`: Log changes (after save of Cliente) (origen: `models.py:329`)

#### Scenario: Regla aplicada
- **WHEN** se ejecuta la operación que el legado controla con esta regla
- **THEN** Log changes (after save of Cliente)
- **AND** **NEEDS REVIEW** — regla ambigua en el fuente; ver `design.md` § Open Questions

### Requirement: Campos obligatorios de ActivitiesClients
El sistema SHALL rechazar guardar ActivitiesClients sin los campos obligatorios: `name`, `companyId`.

#### Scenario: Guardar sin un campo obligatorio
- **WHEN** el operador guarda con `name` vacío
- **THEN** el formulario muestra un error inline en el campo y nada se graba
- **AND** la API responde `400` con el mensaje del campo

### Requirement: `companyId` referencia CompaniesCompany
El campo `companyId` de ActivitiesClients SHALL elegirse entre los registros de CompaniesCompany (lista de `/api/companies_companies`) y guardar el id del registro elegido.

#### Scenario: Elegir un registro relacionado
- **WHEN** el operador abre el campo `companyId`
- **THEN** ve los registros de CompaniesCompany y, al elegir uno, su id se guarda en `companyId`

