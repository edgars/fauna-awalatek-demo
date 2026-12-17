# Tasks

## 1. Modelo de datos

- [ ] 1.1 Migración creando `companies_company` con las columnas de `design.md` (tipos y nulidad); entidad/modelo en el ORM.
- [ ] 1.2 FK `zoneId` → `MapsZonemap`; test de integridad.

## 2. API

- [ ] 2.1 `GET /api/companies_companies` paginado con búsquedapor `name`, `projectName`, `fullName`, `wikiTitle`, `publicTitleForm`; test de paginación.
- [ ] 2.2 `POST /api/companies_companies` validando el cuerpo (obligatorios: `name`, `fullName`, `slug`, `nit`, `tag`, `companyRegistration`, `formType`); test rechazando un cuerpo inválido con `400`.
- [ ] 2.3 `GET /api/companies_companies/:id`, `PUT /api/companies_companies/:id`, `DELETE /api/companies_companies/:id`; tests de cada verbo.

## 3. Pantallas

- [ ] 3.1 Página `/companies_companies`: tabla con las columnas de lista (`name`, `projectName`, `fullName`, `wikiTitle`, `publicTitleForm`), búsqueda y paginación, botón *Nuevo*.
- [ ] 3.2 Formulario `/companies_companies/new` con los campos en el orden de `design.md`; obligatorios con error inline.
- [ ] 3.3 Formulario `/companies_companies/[id]/edit` prellenado, con guardar y eliminar (confirmación).
- [ ] 3.4 Select de `zoneId` cargado desde `/api/maps_zonemaps` mostrando `name`.

## 4. Verificación

- [ ] 4.1 Un test por `#### Scenario:` de `specs/companies-companies/spec.md`, todos en verde.
- [ ] 4.2 `openspec validate 017-companies-companies --strict` pasa; con el MCP de RNC conectado, `getRule` comprobado para cada `RK-…` de arriba.
