# Tasks

## 1. Modelo de datos

- [ ] 1.1 Migración creando `pecs_page` con las columnas de `design.md` (tipos y nulidad); entidad/modelo en el ORM.
- [ ] 1.2 FK `companyId` → `CompaniesCompany`; test de integridad.

## 2. API

- [ ] 2.1 `GET /api/pecs_pages` paginado con búsquedapor `title`, `subtitle`, `companyId`, `content`, `moreInformation`; test de paginación.
- [ ] 2.2 `POST /api/pecs_pages` validando el cuerpo (obligatorios: `title`, `companyId`, `template`); test rechazando un cuerpo inválido con `400`.
- [ ] 2.3 `GET /api/pecs_pages/:id`, `PUT /api/pecs_pages/:id`, `DELETE /api/pecs_pages/:id`; tests de cada verbo.
- [ ] 2.4 El servidor rellena las columnas obligatorias fuera del formulario: `created` (ruta, sesión, derivación, fecha/hora) — nunca exigidas al cliente.

## 3. Pantallas

- [ ] 3.1 Página `/pecs_pages`: tabla con las columnas de lista (`title`, `subtitle`, `companyId`, `content`, `moreInformation`), búsqueda y paginación, botón *Nuevo*.
- [ ] 3.2 Formulario `/pecs_pages/new` con los campos en el orden de `design.md`; obligatorios con error inline.
- [ ] 3.3 Formulario `/pecs_pages/[id]/edit` prellenado, con guardar y eliminar (confirmación).
- [ ] 3.4 Select de `companyId` cargado desde `/api/companies_companies` mostrando `name`.

## 4. Verificación

- [ ] 4.1 Un test por `#### Scenario:` de `specs/pecs-pages/spec.md`, todos en verde.
- [ ] 4.2 `openspec validate 024-pecs-pages --strict` pasa; con el MCP de RNC conectado, `getRule` comprobado para cada `RK-…` de arriba.
