# Tasks

## 1. Modelo de datos

- [ ] 1.1 Modelo Prisma `Notification2` (`notifications2_notification`: `title` 100, `body` 200, `data` JSON en texto, `sendToAll` default false) y relación M2M explícita `notifications2_notification_recipients` (FK a `notifications2_notification` y `users_user`, único por par); migración aplicada. Verificación: test de integración crea una notificación con dos destinatarios y rechaza el par duplicado.
- [ ] 1.2 Modelo `NotificationLog2` (`notifications2_notificationlog`: `timestamp` default now, `message`, `data`, `notificationId`) tras resolver las Open Questions de tipos; migración aplicada. Verificación: test de migración.
- [ ] 1.3 Retirar de la 001 las tareas de "referencia" de `notifications2_notification`, `notifications2_notification_recipients` y `notifications2_notificationlog` si siguen allí (D-01). Verificación: `grep` en `openspec/changes/001-project-foundation/tasks.md` sin esas tablas.

## 2. Servicio de envío

- [ ] 2.1 `lib/notifications2/push-sender.ts`: interfaz `PushSender` y cliente FCM que lee `API_FIREBASE_KEY`; sin la variable no llama a FCM y devuelve el error de configuración (D-12). `API_FIREBASE_KEY=` en `.env.example`. Verificación: test unitario con la variable ausente.
- [ ] 2.2 `lib/notifications2/send.ts` `sendNotification(id, userIds?)`: separa dispositivos android (`deviceType === 'android'`) e ios (cualquier otro), envía y graba un `NotificationLog2` por plataforma; comentario `// RK-0a18492a61a5` en la llamada tras guardar y `// RK-0d3dbce2d83f` en el envío a destinatarios añadidos. Verificación: test con `PushSender` simulado (2 llamadas, 2 logs).
- [ ] 2.3 Mensaje de log `"android: {title}"` / `"ios: {title}"` con `// TODO(review): RK-0a18492a61a5` (rótulos trocados en el legado) en `send.ts`. Verificación: test del escenario "Rótulo de plataforma correcto".
- [ ] 2.4 "¿Enviar a todos?" resuelve los dispositivos de todos los usuarios, con `// TODO(review): RK-0a18492a61a5` (D-13) en `send.ts`. Verificación: test del escenario "Notificación a todos".

## 3. API de administración

- [ ] 3.1 `GET/POST /api/notifications2/notifications` y `GET/PUT /api/notifications2/notifications/[id]` solo para `is_staff`/`is_superuser` (403 para los demás). Verificación: tests por verbo y de acceso.
- [ ] 3.2 Validación de creación en `lib/notifications2/validate.ts`: sin destinatarios ni "todos" → "No has seleccionado destinatarios para esta notificación"; "todos" + destinatarios → error en `recipients` "Cuando una notificación se envía a todos, no puedes seleccionar clientes específicos"; `data` JSON válido. Verificación: tests `400` con cada mensaje.
- [ ] 3.3 `PUT` ignora `sendToAll` y `recipients`; tras crear o editar llama a `sendNotification` (`// RK-0a18492a61a5` en el handler). Verificación: test que intenta cambiar destinatarios y comprueba que no cambian y que hubo envío.
- [ ] 3.4 `GET /api/notifications2/logs` de solo lectura (sin `POST/PUT`) para administración. Verificación: test que `POST` responde `405`.

## 4. Pantallas (grupo "Administración")

- [ ] 4.1 `/notifications2/notifications`: tabla shadcn con `title`, `body`, "¿Enviar a todos?", paginación y botón *Nuevo*; ítem en el grupo "Administración" del menú (D-06). Verificación: test de render y de menú oculto para no staff.
- [ ] 4.2 `/notifications2/notifications/new`: grupos "Datos obligatorios" y "Destinatarios", multiselect de usuarios desde la API de usuarios, errores inline. Verificación: test de los dos mensajes de destinatarios.
- [ ] 4.3 `/notifications2/notifications/[id]/edit`: "¿Enviar a todos?" y destinatarios deshabilitados. Verificación: test de render.
- [ ] 4.4 `/notifications2/logs`: tabla `timestamp` (DD/MM/YYYY HH:mm, America/Bogota, D-08), `message`, `data`, sin alta ni edición. Verificación: test de render.

## 5. API móvil

- [ ] 5.1 `GET /api/notifications2/items/` y `/api/notifications2/items/[id]` con JWT (035): solo destinatario o `sendToAll`, sin `recipients`; 401 sin token, 404 ajena. Verificación: tests de los escenarios.

## 6. Asignación de empresa

- [ ] 6.1 En el servicio de la 028 que guarda `users_user_companies`, calcular las empresas añadidas y llamar a `notifyCompanyAssignment` (`lib/notifications2/company-assignment.ts`) con `// RK-523ee63a032a` en ese punto; title, body y data exactos del design; añade al usuario como destinatario (dispara `RK-0d3dbce2d83f`); errores en `try/catch` solo al log del servidor. Verificación: tests de los tres escenarios de asignación.

## 7. Verificación

- [ ] 7.1 Un test por `#### Scenario:` de `specs/notifications2-notifications/spec.md`, todos en verde.
- [ ] 7.2 `openspec validate 038-notifications2-notifications --strict` pasa; con el MCP de RNC conectado, `getRule` comprobado para `RK-0a18492a61a5`, `RK-0d3dbce2d83f` y `RK-523ee63a032a`.
