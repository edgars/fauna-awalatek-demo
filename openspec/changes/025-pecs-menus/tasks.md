# Tasks

## 1. Modelo de datos

- [ ] 1.1 Migración creando `pecs_menu` con las columnas de `design.md` (tipos y nulidad); entidad/modelo en el ORM.
- [ ] 1.2 FK `companyId` → `CompaniesCompany`; test de integridad.

## 2. API

- [ ] 2.1 `GET /api/pecs_menus` paginado con búsquedapor `name`, `companyId`; test de paginación.
- [ ] 2.2 `POST /api/pecs_menus` validando el cuerpo (obligatorios: `name`, `companyId`); test rechazando un cuerpo inválido con `400`.
- [ ] 2.3 `GET /api/pecs_menus/:id`, `PUT /api/pecs_menus/:id`, `DELETE /api/pecs_menus/:id`; tests de cada verbo.

## 3. Pantallas

- [ ] 3.1 Página `/pecs_menus`: tabla con las columnas de lista (`name`, `companyId`), búsqueda y paginación, botón *Nuevo*.
- [ ] 3.2 Formulario `/pecs_menus/new` con los campos en el orden de `design.md`; obligatorios con error inline.
- [ ] 3.3 Formulario `/pecs_menus/[id]/edit` prellenado, con guardar y eliminar (confirmación).
- [ ] 3.4 Select de `companyId` cargado desde `/api/companies_companies` mostrando `name`.

## 4. Verificación

- [ ] 4.1 Un test por `#### Scenario:` de `specs/pecs-menus/spec.md`, todos en verde.
- [ ] 4.2 `openspec validate 025-pecs-menus --strict` pasa; con el MCP de RNC conectado, `getRule` comprobado para cada `RK-…` de arriba.
