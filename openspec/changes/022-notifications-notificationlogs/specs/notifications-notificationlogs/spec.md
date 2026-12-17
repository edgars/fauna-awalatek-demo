# Spec Delta

## Purpose

Registro de NotificationsNotificationlogs: la aplicación SHALL mantener los registros de `notifications_notificationlog` como lo hacía el sistema legado — listar, crear, editar y eliminar — aplicando las reglas de negocio extraídas del legado.

## ADDED Requirements

### Requirement: Listar NotificationsNotificationlogs
El sistema SHALL mostrar en `/notifications_notificationlogs` una lista paginada de NotificationsNotificationlogs con búsqueda y las columnas: `service`, `parameters`, `error`, `success`, `isTest`.

#### Scenario: Abrir la lista
- **WHEN** el operador abre `/notifications_notificationlogs`
- **THEN** ve la tabla con las columnas `service`, `parameters`, `error`, `success`, `isTest`, paginada
- **AND** puede filtrar con la búsqueda

### Requirement: Crear NotificationsNotificationlogs
El sistema SHALL permitir crear un registro de NotificationsNotificationlogs en `/notifications_notificationlogs/new` con los campos, en este orden: `service`, `parameters`, `error`, `success`, `isTest`, `message`, `notificationId`, `timestamp`.

#### Scenario: Guardar un registro válido
- **WHEN** el operador rellena el formulario y guarda
- **THEN** el registro se graba en `notifications_notificationlog` y la lista lo muestra

### Requirement: Editar NotificationsNotificationlogs
El sistema SHALL permitir editar un registro existente de NotificationsNotificationlogs en `/notifications_notificationlogs/[id]/edit`, con el formulario prellenado.

#### Scenario: Modificar un registro
- **WHEN** el operador abre un registro de la lista, cambia un campo y guarda
- **THEN** el registro se actualiza y la lista refleja el cambio

### Requirement: Eliminar NotificationsNotificationlogs
El sistema SHALL permitir eliminar un registro de NotificationsNotificationlogs tras una confirmación explícita.

#### Scenario: Eliminar con confirmación
- **GIVEN** un registro abierto para edición
- **WHEN** el operador pulsa *Eliminar* y confirma
- **THEN** el registro se borra de `notifications_notificationlog` y la lista deja de mostrarlo
- **AND** cancelar la confirmación no cambia nada

### Requirement: Campos obligatorios de NotificationsNotificationlogs
El sistema SHALL rechazar guardar NotificationsNotificationlogs sin los campos obligatorios: `service`.

#### Scenario: Guardar sin un campo obligatorio
- **WHEN** el operador guarda con `service` vacío
- **THEN** el formulario muestra un error inline en el campo y nada se graba
- **AND** la API responde `400` con el mensaje del campo

