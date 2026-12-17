# Tasks

## 1. Modelo de datos

- [ ] 1.1 Migración creando `maps_zonemap` con las columnas de `design.md` (tipos y nulidad); entidad/modelo en el ORM.
- [ ] 1.2 FK `ownerId` → `CompaniesCompany`; test de integridad.

## 2. API

- [ ] 2.1 `GET /api/maps_zonemaps` paginado con búsquedapor `name`, `filename`, `altitudeMode`, `icon`, `snippet`; test de paginación.
- [ ] 2.2 `POST /api/maps_zonemaps` validando el cuerpo (obligatorios: `mpoly`, `borderColor`, `opacity`); test rechazando un cuerpo inválido con `400`.
- [ ] 2.3 `GET /api/maps_zonemaps/:id`, `PUT /api/maps_zonemaps/:id`, `DELETE /api/maps_zonemaps/:id`; tests de cada verbo.

## 3. Pantallas

- [ ] 3.1 Página `/maps_zonemaps`: tabla con las columnas de lista (`name`, `filename`, `altitudeMode`, `icon`, `snippet`), búsqueda y paginación, botón *Nuevo*.
- [ ] 3.2 Formulario `/maps_zonemaps/new` con los campos en el orden de `design.md`; obligatorios con error inline.
- [ ] 3.3 Formulario `/maps_zonemaps/[id]/edit` prellenado, con guardar y eliminar (confirmación).
- [ ] 3.4 Select de `ownerId` cargado desde `/api/companies_companies` mostrando `name`.

## 4. Reglas de negocio

- [ ] 4.1 Enforce `RK-834514cda0c0` — Opacity must be at least 0.0; comentario `// RK-834514cda0c0` en el punto del código donde rige la regla.
- [ ] 4.2 Enforce `RK-4cf67e927d9b` — Opacity must be at most 1.0; comentario `// RK-4cf67e927d9b` en el punto del código donde rige la regla.

## 5. Verificación

- [ ] 5.1 Un test por `#### Scenario:` de `specs/maps-zonemaps/spec.md`, todos en verde.
- [ ] 5.2 `openspec validate 007-maps-zonemaps --strict` pasa; con el MCP de RNC conectado, `getRule` comprobado para cada `RK-…` de arriba.
