# Spec Delta

## Purpose

Registro de ActivitiesChangelogs: la aplicación SHALL mantener los registros de `activities_changelog` como lo hacía el sistema legado — listar, crear, editar y eliminar — aplicando las reglas de negocio extraídas del legado.

## ADDED Requirements

### Requirement: Listar ActivitiesChangelogs
El sistema SHALL mostrar en `/activities_changelogs` una lista paginada de ActivitiesChangelogs con búsqueda y las columnas: `fieldName`, `userId`, `objectId`, `oldValue`, `newValue`.

#### Scenario: Abrir la lista
- **WHEN** el operador abre `/activities_changelogs`
- **THEN** ve la tabla con las columnas `fieldName`, `userId`, `objectId`, `oldValue`, `newValue`, paginada
- **AND** puede filtrar con la búsqueda

### Requirement: Crear ActivitiesChangelogs
El sistema SHALL permitir crear un registro de ActivitiesChangelogs en `/activities_changelogs/new` con los campos, en este orden: `fieldName`, `userId`, `objectId`, `oldValue`, `newValue`, `modelType`.

#### Scenario: Guardar un registro válido
- **WHEN** el operador rellena el formulario y guarda
- **THEN** el registro se graba en `activities_changelog` y la lista lo muestra

### Requirement: Editar ActivitiesChangelogs
El sistema SHALL permitir editar un registro existente de ActivitiesChangelogs en `/activities_changelogs/[id]/edit`, con el formulario prellenado.

#### Scenario: Modificar un registro
- **WHEN** el operador abre un registro de la lista, cambia un campo y guarda
- **THEN** el registro se actualiza y la lista refleja el cambio

### Requirement: Eliminar ActivitiesChangelogs
El sistema SHALL permitir eliminar un registro de ActivitiesChangelogs tras una confirmación explícita.

#### Scenario: Eliminar con confirmación
- **GIVEN** un registro abierto para edición
- **WHEN** el operador pulsa *Eliminar* y confirma
- **THEN** el registro se borra de `activities_changelog` y la lista deja de mostrarlo
- **AND** cancelar la confirmación no cambia nada

### Requirement: Campos obligatorios de ActivitiesChangelogs
El sistema SHALL rechazar guardar ActivitiesChangelogs sin los campos obligatorios: `fieldName`, `userId`, `objectId`, `modelType`.

#### Scenario: Guardar sin un campo obligatorio
- **WHEN** el operador guarda con `fieldName` vacío
- **THEN** el formulario muestra un error inline en el campo y nada se graba
- **AND** la API responde `400` con el mensaje del campo

### Requirement: `userId` referencia UsersUser
El campo `userId` de ActivitiesChangelogs SHALL elegirse entre los registros de UsersUser (lista de `/api/users_users`) y guardar el id del registro elegido.

#### Scenario: Elegir un registro relacionado
- **WHEN** el operador abre el campo `userId`
- **THEN** ve los registros de UsersUser y, al elegir uno, su id se guarda en `userId`

### Requirement: Columnas obligatorias de ActivitiesChangelogs fuera del formulario
Al guardar ActivitiesChangelogs, el servidor SHALL rellenar las columnas obligatorias que el formulario no lleva — `timestamp` — desde la ruta, la sesión o una derivación; nunca se piden al cliente.

#### Scenario: Origen de `timestamp`
- **WHEN** el operador guarda el registro
- **THEN** `timestamp` se guarda como la fecha y hora del servidor al escribir

