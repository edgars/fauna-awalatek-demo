# Notificaciones push (notifications2)

## Why

En el legado, el envío activo de notificaciones push es el de la app `notifications2`: el Django admin
tiene una pantalla para redactar y enviar notificaciones (`notifications2/admin.py:9-54`), el envío va
por Firebase Cloud Messaging con `pyfcm` (`notifications2/views.py`, `notifications2/models.py:33-121`)
y cada envío queda en un log de solo lectura (`NotificationLog2`). La app móvil lee sus notificaciones
por `GET /api/notifications2/items/` (`notifications2/api.py:66-91`). Además, al asignar un usuario a
una empresa el legado crea una notificación de notifications2 (`users/signals.py:9-36`). El paquete no
tenía change para nada de esto: trataba `notifications2_notification`, `notifications2_notificationlog`
y la M2M de destinatarios como "tablas de referencia" de solo lectura en la 001 (relatorio g3, achado
"Fundacao (tabelas de referencia do grupo)" y lacuna "notifications2"). D-12 y D-13 deciden el alcance.

## What Changes

- Tablas `notifications2_notification`, `notifications2_notification_recipients` (M2M con `users_user`) y `notifications2_notificationlog`, retiradas de los "datos de referencia" de la 001.
- Pantalla de envío de notificaciones en el grupo "Administración" (solo `is_staff`/`is_superuser`, D-06): lista, alta con validación de destinatarios, edición con `send_to_all` y destinatarios en solo lectura.
- Servicio de envío push FCM separado android / ios a los `Device` de los destinatarios (027), con log por envío; clave Firebase solo por variable de entorno (D-12).
- "¿Enviar a todos?" envía a los dispositivos de todos los usuarios, con `// TODO(review)` (D-13).
- Log de notificaciones (`NotificationLog2`) de solo lectura, con los rótulos android/ios correctos y `// TODO(review)`.
- API móvil `GET /api/notifications2/items/` y `GET /api/notifications2/items/{id}` con JWT (D-10).
- Notificación al asociar un usuario a una empresa (`RK-523ee63a032a`), enganchada al guardado de las empresas del usuario de la 028.
- Reglas: `RK-0a18492a61a5`, `RK-0d3dbce2d83f`, `RK-523ee63a032a`.

## Capabilities

### New Capabilities

- `notifications2-notifications`: redacción y envío de notificaciones push FCM, log de envíos de solo lectura, API móvil de lectura y notificación de asignación de empresa.

### Modified Capabilities

_none_

## Impact

- Depende de: 027-notifications2-devices (tabla `notifications2_device`, tipo android/ios), 028-users-users (M2M `users_user_companies` y su guardado, donde se engancha `RK-523ee63a032a`), 035-auth-and-access (tabla `users_user`, sesión web, guarda de rutas de administración y JWT de la API móvil).
- 033-emergencies-emergencies y 032-emergencies-images (notificaciones de emergencia `RK-fd54dfa4286d`/`RK-9436ff29d1cb`/`RK-339f49ce3eaf`) usan el servicio de esta change; esas reglas quedan en sus changes.
- Nueva variable de entorno `API_FIREBASE_KEY` en `.env.example` (sin valor).
- Fuera de escopo: notifications v1 (D-11: solo tablas y API de lectura en 022/023, sin envío); dispositivos v1 GCM/APNS y los endpoints de prueba `/register_device/` y `/send_push_notification/` (D-10); permisos finos de Django (D-27); migración de datos del legado.
- Fuera de los requisitos, a confirmar en el legado: si el admin permitía eliminar notificaciones o logs (ver design.md Open Questions).
