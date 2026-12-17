# Gestión de NotificationsNotifications

## Why

El sistema legado mantiene NotificationsNotifications en la pantalla "Notifications Notifications" sobre la tabla `notifications_notification` (3 campo(s)). La
aplicación moderna debe preservar ese registro — listar, crear, editar y eliminar — con las
reglas de negocio que el legado aplica, citadas por la clave `RK-…`.

## What Changes

- Rutas `/notifications_notifications`, `/notifications_notifications/new`, `/notifications_notifications/[id]/edit` y API `/api/notifications_notifications`.
- 1 requirement(s) de negocio del legado, 1 marcado(s) **NEEDS REVIEW**.
- 0 lookup(s) hacia otras entidades.

## Capabilities

### New Capabilities

- `notifications-notifications`: registro de NotificationsNotifications: lista, formularios, eliminación y reglas de negocio

### Modified Capabilities

_none_

## Impact

- Tabla `notifications_notification` (migración propia).
- API `/api/notifications_notifications` y páginas de lista/formulario.
- Depende de la change de fundación.
