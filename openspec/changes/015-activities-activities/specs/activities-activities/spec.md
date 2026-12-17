# Spec Delta

## Purpose

Registro de ActivitiesActivities: la aplicación SHALL mantener los registros de `activities_activity` como lo hacía el sistema legado — listar, crear, editar y eliminar — aplicando las reglas de negocio extraídas del legado.

## ADDED Requirements

### Requirement: Listar ActivitiesActivities
El sistema SHALL mostrar en `/activities_activities` una lista paginada de ActivitiesActivities con búsqueda y las columnas: `name`, `activityListId`, `wikiUrl`, `assignedTo`, `userCreatedId`.

#### Scenario: Abrir la lista
- **WHEN** el operador abre `/activities_activities`
- **THEN** ve la tabla con las columnas `name`, `activityListId`, `wikiUrl`, `assignedTo`, `userCreatedId`, paginada
- **AND** puede filtrar con la búsqueda

### Requirement: Crear ActivitiesActivities
El sistema SHALL permitir crear un registro de ActivitiesActivities en `/activities_activities/new` con los campos, en este orden: `name`, `description`, `activityListId`, `wikiUrl`, `assignedTo`, `userCreatedId`, `startDate`, `endDate`, `progress`, `priority`.

#### Scenario: Guardar un registro válido
- **WHEN** el operador rellena el formulario y guarda
- **THEN** el registro se graba en `activities_activity` y la lista lo muestra

### Requirement: Editar ActivitiesActivities
El sistema SHALL permitir editar un registro existente de ActivitiesActivities en `/activities_activities/[id]/edit`, con el formulario prellenado.

#### Scenario: Modificar un registro
- **WHEN** el operador abre un registro de la lista, cambia un campo y guarda
- **THEN** el registro se actualiza y la lista refleja el cambio

### Requirement: Eliminar ActivitiesActivities
El sistema SHALL permitir eliminar un registro de ActivitiesActivities tras una confirmación explícita.

#### Scenario: Eliminar con confirmación
- **GIVEN** un registro abierto para edición
- **WHEN** el operador pulsa *Eliminar* y confirma
- **THEN** el registro se borra de `activities_activity` y la lista deja de mostrarlo
- **AND** cancelar la confirmación no cambia nada

### Requirement: Progreso must be at least 0
El sistema SHALL aplicar la regla `RK-551fdec90f82`: Progreso must be at least 0 (origen: `models.py:167`)

#### Scenario: Regla aplicada
- **WHEN** el operador guarda mientras `progress` como mínimo `0`
- **THEN** el formulario muestra "Progreso must be at least 0" en el campo, la API responde `400` y nada se guarda

### Requirement: Progreso must be at most 100
El sistema SHALL aplicar la regla `RK-cae6bf3fb31f`: Progreso must be at most 100 (origen: `models.py:167`)

#### Scenario: Regla aplicada
- **WHEN** el operador guarda mientras `progress` como máximo `100`
- **THEN** el formulario muestra "Progreso must be at most 100" en el campo, la API responde `400` y nada se guarda

### Requirement: Store old values (before save of Actividad)
El sistema SHALL aplicar la regla `RK-4d70b8cb460c`: Store old values (before save of Actividad) (origen: `models.py:310`)

#### Scenario: Regla aplicada
- **WHEN** se ejecuta la operación que el legado controla con esta regla
- **THEN** Store old values (before save of Actividad)

### Requirement: Log changes (after save of Actividad)
El sistema SHALL aplicar las reglas `RK-e14f5aed1ef2`, `RK-37fe601cb78e`: Log changes (after save of Actividad) (origen: `models.py:329`)

#### Scenario: Regla aplicada
- **WHEN** se ejecuta la operación que el legado controla con esta regla
- **THEN** Log changes (after save of Actividad)
- **AND** **NEEDS REVIEW** — regla ambigua en el fuente; ver `design.md` § Open Questions

### Requirement: Campos obligatorios de ActivitiesActivities
El sistema SHALL rechazar guardar ActivitiesActivities sin los campos obligatorios: `name`, `activityListId`, `userCreatedId`, `progress`, `priority`.

#### Scenario: Guardar sin un campo obligatorio
- **WHEN** el operador guarda con `name` vacío
- **THEN** el formulario muestra un error inline en el campo y nada se graba
- **AND** la API responde `400` con el mensaje del campo

### Requirement: `activityListId` referencia ActivitiesActivitylist
El campo `activityListId` de ActivitiesActivities SHALL elegirse entre los registros de ActivitiesActivitylist (lista de `/api/activities_activitylists`) y guardar el id del registro elegido.

#### Scenario: Elegir un registro relacionado
- **WHEN** el operador abre el campo `activityListId`
- **THEN** ve los registros de ActivitiesActivitylist y, al elegir uno, su id se guarda en `activityListId`

### Requirement: `userCreatedId` referencia UsersUser
El campo `userCreatedId` de ActivitiesActivities SHALL elegirse entre los registros de UsersUser (lista de `/api/users_users`) y guardar el id del registro elegido.

#### Scenario: Elegir un registro relacionado
- **WHEN** el operador abre el campo `userCreatedId`
- **THEN** ve los registros de UsersUser y, al elegir uno, su id se guarda en `userCreatedId`

