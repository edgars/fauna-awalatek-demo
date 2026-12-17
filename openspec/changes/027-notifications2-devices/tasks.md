# Tasks

## 1. Modelo de datos

- [ ] 1.1 Migración creando `notifications2_device` con las columnas de `design.md` (tipos y nulidad); entidad/modelo en el ORM.
- [ ] 1.2 FK `userCreatedId` → `UsersUser`; test de integridad.

## 2. API

- [ ] 2.1 `GET /api/notifications2_devices` paginado con búsquedapor `userCreatedId`, `deviceToken`, `deviceType`; test de paginación.
- [ ] 2.2 `POST /api/notifications2_devices` validando el cuerpo (obligatorios: `userCreatedId`, `deviceToken`, `deviceType`); test rechazando un cuerpo inválido con `400`.
- [ ] 2.3 `GET /api/notifications2_devices/:id`, `PUT /api/notifications2_devices/:id`, `DELETE /api/notifications2_devices/:id`; tests de cada verbo.

## 3. Pantallas

- [ ] 3.1 Página `/notifications2_devices`: tabla con las columnas de lista (`userCreatedId`, `deviceToken`, `deviceType`), búsqueda y paginación, botón *Nuevo*.
- [ ] 3.2 Formulario `/notifications2_devices/new` con los campos en el orden de `design.md`; obligatorios con error inline.
- [ ] 3.3 Formulario `/notifications2_devices/[id]/edit` prellenado, con guardar y eliminar (confirmación).
- [ ] 3.4 Select de `userCreatedId` cargado desde `/api/users_users` mostrando `username`.

## 4. Reglas de negocio

- [ ] 4.1 Enforce `RK-303a992b05a7` — Device token must be unique; comentario `// RK-303a992b05a7` en el punto del código donde rige la regla.

## 5. Verificación

- [ ] 5.1 Un test por `#### Scenario:` de `specs/notifications2-devices/spec.md`, todos en verde.
- [ ] 5.2 `openspec validate 027-notifications2-devices --strict` pasa; con el MCP de RNC conectado, `getRule` comprobado para cada `RK-…` de arriba.
