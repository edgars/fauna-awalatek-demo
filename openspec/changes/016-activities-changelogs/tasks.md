# Tasks

## 1. Modelo de datos

- [ ] 1.1 Migración creando `activities_changelog` con las columnas de `design.md` (tipos y nulidad); entidad/modelo en el ORM.
- [ ] 1.2 FK `userId` → `UsersUser`; test de integridad.

## 2. API

- [ ] 2.1 `GET /api/activities_changelogs` paginado con búsquedapor `fieldName`, `userId`, `objectId`, `oldValue`, `newValue`; test de paginación.
- [ ] 2.2 `POST /api/activities_changelogs` validando el cuerpo (obligatorios: `fieldName`, `userId`, `objectId`, `modelType`); test rechazando un cuerpo inválido con `400`.
- [ ] 2.3 `GET /api/activities_changelogs/:id`, `PUT /api/activities_changelogs/:id`, `DELETE /api/activities_changelogs/:id`; tests de cada verbo.
- [ ] 2.4 El servidor rellena las columnas obligatorias fuera del formulario: `timestamp` (ruta, sesión, derivación, fecha/hora) — nunca exigidas al cliente.

## 3. Pantallas

- [ ] 3.1 Página `/activities_changelogs`: tabla con las columnas de lista (`fieldName`, `userId`, `objectId`, `oldValue`, `newValue`), búsqueda y paginación, botón *Nuevo*.
- [ ] 3.2 Formulario `/activities_changelogs/new` con los campos en el orden de `design.md`; obligatorios con error inline.
- [ ] 3.3 Formulario `/activities_changelogs/[id]/edit` prellenado, con guardar y eliminar (confirmación).
- [ ] 3.4 Select de `userId` cargado desde `/api/users_users` mostrando `username`.

## 4. Verificación

- [ ] 4.1 Un test por `#### Scenario:` de `specs/activities-changelogs/spec.md`, todos en verde.
- [ ] 4.2 `openspec validate 016-activities-changelogs --strict` pasa; con el MCP de RNC conectado, `getRule` comprobado para cada `RK-…` de arriba.
