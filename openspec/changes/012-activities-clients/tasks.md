# Tasks

## 1. Modelo de datos

- [ ] 1.1 Migración creando `activities_client` con las columnas de `design.md` (tipos y nulidad); entidad/modelo en el ORM.
- [ ] 1.2 FK `companyId` → `CompaniesCompany`; test de integridad.

## 2. API

- [ ] 2.1 `GET /api/activities_clients` paginado con búsquedapor `name`, `companyId`; test de paginación.
- [ ] 2.2 `POST /api/activities_clients` validando el cuerpo (obligatorios: `name`, `companyId`); test rechazando un cuerpo inválido con `400`.
- [ ] 2.3 `GET /api/activities_clients/:id`, `PUT /api/activities_clients/:id`, `DELETE /api/activities_clients/:id`; tests de cada verbo.

## 3. Pantallas

- [ ] 3.1 Página `/activities_clients`: tabla con las columnas de lista (`name`, `companyId`), búsqueda y paginación, botón *Nuevo*.
- [ ] 3.2 Formulario `/activities_clients/new` con los campos en el orden de `design.md`; obligatorios con error inline.
- [ ] 3.3 Formulario `/activities_clients/[id]/edit` prellenado, con guardar y eliminar (confirmación).
- [ ] 3.4 Select de `companyId` cargado desde `/api/companies_companies` mostrando `name`.

## 4. Reglas de negocio

- [ ] 4.1 Enforce `RK-6fac5b471ed1` — Store old values (before save of Cliente); comentario `// RK-6fac5b471ed1` en el punto del código donde rige la regla. **(NEEDS REVIEW** — leer el fuente legado vía MCP `getSourceFile`; dejar `// TODO(review): RK-6fac5b471ed1`)
- [ ] 4.2 Enforce `RK-0fe834dfd0eb` — Log changes (after save of Cliente); comentario `// RK-0fe834dfd0eb` en el punto del código donde rige la regla. **(NEEDS REVIEW** — leer el fuente legado vía MCP `getSourceFile`; dejar `// TODO(review): RK-0fe834dfd0eb`)

## 5. Verificación

- [ ] 5.1 Un test por `#### Scenario:` de `specs/activities-clients/spec.md`, todos en verde.
- [ ] 5.2 `openspec validate 012-activities-clients --strict` pasa; con el MCP de RNC conectado, `getRule` comprobado para cada `RK-…` de arriba.
