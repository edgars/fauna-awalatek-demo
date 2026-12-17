# Tasks

## 1. Modelo de datos

- [ ] 1.1 Migración creando `companies_category` con las columnas de `design.md` (tipos y nulidad); entidad/modelo en el ORM.
- [ ] 1.2 FK `typeId` → `CompaniesCategorytype`; test de integridad.
- [ ] 1.3 FK `companyId` → `CompaniesCompany`; test de integridad.

## 2. API

- [ ] 2.1 `GET /api/companies_categories` paginado con búsquedapor `name`, `typeId`, `companyId`, `zones`, `icon`; test de paginación.
- [ ] 2.2 `POST /api/companies_categories` validando el cuerpo (obligatorios: `name`); test rechazando un cuerpo inválido con `400`.
- [ ] 2.3 `GET /api/companies_categories/:id`, `PUT /api/companies_categories/:id`, `DELETE /api/companies_categories/:id`; tests de cada verbo.

## 3. Pantallas

- [ ] 3.1 Página `/companies_categories`: tabla con las columnas de lista (`name`, `typeId`, `companyId`, `zones`, `icon`), búsqueda y paginación, botón *Nuevo*.
- [ ] 3.2 Formulario `/companies_categories/new` con los campos en el orden de `design.md`; obligatorios con error inline.
- [ ] 3.3 Formulario `/companies_categories/[id]/edit` prellenado, con guardar y eliminar (confirmación).
- [ ] 3.4 Select de `typeId` cargado desde `/api/companies_categorytypes` mostrando `name`.
- [ ] 3.5 Select de `companyId` cargado desde `/api/companies_companies` mostrando `name`.

## 4. Verificación

- [ ] 4.1 Un test por `#### Scenario:` de `specs/companies-categories/spec.md`, todos en verde.
- [ ] 4.2 `openspec validate 019-companies-categories --strict` pasa; con el MCP de RNC conectado, `getRule` comprobado para cada `RK-…` de arriba.
