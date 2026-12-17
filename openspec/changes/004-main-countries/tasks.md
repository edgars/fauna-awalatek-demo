# Tasks

## 1. Modelo de datos

- [ ] 1.1 Migración creando `main_country` con las columnas de `design.md` (tipos y nulidad); entidad/modelo en el ORM.

## 2. API

- [ ] 2.1 `GET /api/main_countries` paginado con búsquedapor `name`, `isoCode`, `slug`; test de paginación.
- [ ] 2.2 `POST /api/main_countries` validando el cuerpo (obligatorios: `name`, `isoCode`, `slug`); test rechazando un cuerpo inválido con `400`.
- [ ] 2.3 `GET /api/main_countries/:id`, `PUT /api/main_countries/:id`, `DELETE /api/main_countries/:id`; tests de cada verbo.

## 3. Pantallas

- [ ] 3.1 Página `/main_countries`: tabla con las columnas de lista (`name`, `isoCode`, `slug`), búsqueda y paginación, botón *Nuevo*.
- [ ] 3.2 Formulario `/main_countries/new` con los campos en el orden de `design.md`; obligatorios con error inline.
- [ ] 3.3 Formulario `/main_countries/[id]/edit` prellenado, con guardar y eliminar (confirmación).

## 4. Reglas de negocio

- [ ] 4.1 Enforce `RK-ca4b6f59deb9` — ISO Code must be unique; comentario `// RK-ca4b6f59deb9` en el punto del código donde rige la regla.

## 5. Verificación

- [ ] 5.1 Un test por `#### Scenario:` de `specs/main-countries/spec.md`, todos en verde.
- [ ] 5.2 `openspec validate 004-main-countries --strict` pasa; con el MCP de RNC conectado, `getRule` comprobado para cada `RK-…` de arriba.
