# Tasks

## 1. Modelo de datos

- [ ] 1.1 Migración creando `activities_project` con las columnas de `design.md` (tipos y nulidad); entidad/modelo en el ORM.
- [ ] 1.2 FK `clientId` → `ActivitiesClient`; test de integridad.
- [ ] 1.3 FK `companyId` → `CompaniesCompany`; test de integridad.

## 2. API

- [ ] 2.1 `GET /api/activities_projects` paginado con búsquedapor `name`, `clientId`, `companyId`; test de paginación.
- [ ] 2.2 `POST /api/activities_projects` validando el cuerpo (obligatorios: `name`); test rechazando un cuerpo inválido con `400`.
- [ ] 2.3 `GET /api/activities_projects/:id`, `PUT /api/activities_projects/:id`, `DELETE /api/activities_projects/:id`; tests de cada verbo.

## 3. Pantallas

- [ ] 3.1 Página `/activities_projects`: tabla con las columnas de lista (`name`, `clientId`, `companyId`), búsqueda y paginación, botón *Nuevo*.
- [ ] 3.2 Formulario `/activities_projects/new` con los campos en el orden de `design.md`; obligatorios con error inline.
- [ ] 3.3 Formulario `/activities_projects/[id]/edit` prellenado, con guardar y eliminar (confirmación).
- [ ] 3.4 Select de `clientId` cargado desde `/api/activities_clients` mostrando `name`.
- [ ] 3.5 Select de `companyId` cargado desde `/api/companies_companies` mostrando `name`.

## 4. Reglas de negocio

- [ ] 4.1 Enforce `RK-591b7248704b` — Store old values (before save of Proyecto); comentario `// RK-591b7248704b` en el punto del código donde rige la regla. **(NEEDS REVIEW** — leer el fuente legado vía MCP `getSourceFile`; dejar `// TODO(review): RK-591b7248704b`)
- [ ] 4.2 Enforce `RK-a5e36e1c2e7a` — Log changes (after save of Proyecto); comentario `// RK-a5e36e1c2e7a` en el punto del código donde rige la regla. **(NEEDS REVIEW** — leer el fuente legado vía MCP `getSourceFile`; dejar `// TODO(review): RK-a5e36e1c2e7a`)

## 5. Verificación

- [ ] 5.1 Un test por `#### Scenario:` de `specs/activities-projects/spec.md`, todos en verde.
- [ ] 5.2 `openspec validate 013-activities-projects --strict` pasa; con el MCP de RNC conectado, `getRule` comprobado para cada `RK-…` de arriba.
