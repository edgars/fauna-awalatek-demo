# Tasks

## 1. Modelo de datos

- [ ] 1.1 Migración creando `activities_activity` con las columnas de `design.md` (tipos y nulidad); entidad/modelo en el ORM.
- [ ] 1.2 FK `activityListId` → `ActivitiesActivitylist`; test de integridad.
- [ ] 1.3 FK `userCreatedId` → `UsersUser`; test de integridad.

## 2. API

- [ ] 2.1 `GET /api/activities_activities` paginado con búsquedapor `name`, `activityListId`, `wikiUrl`, `assignedTo`, `userCreatedId`; test de paginación.
- [ ] 2.2 `POST /api/activities_activities` validando el cuerpo (obligatorios: `name`, `activityListId`, `userCreatedId`, `progress`, `priority`); test rechazando un cuerpo inválido con `400`.
- [ ] 2.3 `GET /api/activities_activities/:id`, `PUT /api/activities_activities/:id`, `DELETE /api/activities_activities/:id`; tests de cada verbo.

## 3. Pantallas

- [ ] 3.1 Página `/activities_activities`: tabla con las columnas de lista (`name`, `activityListId`, `wikiUrl`, `assignedTo`, `userCreatedId`), búsqueda y paginación, botón *Nuevo*.
- [ ] 3.2 Formulario `/activities_activities/new` con los campos en el orden de `design.md`; obligatorios con error inline.
- [ ] 3.3 Formulario `/activities_activities/[id]/edit` prellenado, con guardar y eliminar (confirmación).
- [ ] 3.4 Select de `activityListId` cargado desde `/api/activities_activitylists` mostrando `name`.
- [ ] 3.5 Select de `userCreatedId` cargado desde `/api/users_users` mostrando `username`.

## 4. Reglas de negocio

- [ ] 4.1 Enforce `RK-551fdec90f82` — Progreso must be at least 0; comentario `// RK-551fdec90f82` en el punto del código donde rige la regla.
- [ ] 4.2 Enforce `RK-cae6bf3fb31f` — Progreso must be at most 100; comentario `// RK-cae6bf3fb31f` en el punto del código donde rige la regla.
- [ ] 4.3 Enforce `RK-4d70b8cb460c` — Store old values (before save of Actividad); comentario `// RK-4d70b8cb460c` en el punto del código donde rige la regla.
- [ ] 4.4 Enforce `RK-e14f5aed1ef2`, `RK-37fe601cb78e` — Log changes (after save of Actividad); comentario `// RK-e14f5aed1ef2` en el punto del código donde rige la regla. **(NEEDS REVIEW** — leer el fuente legado vía MCP `getSourceFile`; dejar `// TODO(review): RK-e14f5aed1ef2`)

## 5. Verificación

- [ ] 5.1 Un test por `#### Scenario:` de `specs/activities-activities/spec.md`, todos en verde.
- [ ] 5.2 `openspec validate 015-activities-activities --strict` pasa; con el MCP de RNC conectado, `getRule` comprobado para cada `RK-…` de arriba.
