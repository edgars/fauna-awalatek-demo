# Tasks

## 1. Modelo de datos

- [ ] 1.1 Migración creando `notifications_notification` con las columnas de `design.md` (tipos y nulidad); entidad/modelo en el ORM.

## 2. API

- [ ] 2.1 `GET /api/notifications_notifications` paginado con búsquedapor `title`, `recipients`, `sendToAll`; test de paginación.
- [ ] 2.2 `POST /api/notifications_notifications` validando el cuerpo (obligatorios: `title`); test rechazando un cuerpo inválido con `400`.
- [ ] 2.3 `GET /api/notifications_notifications/:id`, `PUT /api/notifications_notifications/:id`, `DELETE /api/notifications_notifications/:id`; tests de cada verbo.

## 3. Pantallas

- [ ] 3.1 Página `/notifications_notifications`: tabla con las columnas de lista (`title`, `recipients`, `sendToAll`), búsqueda y paginación, botón *Nuevo*.
- [ ] 3.2 Formulario `/notifications_notifications/new` con los campos en el orden de `design.md`; obligatorios con error inline.
- [ ] 3.3 Formulario `/notifications_notifications/[id]/edit` prellenado, con guardar y eliminar (confirmación).

## 4. Reglas de negocio

- [ ] 4.1 Enforce `RK-5d093963c272`, `RK-0a18492a61a5` — Send push if required (after save of Notificación); comentario `// RK-5d093963c272` en el punto del código donde rige la regla. **(NEEDS REVIEW** — leer el fuente legado vía MCP `getSourceFile`; dejar `// TODO(review): RK-5d093963c272`)

## 5. Verificación

- [ ] 5.1 Un test por `#### Scenario:` de `specs/notifications-notifications/spec.md`, todos en verde.
- [ ] 5.2 `openspec validate 023-notifications-notifications --strict` pasa; con el MCP de RNC conectado, `getRule` comprobado para cada `RK-…` de arriba.
