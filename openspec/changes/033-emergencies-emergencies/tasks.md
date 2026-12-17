# Tasks

## 1. Modelo de datos

- [ ] 1.1 Migración creando `emergencies_emergency` con las columnas de `design.md` (tipos y nulidad); entidad/modelo en el ORM.
- [ ] 1.2 FK `emergencyTypeId` → `MainEmergencytypes`; test de integridad.
- [ ] 1.3 FK `companyZoneId` → `MapsZonemap`; test de integridad.
- [ ] 1.4 FK `roadId` → `MapsRoad`; test de integridad.
- [ ] 1.5 FK `extraCategory` → `CompaniesCategory`; test de integridad.
- [ ] 1.6 FK `controlPointId` → `MapsPointmap`; test de integridad.
- [ ] 1.7 FK `companyId` → `CompaniesCompany`; test de integridad.
- [ ] 1.8 FK `userCreatedId` → `UsersUser`; test de integridad.
- [ ] 1.9 FK `cityId` → `MainCity`; test de integridad.
- [ ] 1.10 FK `projectId` → `ActivitiesProject`; test de integridad.
- [ ] 1.11 FK `clientId` → `ActivitiesClient`; test de integridad.
- [ ] 1.12 FK `projectActivityId` → `ActivitiesActivity`; test de integridad.

## 2. API

- [ ] 2.1 `GET /api/emergencies_emergencies` paginado con búsquedapor `fullname`, `caseNumber`, `unCode`, `casNumber`, `locationName`; test de paginación.
- [ ] 2.2 `POST /api/emergencies_emergencies` validando el cuerpo (obligatorios: `description`, `emergencyTypeId`, `companyId`, `userCreatedId`, `coordinateOrigin`, `spilledAmount`, `emergencyLevel`, `status`); test rechazando un cuerpo inválido con `400`.
- [ ] 2.3 `GET /api/emergencies_emergencies/:id`, `PUT /api/emergencies_emergencies/:id`, `DELETE /api/emergencies_emergencies/:id`; tests de cada verbo.

## 3. Pantallas

- [ ] 3.1 Página `/emergencies_emergencies`: tabla con las columnas de lista (`fullname`, `caseNumber`, `unCode`, `casNumber`, `locationName`), búsqueda y paginación, botón *Nuevo*.
- [ ] 3.2 Formulario `/emergencies_emergencies/new` con los campos en el orden de `design.md`; obligatorios con error inline.
- [ ] 3.3 Formulario `/emergencies_emergencies/[id]/edit` prellenado, con guardar y eliminar (confirmación).
- [ ] 3.4 Select de `emergencyTypeId` cargado desde `/api/main_emergencytypes` mostrando `name`.
- [ ] 3.5 Select de `companyZoneId` cargado desde `/api/maps_zonemaps` mostrando `name`.
- [ ] 3.6 Select de `roadId` cargado desde `/api/maps_roads` mostrando `name`.
- [ ] 3.7 Select de `extraCategory` cargado desde `/api/companies_category` mostrando `id`.
- [ ] 3.8 Select de `controlPointId` cargado desde `/api/maps_pointmaps` mostrando `name`.
- [ ] 3.9 Select de `companyId` cargado desde `/api/companies_companies` mostrando `name`.
- [ ] 3.10 Select de `userCreatedId` cargado desde `/api/users_users` mostrando `username`.
- [ ] 3.11 Select de `cityId` cargado desde `/api/main_cities` mostrando `name`.
- [ ] 3.12 Select de `projectId` cargado desde `/api/activities_projects` mostrando `name`.
- [ ] 3.13 Select de `clientId` cargado desde `/api/activities_clients` mostrando `name`.
- [ ] 3.14 Select de `projectActivityId` cargado desde `/api/activities_activities` mostrando `name`.

## 4. Reglas de negocio

- [ ] 4.1 Enforce `RK-04bf061c2527` — Fecha de terminación is derived on save when finish_time IS NULL AND ( status == Emergency.OFF_STATUS OR status == Emergency.ELIMINATED_STATUS); comentario `// RK-04bf061c2527` en el punto del código donde rige la regla. **(CONFIRMAR** — leer el cuerpo de `datetime.now()` vía MCP `getSourceFile` antes de implementar)
- [ ] 4.2 Enforce `RK-8b3dd1d75dd7` — Nombre de la Ubicación is derived on save when location_name IS NULL AND location_details; comentario `// RK-8b3dd1d75dd7` en el punto del código donde rige la regla. **(CONFIRMAR** — leer el cuerpo de `location_details['display_name']` vía MCP `getSourceFile` antes de implementar)
- [ ] 4.3 Enforce `RK-d04b67ef7764` — Nombre de la Ubicación is derived on save when location_name IS NULL AND on error KeyError; comentario `// RK-d04b67ef7764` en el punto del código donde rige la regla.
- [ ] 4.4 Enforce `RK-fd54dfa4286d` — Check field changes (before save of Emergencia); comentario `// RK-fd54dfa4286d` en el punto del código donde rige la regla. **(NEEDS REVIEW** — leer el fuente legado vía MCP `getSourceFile`; dejar `// TODO(review): RK-fd54dfa4286d`)
- [ ] 4.5 Enforce `RK-9436ff29d1cb`, `RK-f4a9b8365670` — Send notifications all company user (after save of Emergencia); comentario `// RK-9436ff29d1cb` en el punto del código donde rige la regla. **(NEEDS REVIEW** — leer el fuente legado vía MCP `getSourceFile`; dejar `// TODO(review): RK-9436ff29d1cb`)

## 5. Verificación

- [ ] 5.1 Un test por `#### Scenario:` de `specs/emergencies-emergencies/spec.md`, todos en verde.
- [ ] 5.2 `openspec validate 033-emergencies-emergencies --strict` pasa; con el MCP de RNC conectado, `getRule` comprobado para cada `RK-…` de arriba.
