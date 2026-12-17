# Tasks

## 1. Modelo de datos

- [ ] 1.1 Migración creando `maps_road` con las columnas de `design.md` (tipos y nulidad); entidad/modelo en el ORM.
- [ ] 1.2 FK `lineMapId` → `MapsLinemap`; test de integridad.
- [ ] 1.3 FK `ownerId` → `CompaniesCompany`; test de integridad.
- [ ] 1.4 FK `zoneId` → `MapsZonemap`; test de integridad.

## 2. API

- [ ] 2.1 `GET /api/maps_roads` paginado con búsquedapor `name`, `lineMapId`, `ownerId`, `zoneId`; test de paginación.
- [ ] 2.2 `POST /api/maps_roads` validando el cuerpo (obligatorios: `name`); test rechazando un cuerpo inválido con `400`.
- [ ] 2.3 `GET /api/maps_roads/:id`, `PUT /api/maps_roads/:id`, `DELETE /api/maps_roads/:id`; tests de cada verbo.

## 3. Pantallas

- [ ] 3.1 Página `/maps_roads`: tabla con las columnas de lista (`name`, `lineMapId`, `ownerId`, `zoneId`), búsqueda y paginación, botón *Nuevo*.
- [ ] 3.2 Formulario `/maps_roads/new` con los campos en el orden de `design.md`; obligatorios con error inline.
- [ ] 3.3 Formulario `/maps_roads/[id]/edit` prellenado, con guardar y eliminar (confirmación).
- [ ] 3.4 Select de `lineMapId` cargado desde `/api/maps_linemaps` mostrando `name`.
- [ ] 3.5 Select de `ownerId` cargado desde `/api/companies_companies` mostrando `name`.
- [ ] 3.6 Select de `zoneId` cargado desde `/api/maps_zonemaps` mostrando `name`.

## 4. Verificación

- [ ] 4.1 Un test por `#### Scenario:` de `specs/maps-roads/spec.md`, todos en verde.
- [ ] 4.2 `openspec validate 010-maps-roads --strict` pasa; con el MCP de RNC conectado, `getRule` comprobado para cada `RK-…` de arriba.
