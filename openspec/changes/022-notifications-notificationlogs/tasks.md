# Tasks

## 1. Modelo de datos

- [ ] 1.1 Migración creando `notifications_notificationlog` con las columnas de `design.md` (tipos y nulidad); entidad/modelo en el ORM.

## 2. API

- [ ] 2.1 `GET /api/notifications_notificationlogs` paginado con búsquedapor `service`, `parameters`, `error`, `success`, `isTest`; test de paginación.
- [ ] 2.2 `POST /api/notifications_notificationlogs` validando el cuerpo (obligatorios: `service`); test rechazando un cuerpo inválido con `400`.
- [ ] 2.3 `GET /api/notifications_notificationlogs/:id`, `PUT /api/notifications_notificationlogs/:id`, `DELETE /api/notifications_notificationlogs/:id`; tests de cada verbo.

## 3. Pantallas

- [ ] 3.1 Página `/notifications_notificationlogs`: tabla con las columnas de lista (`service`, `parameters`, `error`, `success`, `isTest`), búsqueda y paginación, botón *Nuevo*.
- [ ] 3.2 Formulario `/notifications_notificationlogs/new` con los campos en el orden de `design.md`; obligatorios con error inline.
- [ ] 3.3 Formulario `/notifications_notificationlogs/[id]/edit` prellenado, con guardar y eliminar (confirmación).

## 4. Verificación

- [ ] 4.1 Un test por `#### Scenario:` de `specs/notifications-notificationlogs/spec.md`, todos en verde.
- [ ] 4.2 `openspec validate 022-notifications-notificationlogs --strict` pasa; con el MCP de RNC conectado, `getRule` comprobado para cada `RK-…` de arriba.
