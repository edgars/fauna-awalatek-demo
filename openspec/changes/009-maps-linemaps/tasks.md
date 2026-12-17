# Tasks

## 1. Modelo de datos

- [ ] 1.1 Migración creando `maps_linemap` con las columnas de `design.md` (tipos y nulidad); entidad/modelo en el ORM.
- [ ] 1.2 FK `ownerId` → `CompaniesCompany`; test de integridad.
- [ ] 1.3 FK `zoneId` → `MapsZonemap`; test de integridad.

## 2. API

- [ ] 2.1 `GET /api/maps_linemaps` paginado con búsquedapor `name`, `filename`, `altitudeMode`, `icon`, `snippet`; test de paginación.
- [ ] 2.2 `POST /api/maps_linemaps` validando el cuerpo (obligatorios: `line`, `color`); test rechazando un cuerpo inválido con `400`.
- [ ] 2.3 `GET /api/maps_linemaps/:id`, `PUT /api/maps_linemaps/:id`, `DELETE /api/maps_linemaps/:id`; tests de cada verbo.

## 3. Pantallas

- [ ] 3.1 Página `/maps_linemaps`: tabla con las columnas de lista (`name`, `filename`, `altitudeMode`, `icon`, `snippet`), búsqueda y paginación, botón *Nuevo*.
- [ ] 3.2 Formulario `/maps_linemaps/new` con los campos en el orden de `design.md`; obligatorios con error inline.
- [ ] 3.3 Formulario `/maps_linemaps/[id]/edit` prellenado, con guardar y eliminar (confirmación).
- [ ] 3.4 Select de `ownerId` cargado desde `/api/companies_companies` mostrando `name`.
- [ ] 3.5 Select de `zoneId` cargado desde `/api/maps_zonemaps` mostrando `name`.

## 4. Verificación

- [ ] 4.1 Un test por `#### Scenario:` de `specs/maps-linemaps/spec.md`, todos en verde.
- [ ] 4.2 `openspec validate 009-maps-linemaps --strict` pasa; con el MCP de RNC conectado, `getRule` comprobado para cada `RK-…` de arriba.
