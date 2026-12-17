# Tasks

## 1. Modelo de datos

- [ ] 1.1 Migración creando `maps_pointmap` con las columnas de `design.md` (tipos y nulidad); entidad/modelo en el ORM.
- [ ] 1.2 FK `ownerId` → `CompaniesCompany`; test de integridad.

## 2. API

- [ ] 2.1 `GET /api/maps_pointmaps` paginado con búsquedapor `name`, `filename`, `altitudeMode`, `icon`, `snippet`; test de paginación.
- [ ] 2.2 `POST /api/maps_pointmaps` validando el cuerpo (obligatorios: `point`); test rechazando un cuerpo inválido con `400`.
- [ ] 2.3 `GET /api/maps_pointmaps/:id`, `PUT /api/maps_pointmaps/:id`, `DELETE /api/maps_pointmaps/:id`; tests de cada verbo.

## 3. Pantallas

- [ ] 3.1 Página `/maps_pointmaps`: tabla con las columnas de lista (`name`, `filename`, `altitudeMode`, `icon`, `snippet`), búsqueda y paginación, botón *Nuevo*.
- [ ] 3.2 Formulario `/maps_pointmaps/new` con los campos en el orden de `design.md`; obligatorios con error inline.
- [ ] 3.3 Formulario `/maps_pointmaps/[id]/edit` prellenado, con guardar y eliminar (confirmación).
- [ ] 3.4 Select de `ownerId` cargado desde `/api/companies_companies` mostrando `name`.

## 4. Verificación

- [ ] 4.1 Un test por `#### Scenario:` de `specs/maps-pointmaps/spec.md`, todos en verde.
- [ ] 4.2 `openspec validate 008-maps-pointmaps --strict` pasa; con el MCP de RNC conectado, `getRule` comprobado para cada `RK-…` de arriba.
