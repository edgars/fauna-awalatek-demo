# Tasks

## 1. Modelo de datos

- [ ] 1.1 Migración creando `main_state` con las columnas de `design.md` (tipos y nulidad); entidad/modelo en el ORM.
- [ ] 1.2 FK `countryId` → `MainCountry`; test de integridad.

## 2. API

- [ ] 2.1 `GET /api/main_states` paginado con búsquedapor `name`, `daneCode`, `geonamesCode`, `countryId`, `slug`; test de paginación.
- [ ] 2.2 `POST /api/main_states` validando el cuerpo (obligatorios: `name`, `daneCode`, `countryId`, `slug`); test rechazando un cuerpo inválido con `400`.
- [ ] 2.3 `GET /api/main_states/:id`, `PUT /api/main_states/:id`, `DELETE /api/main_states/:id`; tests de cada verbo.

## 3. Pantallas

- [ ] 3.1 Página `/main_states`: tabla con las columnas de lista (`name`, `daneCode`, `geonamesCode`, `countryId`, `slug`), búsqueda y paginación, botón *Nuevo*.
- [ ] 3.2 Formulario `/main_states/new` con los campos en el orden de `design.md`; obligatorios con error inline.
- [ ] 3.3 Formulario `/main_states/[id]/edit` prellenado, con guardar y eliminar (confirmación).
- [ ] 3.4 Select de `countryId` cargado desde `/api/main_countries` mostrando `name`.

## 4. Verificación

- [ ] 4.1 Un test por `#### Scenario:` de `specs/main-states/spec.md`, todos en verde.
- [ ] 4.2 `openspec validate 005-main-states --strict` pasa; con el MCP de RNC conectado, `getRule` comprobado para cada `RK-…` de arriba.
