# Tasks

## 1. Modelo de datos

- [ ] 1.1 Migración creando `activities_activitylist` con las columnas de `design.md` (tipos y nulidad); entidad/modelo en el ORM.
- [ ] 1.2 FK `companyId` → `CompaniesCompany`; test de integridad.
- [ ] 1.3 FK `projectId` → `ActivitiesProject`; test de integridad.
- [ ] 1.4 FK `clientId` → `ActivitiesClient`; test de integridad.
- [ ] 1.5 FK `userCreatedId` → `UsersUser`; test de integridad.

## 2. API

- [ ] 2.1 `GET /api/activities_activitylists` paginado con búsquedapor `name`, `assignedTo`, `companyId`, `projectId`, `clientId`; test de paginación.
- [ ] 2.2 `POST /api/activities_activitylists` validando el cuerpo (obligatorios: `name`, `assignedTo`, `companyId`, `userCreatedId`); test rechazando un cuerpo inválido con `400`.
- [ ] 2.3 `GET /api/activities_activitylists/:id`, `PUT /api/activities_activitylists/:id`, `DELETE /api/activities_activitylists/:id`; tests de cada verbo.

## 3. Pantallas

- [ ] 3.1 Página `/activities_activitylists`: tabla con las columnas de lista (`name`, `assignedTo`, `companyId`, `projectId`, `clientId`), búsqueda y paginación, botón *Nuevo*.
- [ ] 3.2 Formulario `/activities_activitylists/new` con los campos en el orden de `design.md`; obligatorios con error inline.
- [ ] 3.3 Formulario `/activities_activitylists/[id]/edit` prellenado, con guardar y eliminar (confirmación).
- [ ] 3.4 Select de `companyId` cargado desde `/api/companies_companies` mostrando `name`.
- [ ] 3.5 Select de `projectId` cargado desde `/api/activities_projects` mostrando `name`.
- [ ] 3.6 Select de `clientId` cargado desde `/api/activities_clients` mostrando `name`.
- [ ] 3.7 Select de `userCreatedId` cargado desde `/api/users_users` mostrando `username`.

## 4. Verificación

- [ ] 4.1 Un test por `#### Scenario:` de `specs/activities-activitylists/spec.md`, todos en verde.
- [ ] 4.2 `openspec validate 014-activities-activitylists --strict` pasa; con el MCP de RNC conectado, `getRule` comprobado para cada `RK-…` de arriba.
