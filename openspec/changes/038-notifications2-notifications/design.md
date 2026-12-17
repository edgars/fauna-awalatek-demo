# Design

## Context

Evidencia: relatorio g3 (lacuna "notifications2", achados 027 y 028), legado `notifications2/models.py:24-30,33-121`,
`notifications2/admin.py:9-54`, `notifications2/api.py:66-91`, `notifications2/views.py`,
`notifications2/serializer.py`, `users/signals.py:9-36`, `users/apps.py`.

### Formulario de notificación (`Notification` de notifications2)

Dos grupos, como los fieldsets del admin: **"Datos obligatorios"** y **"Destinatarios"**.

| Campo | Etiqueta | Componente | Máscara | Comportamiento | Obligatorio | Columna de lista |
|---|---|---|---|---|---|---|
| title | a confirmar (ver Open Questions) | input | — | maxLength 100 | sí | sí |
| body | a confirmar (ver Open Questions) | textarea | — | maxLength 200 | sí | sí |
| data | a confirmar (ver Open Questions) | textarea (JSON) | — | JSON válido | a confirmar | no |
| sendToAll | ¿Enviar a todos? | switch | — | default false; solo lectura tras crear | no | sí |
| recipients | a confirmar (ver Open Questions) | multiselect de usuarios (`users_user`) | — | solo lectura tras crear | condicional (ver reglas) | no |

### Log (`NotificationLog2`)

| Campo | Etiqueta | Componente | Comportamiento | Columna de lista |
|---|---|---|---|---|
| timestamp | a confirmar | — | gravado por el sistema | sí |
| message | a confirmar | — | `"android: {title}"` / `"ios: {title}"` | sí |
| data | a confirmar | — | respuesta FCM | sí |
| notificationId | — | — | id de la notificación enviada | no |

### Comportamiento del legado (g3)

- Validación solo en la creación: sin destinatarios y sin "¿Enviar a todos?" → "No has seleccionado destinatarios para esta notificación"; "todos" con destinatarios → error en el campo destinatarios "Cuando una notificación se envía a todos, no puedes seleccionar clientes específicos".
- Tras crear, `send_to_all` y `recipients` quedan solo lectura.
- Envío (`RK-0a18492a61a5`, `notifications2/models.py:111`): al guardar con `send_to_all`, o al editar. Envío al añadir destinatarios (`RK-0d3dbce2d83f`). Push a los `Device` de los destinatarios, separando android e ios (`device_type == 'android'` → android; cualquier otro valor → ios, `notifications2/models.py:66-70`), y un `NotificationLog2` por plataforma.
- Bugs del legado: con `send_to_all` el envío toma solo `recipients` (vacíos) → nadie recibe; los rótulos android/ios del log están trocados.
- API móvil: notificaciones del usuario (destinatario o `send_to_all`), sin `recipients` en el cuerpo.
- `RK-523ee63a032a` (`users/signals.py:9-36`): al añadir empresas a un usuario (lado User, `post_add`), por cada empresa crea una notificación con title "Nuevo usuario asignado a {empresa}", body "El usuario {email} ha sido asignado a la compañía {empresa}.", data `{alertType: 'Company Assignment', alertId, user_email, company_name, icon: 'icon_user', status: 'added', type: 'assigned_company', click_action: 'FLUTTER_NOTIFICATION_ACTION'}` y añade al propio usuario como destinatario (lo que dispara el push, `RK-0d3dbce2d83f`). Un error solo va al log.

## Goals / Non-Goals

**Goals:**
- Pantalla de envío y log de solo lectura como el admin del legado, en el grupo "Administración" (D-06).
- Un único servicio de envío (`sendNotification`) usado por la pantalla, por `RK-523ee63a032a` y por las changes de emergencias.
- API móvil de lectura en los caminos del legado (D-10).

**Non-Goals:**
- Envío de notifications v1 (D-11).
- Reproducir los bugs del legado (envío a nadie con "todos", rótulos trocados en el log).
- Programación de envíos, reintentos o cola: el legado envía en el mismo proceso.

## Decisions

- **D-12 — clave Firebase solo por entorno**: el servicio lee `API_FIREBASE_KEY` (nombre del setting del legado); sin la variable no llama a FCM y graba un `NotificationLog2` por plataforma con el error "API_FIREBASE_KEY no configurada" en `data`. Ningún secreto en el repo.
- **D-13 — "¿Enviar a todos?"**: envía a los dispositivos de todos los usuarios (no a `recipients`, que está vacío), con `// TODO(review): RK-0a18492a61a5` explicando que el legado no enviaba a nadie.
- **Rótulos del log**: el log de android dice `"android: {title}"` y el de ios `"ios: {title}"` (corrigiendo el trueque del legado), con `// TODO(review): RK-0a18492a61a5` en el punto donde se compone el mensaje.
- **D-06 / D-27**: pantalla y log solo para `is_staff`/`is_superuser`; API de escritura rechaza a los demás con `403`.
- **D-10**: `/api/notifications2/items/` y `/items/{id}` exigen JWT (035); devuelven solo notificaciones del usuario (destinatario o `sendToAll`), sin `recipients`.
- **D-04**: `RK-523ee63a032a` se aplica en el servicio de la 028 que añade empresas al usuario, solo para las empresas nuevas (equivalente a `post_add`), llamando al servicio de esta change; un error se registra en el log del servidor y no impide guardar el usuario.
- **Plataformas**: `deviceType === 'android'` → envío android; cualquier otro valor → ios, como `notifications2/models.py:66-70`.
- **Validación doble**: reglas de destinatarios en el formulario y en la API; la API tiene la última palabra.

## Risks / Trade-offs

- [La API "legacy" de FCM con server key (la que usa `pyfcm`) fue retirada por Google] → el cliente FCM queda detrás de una interfaz (`PushSender`); la Preparar confirma si la credencial disponible es server key o cuenta de servicio (HTTP v1) antes de implementar.
- [D-13 cambia el comportamiento: "todos" ahora sí notifica] → `// TODO(review)` y escenario de prueba propio.
- [Reenvío al editar puede duplicar pushes] → es el comportamiento del legado (`RK-0a18492a61a5`); se mantiene.
- [Fallo de FCM al asignar empresa bloquearía el alta de usuario] → el error solo se registra, como el legado.

## Open Questions

- Rótulos (`verbose_name`) de `title`, `body`, `data`, `recipients`, `timestamp`, `message` y nombres de pantalla/entidad: la Preparar debe leer `getSourceFile asi-backend-develop/notifications2/models.py` y usarlos en la tabla de Context.
- ¿`data` es obligatorio (`blank`) en `Notification`? Conferir `notifications2/models.py`.
- ¿`NotificationLog2.notification_id` es FK o entero suelto, y tiene `success`/otros campos? Conferir `notifications2/models.py`.
- ¿El admin permitía eliminar notificaciones o logs (`has_delete_permission`)? Conferir `notifications2/admin.py:9-54`; si sí, añadir el requisito de eliminación.
- Columnas de lista, filtros y orden del admin de notificaciones y del log: conferir `notifications2/admin.py`.
- Campos devueltos por `/api/notifications2/items/` y orden: conferir `notifications2/serializer.py` y `notifications2/api.py:66-91`.
- Forma exacta del payload FCM (notification vs data, `click_action`): conferir `notifications2/views.py` y `notifications2/models.py:33-121`.
