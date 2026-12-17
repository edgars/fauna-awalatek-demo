# Spec Delta

## Purpose

Registro de Notifications2Devices: la aplicación SHALL mantener los registros de `notifications2_device` como lo hacía el sistema legado — listar, crear, editar y eliminar — aplicando las reglas de negocio extraídas del legado.

## ADDED Requirements

### Requirement: Listar Notifications2Devices
El sistema SHALL mostrar en `/notifications2_devices` una lista paginada de Notifications2Devices con búsqueda y las columnas: `userCreatedId`, `deviceToken`, `deviceType`.

#### Scenario: Abrir la lista
- **WHEN** el operador abre `/notifications2_devices`
- **THEN** ve la tabla con las columnas `userCreatedId`, `deviceToken`, `deviceType`, paginada
- **AND** puede filtrar con la búsqueda

### Requirement: Crear Notifications2Devices
El sistema SHALL permitir crear un registro de Notifications2Devices en `/notifications2_devices/new` con los campos, en este orden: `userCreatedId`, `deviceToken`, `deviceType`.

#### Scenario: Guardar un registro válido
- **WHEN** el operador rellena el formulario y guarda
- **THEN** el registro se graba en `notifications2_device` y la lista lo muestra

### Requirement: Editar Notifications2Devices
El sistema SHALL permitir editar un registro existente de Notifications2Devices en `/notifications2_devices/[id]/edit`, con el formulario prellenado.

#### Scenario: Modificar un registro
- **WHEN** el operador abre un registro de la lista, cambia un campo y guarda
- **THEN** el registro se actualiza y la lista refleja el cambio

### Requirement: Eliminar Notifications2Devices
El sistema SHALL permitir eliminar un registro de Notifications2Devices tras una confirmación explícita.

#### Scenario: Eliminar con confirmación
- **GIVEN** un registro abierto para edición
- **WHEN** el operador pulsa *Eliminar* y confirma
- **THEN** el registro se borra de `notifications2_device` y la lista deja de mostrarlo
- **AND** cancelar la confirmación no cambia nada

### Requirement: Device token must be unique
El sistema SHALL aplicar la regla `RK-303a992b05a7`: Device token must be unique (origen: `models.py:28`)

#### Scenario: Regla aplicada
- **GIVEN** los campos `device_token`
- **WHEN** se ejecuta la operación que el legado controla con esta regla
- **THEN** el formulario muestra "Device token must be unique" en el campo, la API responde `400` y nada se guarda

### Requirement: Campos obligatorios de Notifications2Devices
El sistema SHALL rechazar guardar Notifications2Devices sin los campos obligatorios: `userCreatedId`, `deviceToken`, `deviceType`.

#### Scenario: Guardar sin un campo obligatorio
- **WHEN** el operador guarda con `userCreatedId` vacío
- **THEN** el formulario muestra un error inline en el campo y nada se graba
- **AND** la API responde `400` con el mensaje del campo

### Requirement: `userCreatedId` referencia UsersUser
El campo `userCreatedId` de Notifications2Devices SHALL elegirse entre los registros de UsersUser (lista de `/api/users_users`) y guardar el id del registro elegido.

#### Scenario: Elegir un registro relacionado
- **WHEN** el operador abre el campo `userCreatedId`
- **THEN** ve los registros de UsersUser y, al elegir uno, su id se guarda en `userCreatedId`

