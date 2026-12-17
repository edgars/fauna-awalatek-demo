# Spec Delta

## Purpose

Notificaciones push de notifications2: la aplicación SHALL permitir a la administración redactar y enviar notificaciones push FCM a los dispositivos de los usuarios, registrar cada envío en un log de solo lectura y exponer a la app móvil las notificaciones de cada usuario, como el legado (`notifications2/*`, `users/signals.py`).

## ADDED Requirements

### Requirement: Lista de notificaciones en Administración
El sistema SHALL mostrar en `/notifications2/notifications`, dentro del grupo "Administración", la lista paginada de notificaciones con las columnas `title`, `body` y "¿Enviar a todos?", visible y accesible solo para `is_staff` o `is_superuser`.

#### Scenario: Administrador abre la lista
- **WHEN** un usuario `is_staff` abre `/notifications2/notifications`
- **THEN** ve la tabla paginada de notificaciones con `title`, `body` y "¿Enviar a todos?"

#### Scenario: Usuario sin permiso
- **WHEN** un usuario que no es `is_staff` ni `is_superuser` abre `/notifications2/notifications` o llama a la API de escritura
- **THEN** la página no se muestra y la API responde `403`

### Requirement: Crear notificación
El sistema SHALL permitir crear una notificación en `/notifications2/notifications/new` con los grupos "Datos obligatorios" (`title` máx. 100, `body` máx. 200, `data` JSON) y "Destinatarios" ("¿Enviar a todos?", destinatarios multiselección de usuarios).

#### Scenario: Notificación válida
- **WHEN** el administrador guarda una notificación nueva con `title`, `body` y un destinatario
- **THEN** la notificación se graba en `notifications2_notification`, el destinatario en `notifications2_notification_recipients` y la lista la muestra

#### Scenario: JSON inválido en data
- **WHEN** el administrador guarda con `data` que no es JSON válido
- **THEN** el campo `data` muestra un error y nada se graba

### Requirement: Validación de destinatarios al crear
Al crear, el sistema MUST rechazar la notificación sin destinatarios y sin "¿Enviar a todos?" con "No has seleccionado destinatarios para esta notificación", y MUST rechazar "¿Enviar a todos?" con destinatarios marcando el campo de destinatarios con "Cuando una notificación se envía a todos, no puedes seleccionar clientes específicos".

#### Scenario: Sin destinatarios
- **WHEN** el administrador guarda una notificación nueva sin destinatarios y con "¿Enviar a todos?" desactivado
- **THEN** el formulario muestra "No has seleccionado destinatarios para esta notificación", nada se graba y la API responde `400`

#### Scenario: Todos con destinatarios
- **WHEN** el administrador guarda una notificación nueva con "¿Enviar a todos?" activado y dos usuarios elegidos
- **THEN** el campo de destinatarios muestra "Cuando una notificación se envía a todos, no puedes seleccionar clientes específicos" y nada se graba

### Requirement: Destinatarios en solo lectura tras crear
Tras la creación, el sistema SHALL mostrar "¿Enviar a todos?" y los destinatarios en solo lectura en `/notifications2/notifications/[id]/edit`, y la API MUST ignorar o rechazar cambios a esos campos; `title`, `body` y `data` siguen editables.

#### Scenario: Editar notificación existente
- **WHEN** el administrador abre una notificación ya creada
- **THEN** "¿Enviar a todos?" y destinatarios aparecen deshabilitados y un `PUT` que intenta cambiarlos no los modifica

### Requirement: Envío push al guardar
Al crear o editar una notificación, el sistema SHALL enviar el push por FCM a los dispositivos (`notifications2_device`) de los destinatarios, separando android (`deviceType` = `android`) de ios (cualquier otro valor), y grabar un registro en `notifications2_notificationlog` por plataforma con la respuesta de FCM (`RK-0a18492a61a5`).

#### Scenario: Envío a un destinatario con dos dispositivos
- **GIVEN** un usuario con un dispositivo `android` y uno `ios`
- **WHEN** el administrador crea una notificación con ese usuario como destinatario
- **THEN** se envía un push al token android y otro al token ios
- **AND** se graban dos logs, uno por plataforma, con la respuesta de FCM y el id de la notificación

#### Scenario: Reenvío al editar
- **WHEN** el administrador edita el `title` de una notificación existente y guarda
- **THEN** el push se envía de nuevo a los dispositivos de los destinatarios y se graban nuevos logs

### Requirement: Envío al añadir destinatarios
Cuando se añaden destinatarios a una notificación (incluida la creación con destinatarios), el sistema SHALL enviar el push a los dispositivos de los destinatarios añadidos (`RK-0d3dbce2d83f`).

#### Scenario: Destinatario añadido por el sistema
- **WHEN** un proceso del sistema añade un usuario como destinatario de una notificación
- **THEN** los dispositivos de ese usuario reciben el push y se graba el log correspondiente

### Requirement: Enviar a todos
Una notificación con "¿Enviar a todos?" activado SHALL enviarse a los dispositivos de todos los usuarios (D-13; el legado no enviaba a nadie por un error), con `// TODO(review): RK-0a18492a61a5` en el código.

#### Scenario: Notificación a todos
- **GIVEN** tres usuarios con dispositivos registrados
- **WHEN** el administrador crea una notificación con "¿Enviar a todos?" activado
- **THEN** se envía el push a los dispositivos de los tres usuarios

### Requirement: Clave Firebase solo por variable de entorno
El sistema SHALL leer la clave de Firebase solo de la variable de entorno `API_FIREBASE_KEY`; sin ella MUST NOT llamar a FCM y MUST grabar el log de cada plataforma con el error de configuración (D-12).

#### Scenario: Sin clave configurada
- **WHEN** se crea una notificación válida y `API_FIREBASE_KEY` no está definida
- **THEN** la notificación se graba, no hay llamada a FCM y el log registra el error "API_FIREBASE_KEY no configurada"

### Requirement: Log de notificaciones de solo lectura
El sistema SHALL mostrar en `/notifications2/logs`, solo a `is_staff`/`is_superuser`, la lista de `notifications2_notificationlog` con `timestamp`, `message` y `data`, sin crear ni editar registros; el mensaje MUST ser `"android: {title}"` para el envío android y `"ios: {title}"` para el ios (corrigiendo el trueque del legado, con `// TODO(review): RK-0a18492a61a5`).

#### Scenario: Ver el log
- **WHEN** el administrador abre `/notifications2/logs`
- **THEN** ve `timestamp`, `message` y `data` de cada envío, sin botón de alta ni formulario de edición

#### Scenario: Rótulo de plataforma correcto
- **WHEN** se envía la notificación "Alerta" a un dispositivo android
- **THEN** el log de ese envío tiene `message` = "android: Alerta"

### Requirement: API móvil de notificaciones del usuario
El sistema SHALL exponer `GET /api/notifications2/items/` y `GET /api/notifications2/items/{id}` autenticados por JWT, devolviendo solo las notificaciones en las que el usuario es destinatario o que tienen "¿Enviar a todos?", sin el campo `recipients` en el cuerpo.

#### Scenario: Listar mis notificaciones
- **GIVEN** una notificación dirigida al usuario A, otra a todos y otra solo al usuario B
- **WHEN** el usuario A llama a `GET /api/notifications2/items/` con su JWT
- **THEN** recibe las dos primeras, sin `recipients`

#### Scenario: Detalle ajeno o sin token
- **WHEN** el usuario A pide `GET /api/notifications2/items/{id}` de la notificación solo para B, o llama sin JWT
- **THEN** la API responde `404` o `401` respectivamente

### Requirement: Notificar asignación de usuario a empresa
Cuando se añaden empresas a un usuario, el sistema SHALL crear por cada empresa añadida una notificación con title "Nuevo usuario asignado a {empresa}", body "El usuario {email} ha sido asignado a la compañía {empresa}." y el `data` de asignación definido en design.md, y añadir al propio usuario como destinatario, lo que dispara el push (`RK-523ee63a032a`, `RK-0d3dbce2d83f`). Un error MUST registrarse en el log del servidor sin impedir guardar el usuario.

#### Scenario: Asignar dos empresas
- **WHEN** el administrador añade las empresas "Alfa" y "Beta" al usuario `ana@x.co` y guarda
- **THEN** se crean dos notificaciones, "Nuevo usuario asignado a Alfa" y "Nuevo usuario asignado a Beta", cada una con `ana@x.co` como destinatario

#### Scenario: Empresa ya asignada
- **WHEN** el administrador guarda el usuario sin añadir empresas nuevas
- **THEN** no se crea ninguna notificación de asignación

#### Scenario: Fallo al notificar
- **WHEN** la creación de la notificación de asignación falla
- **THEN** el usuario y sus empresas se guardan igual y el error queda en el log del servidor
