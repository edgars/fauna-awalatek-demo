# Tasks

## 1. Modelo de datos

- [ ] 1.1 Migración creando `companies_incident` con las columnas de `design.md` (tipos y nulidad); entidad/modelo en el ORM.
- [ ] 1.2 FK `companyId` → `CompaniesCompany`; test de integridad.
- [ ] 1.3 FK `mainEmergencyId` → `MainEmergencytypes`; test de integridad.

## 2. API

- [ ] 2.1 `GET /api/companies_incidents` paginado con búsquedapor `title`, `companyId`, `emergencyTypes`, `mainEmergencyId`, `order`; test de paginación.
- [ ] 2.2 `POST /api/companies_incidents` validando el cuerpo (obligatorios: `title`, `companyId`, `order`); test rechazando un cuerpo inválido con `400`.
- [ ] 2.3 `GET /api/companies_incidents/:id`, `PUT /api/companies_incidents/:id`, `DELETE /api/companies_incidents/:id`; tests de cada verbo.

## 3. Pantallas

- [ ] 3.1 Página `/companies_incidents`: tabla con las columnas de lista (`title`, `companyId`, `emergencyTypes`, `mainEmergencyId`, `order`), búsqueda y paginación, botón *Nuevo*.
- [ ] 3.2 Formulario `/companies_incidents/new` con los campos en el orden de `design.md`; obligatorios con error inline.
- [ ] 3.3 Formulario `/companies_incidents/[id]/edit` prellenado, con guardar y eliminar (confirmación).
- [ ] 3.4 Select de `companyId` cargado desde `/api/companies_companies` mostrando `name`.
- [ ] 3.5 Select de `mainEmergencyId` cargado desde `/api/main_emergencytypes` mostrando `name`.

## 4. Verificación

- [ ] 4.1 Un test por `#### Scenario:` de `specs/companies-incidents/spec.md`, todos en verde.
- [ ] 4.2 `openspec validate 020-companies-incidents --strict` pasa; con el MCP de RNC conectado, `getRule` comprobado para cada `RK-…` de arriba.
