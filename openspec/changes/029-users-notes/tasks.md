# Tasks

## 1. Modelo de datos

- [ ] 1.1 Migración creando `users_note` con las columnas de `design.md` (tipos y nulidad); entidad/modelo en el ORM.
- [ ] 1.2 FK `userCreatedId` → `UsersUser`; test de integridad.

## 2. API

- [ ] 2.1 `GET /api/users_notes` paginado con búsquedapor `title`, `body`, `userCreatedId`; test de paginación.
- [ ] 2.2 `POST /api/users_notes` validando el cuerpo (obligatorios: `title`, `body`, `userCreatedId`); test rechazando un cuerpo inválido con `400`.
- [ ] 2.3 `GET /api/users_notes/:id`, `PUT /api/users_notes/:id`, `DELETE /api/users_notes/:id`; tests de cada verbo.

## 3. Pantallas

- [ ] 3.1 Página `/users_notes`: tabla con las columnas de lista (`title`, `body`, `userCreatedId`), búsqueda y paginación, botón *Nuevo*.
- [ ] 3.2 Formulario `/users_notes/new` con los campos en el orden de `design.md`; obligatorios con error inline.
- [ ] 3.3 Formulario `/users_notes/[id]/edit` prellenado, con guardar y eliminar (confirmación).
- [ ] 3.4 Select de `userCreatedId` cargado desde `/api/users_users` mostrando `username`.

## 4. Verificación

- [ ] 4.1 Un test por `#### Scenario:` de `specs/users-notes/spec.md`, todos en verde.
- [ ] 4.2 `openspec validate 029-users-notes --strict` pasa; con el MCP de RNC conectado, `getRule` comprobado para cada `RK-…` de arriba.
