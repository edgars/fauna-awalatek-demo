# Tasks

## 1. Modelo de datos

- [ ] 1.1 Migración creando `companies_categorytype` con las columnas de `design.md` (tipos y nulidad); entidad/modelo en el ORM.

## 2. API

- [ ] 2.1 `GET /api/companies_categorytypes` paginado con búsquedapor `name`; test de paginación.
- [ ] 2.2 `POST /api/companies_categorytypes` validando el cuerpo (obligatorios: `name`); test rechazando un cuerpo inválido con `400`.
- [ ] 2.3 `GET /api/companies_categorytypes/:id`, `PUT /api/companies_categorytypes/:id`, `DELETE /api/companies_categorytypes/:id`; tests de cada verbo.

## 3. Pantallas

- [ ] 3.1 Página `/companies_categorytypes`: tabla con las columnas de lista (`name`), búsqueda y paginación, botón *Nuevo*.
- [ ] 3.2 Formulario `/companies_categorytypes/new` con los campos en el orden de `design.md`; obligatorios con error inline.
- [ ] 3.3 Formulario `/companies_categorytypes/[id]/edit` prellenado, con guardar y eliminar (confirmación).

## 4. Verificación

- [ ] 4.1 Un test por `#### Scenario:` de `specs/companies-categorytypes/spec.md`, todos en verde.
- [ ] 4.2 `openspec validate 018-companies-categorytypes --strict` pasa; con el MCP de RNC conectado, `getRule` comprobado para cada `RK-…` de arriba.
