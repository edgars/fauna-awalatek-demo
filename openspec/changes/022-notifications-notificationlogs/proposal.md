# Gestión de NotificationsNotificationlogs

## Why

El sistema legado mantiene NotificationsNotificationlogs en la pantalla "Notifications Notificationlogs" sobre la tabla `notifications_notificationlog` (8 campo(s)). La
aplicación moderna debe preservar ese registro — listar, crear, editar y eliminar — con las
reglas de negocio que el legado aplica, citadas por la clave `RK-…`.

## What Changes

- Rutas `/notifications_notificationlogs`, `/notifications_notificationlogs/new`, `/notifications_notificationlogs/[id]/edit` y API `/api/notifications_notificationlogs`.
- 0 requirement(s) de negocio del legado.
- 0 lookup(s) hacia otras entidades.

## Capabilities

### New Capabilities

- `notifications-notificationlogs`: registro de NotificationsNotificationlogs: lista, formularios, eliminación y reglas de negocio

### Modified Capabilities

_none_

## Impact

- Tabla `notifications_notificationlog` (migración propia).
- API `/api/notifications_notificationlogs` y páginas de lista/formulario.
- Depende de la change de fundación.
