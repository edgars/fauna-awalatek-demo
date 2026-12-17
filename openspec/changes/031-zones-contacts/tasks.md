# Tasks

## 1. Modelo de datos

- [ ] 1.1 Migración creando `zones_contact` con las columnas de `design.md` (tipos y nulidad); entidad/modelo en el ORM.
- [ ] 1.2 FK `companyId` → `CompaniesCompany`; test de integridad.
- [ ] 1.3 FK `userCreatedId` → `UsersUser`; test de integridad.

## 2. API

- [ ] 2.1 `GET /api/zones_contacts` paginado con búsquedapor `firstName`, `lastName`, `email`, `companyId`, `phone`; test de paginación.
- [ ] 2.2 `POST /api/zones_contacts` validando el cuerpo (obligatorios: `companyId`, `userCreatedId`); test rechazando un cuerpo inválido con `400`.
- [ ] 2.3 `GET /api/zones_contacts/:id`, `PUT /api/zones_contacts/:id`, `DELETE /api/zones_contacts/:id`; tests de cada verbo.

## 3. Pantallas

- [ ] 3.1 Página `/zones_contacts`: tabla con las columnas de lista (`firstName`, `lastName`, `email`, `companyId`, `phone`), búsqueda y paginación, botón *Nuevo*.
- [ ] 3.2 Formulario `/zones_contacts/new` con los campos en el orden de `design.md`; obligatorios con error inline.
- [ ] 3.3 Formulario `/zones_contacts/[id]/edit` prellenado, con guardar y eliminar (confirmación).
- [ ] 3.4 Select de `companyId` cargado desde `/api/companies_companies` mostrando `name`.
- [ ] 3.5 Select de `userCreatedId` cargado desde `/api/users_users` mostrando `username`.

## 4. Verificación

- [ ] 4.1 Un test por `#### Scenario:` de `specs/zones-contacts/spec.md`, todos en verde.
- [ ] 4.2 `openspec validate 031-zones-contacts --strict` pasa; con el MCP de RNC conectado, `getRule` comprobado para cada `RK-…` de arriba.
