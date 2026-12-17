# Tasks

## 1. Modelo de datos

- [ ] 1.1 Migración creando `main_emergencytypes` con las columnas de `design.md` (tipos y nulidad); entidad/modelo en el ORM.

## 2. API

- [ ] 2.1 `GET /api/main_emergencytypes` paginado con búsquedapor `name`, `icon`, `market`, `area1`, `area2`; test de paginación.
- [ ] 2.2 `POST /api/main_emergencytypes` validando el cuerpo (obligatorios: `name`, `icon`, `market`, `area1`, `area2`, `area3`, `markerColor`); test rechazando un cuerpo inválido con `400`.
- [ ] 2.3 `GET /api/main_emergencytypes/:id`, `PUT /api/main_emergencytypes/:id`, `DELETE /api/main_emergencytypes/:id`; tests de cada verbo.

## 3. Pantallas

- [ ] 3.1 Página `/main_emergencytypes`: tabla con las columnas de lista (`name`, `icon`, `market`, `area1`, `area2`), búsqueda y paginación, botón *Nuevo*.
- [ ] 3.2 Formulario `/main_emergencytypes/new` con los campos en el orden de `design.md`; obligatorios con error inline.
- [ ] 3.3 Formulario `/main_emergencytypes/[id]/edit` prellenado, con guardar y eliminar (confirmación).

## 4. Verificación

- [ ] 4.1 Un test por `#### Scenario:` de `specs/main-emergencytypes/spec.md`, todos en verde.
- [ ] 4.2 `openspec validate 003-main-emergencytypes --strict` pasa; con el MCP de RNC conectado, `getRule` comprobado para cada `RK-…` de arriba.
