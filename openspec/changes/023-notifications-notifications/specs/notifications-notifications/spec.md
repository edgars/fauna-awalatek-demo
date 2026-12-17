# Spec Delta

## Purpose

Registro de NotificationsNotifications: la aplicación SHALL mantener los registros de `notifications_notification` como lo hacía el sistema legado — listar, crear, editar y eliminar — aplicando las reglas de negocio extraídas del legado.

## ADDED Requirements

### Requirement: Listar NotificationsNotifications
El sistema SHALL mostrar en `/notifications_notifications` una lista paginada de NotificationsNotifications con búsqueda y las columnas: `title`, `recipients`, `sendToAll`.

#### Scenario: Abrir la lista
- **WHEN** el operador abre `/notifications_notifications`
- **THEN** ve la tabla con las columnas `title`, `recipients`, `sendToAll`, paginada
- **AND** puede filtrar con la búsqueda

### Requirement: Crear NotificationsNotifications
El sistema SHALL permitir crear un registro de NotificationsNotifications en `/notifications_notifications/new` con los campos, en este orden: `title`, `recipients`, `sendToAll`.

#### Scenario: Guardar un registro válido
- **WHEN** el operador rellena el formulario y guarda
- **THEN** el registro se graba en `notifications_notification` y la lista lo muestra

### Requirement: Editar NotificationsNotifications
El sistema SHALL permitir editar un registro existente de NotificationsNotifications en `/notifications_notifications/[id]/edit`, con el formulario prellenado.

#### Scenario: Modificar un registro
- **WHEN** el operador abre un registro de la lista, cambia un campo y guarda
- **THEN** el registro se actualiza y la lista refleja el cambio

### Requirement: Eliminar NotificationsNotifications
El sistema SHALL permitir eliminar un registro de NotificationsNotifications tras una confirmación explícita.

#### Scenario: Eliminar con confirmación
- **GIVEN** un registro abierto para edición
- **WHEN** el operador pulsa *Eliminar* y confirma
- **THEN** el registro se borra de `notifications_notification` y la lista deja de mostrarlo
- **AND** cancelar la confirmación no cambia nada

### Requirement: Send push if required (after save of Notificación)
El sistema SHALL aplicar las reglas `RK-5d093963c272`, `RK-0a18492a61a5`: Send push if required (after save of Notificación) (origen: `models.py:98`)

#### Scenario: Regla aplicada
- **WHEN** se ejecuta la operación que el legado controla con esta regla
- **THEN** Send push if required (after save of Notificación)
- **AND** **NEEDS REVIEW** — regla ambigua en el fuente; ver `design.md` § Open Questions

### Requirement: Campos obligatorios de NotificationsNotifications
El sistema SHALL rechazar guardar NotificationsNotifications sin los campos obligatorios: `title`.

#### Scenario: Guardar sin un campo obligatorio
- **WHEN** el operador guarda con `title` vacío
- **THEN** el formulario muestra un error inline en el campo y nada se graba
- **AND** la API responde `400` con el mensaje del campo

