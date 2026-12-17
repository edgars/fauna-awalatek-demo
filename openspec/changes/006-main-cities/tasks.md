# Tasks

## 1. Modelo de datos

- [ ] 1.1 Migración creando `main_city` con las columnas de `design.md` (tipos y nulidad); entidad/modelo en el ORM.
- [ ] 1.2 FK `stateId` → `MainState`; test de integridad.

## 2. API

- [ ] 2.1 `GET /api/main_cities` paginado con búsquedapor `name`, `daneCode`, `stateId`, `slug`, `geoLocation`; test de paginación.
- [ ] 2.2 `POST /api/main_cities` validando el cuerpo (obligatorios: `name`, `daneCode`, `stateId`, `slug`); test rechazando un cuerpo inválido con `400`.
- [ ] 2.3 `GET /api/main_cities/:id`, `PUT /api/main_cities/:id`, `DELETE /api/main_cities/:id`; tests de cada verbo.

## 3. Pantallas

- [ ] 3.1 Página `/main_cities`: tabla con las columnas de lista (`name`, `daneCode`, `stateId`, `slug`, `geoLocation`), búsqueda y paginación, botón *Nuevo*.
- [ ] 3.2 Formulario `/main_cities/new` con los campos en el orden de `design.md`; obligatorios con error inline.
- [ ] 3.3 Formulario `/main_cities/[id]/edit` prellenado, con guardar y eliminar (confirmación).
- [ ] 3.4 Select de `stateId` cargado desde `/api/main_states` mostrando `name`.

## 4. Verificación

- [ ] 4.1 Un test por `#### Scenario:` de `specs/main-cities/spec.md`, todos en verde.
- [ ] 4.2 `openspec validate 006-main-cities --strict` pasa; con el MCP de RNC conectado, `getRule` comprobado para cada `RK-…` de arriba.
