# Tasks

## 1. Modelo de datos

- [ ] 1.1 Migración creando `main_configuration` con las columnas de `design.md` (tipos y nulidad); entidad/modelo en el ORM.

## 2. API

- [ ] 2.1 `GET /api/main_configurations` paginado con búsquedapor `key`, `value`; test de paginación.
- [ ] 2.2 `POST /api/main_configurations` validando el cuerpo (obligatorios: `key`, `value`); test rechazando un cuerpo inválido con `400`.
- [ ] 2.3 `GET /api/main_configurations/:id`, `PUT /api/main_configurations/:id`, `DELETE /api/main_configurations/:id`; tests de cada verbo.

## 3. Pantallas

- [ ] 3.1 Página `/main_configurations`: tabla con las columnas de lista (`key`, `value`), búsqueda y paginación, botón *Nuevo*.
- [ ] 3.2 Formulario `/main_configurations/new` con los campos en el orden de `design.md`; obligatorios con error inline.
- [ ] 3.3 Formulario `/main_configurations/[id]/edit` prellenado, con guardar y eliminar (confirmación).

## 4. Verificación

- [ ] 4.1 Un test por `#### Scenario:` de `specs/main-configurations/spec.md`, todos en verde.
- [ ] 4.2 `openspec validate 002-main-configurations --strict` pasa; con el MCP de RNC conectado, `getRule` comprobado para cada `RK-…` de arriba.
