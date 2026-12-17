# Tasks

## 1. Modelo de datos

- [ ] 1.1 Migración creando `zones_zone` con las columnas de `design.md` (tipos y nulidad); entidad/modelo en el ORM.

## 2. API

- [ ] 2.1 `GET /api/zones_zones` paginado con búsquedapor `name`; test de paginación.
- [ ] 2.2 `POST /api/zones_zones` validando el cuerpo (obligatorios: ninguno); test rechazando un cuerpo inválido con `400`.
- [ ] 2.3 `GET /api/zones_zones/:id`, `PUT /api/zones_zones/:id`, `DELETE /api/zones_zones/:id`; tests de cada verbo.

## 3. Pantallas

- [ ] 3.1 Página `/zones_zones`: tabla con las columnas de lista (`name`), búsqueda y paginación, botón *Nuevo*.
- [ ] 3.2 Formulario `/zones_zones/new` con los campos en el orden de `design.md`; obligatorios con error inline.
- [ ] 3.3 Formulario `/zones_zones/[id]/edit` prellenado, con guardar y eliminar (confirmación).

## 4. Verificación

- [ ] 4.1 Un test por `#### Scenario:` de `specs/zones-zones/spec.md`, todos en verde.
- [ ] 4.2 `openspec validate 030-zones-zones --strict` pasa; con el MCP de RNC conectado, `getRule` comprobado para cada `RK-…` de arriba.
