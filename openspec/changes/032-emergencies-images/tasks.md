# Tasks

## 1. Modelo de datos

- [ ] 1.1 Migración creando `emergencies_image` con las columnas de `design.md` (tipos y nulidad); entidad/modelo en el ORM.
- [ ] 1.2 FK `modelId` → `EmergenciesMultiimage`; test de integridad.
- [ ] 1.3 FK `userCreatedId` → `UsersUser`; test de integridad.

## 2. API

- [ ] 2.1 `GET /api/emergencies_images` paginado con búsquedapor `name`, `modelId`, `thumbnail`, `userCreatedId`, `width`; test de paginación.
- [ ] 2.2 `POST /api/emergencies_images` validando el cuerpo (obligatorios: `modelId`, `userCreatedId`, `width`, `height`); test rechazando un cuerpo inválido con `400`.
- [ ] 2.3 `GET /api/emergencies_images/:id`, `PUT /api/emergencies_images/:id`, `DELETE /api/emergencies_images/:id`; tests de cada verbo.

## 3. Pantallas

- [ ] 3.1 Página `/emergencies_images`: tabla con las columnas de lista (`name`, `modelId`, `thumbnail`, `userCreatedId`, `width`), búsqueda y paginación, botón *Nuevo*.
- [ ] 3.2 Formulario `/emergencies_images/new` con los campos en el orden de `design.md`; obligatorios con error inline.
- [ ] 3.3 Formulario `/emergencies_images/[id]/edit` prellenado, con guardar y eliminar (confirmación).
- [ ] 3.4 Select de `modelId` cargado desde `/api/emergencies_multiimages` mostrando `name`.
- [ ] 3.5 Select de `userCreatedId` cargado desde `/api/users_users` mostrando `username`.

## 4. Reglas de negocio

- [ ] 4.1 Enforce `RK-339f49ce3eaf` — Send update emergency images (after save of Imagen); comentario `// RK-339f49ce3eaf` en el punto del código donde rige la regla. **(NEEDS REVIEW** — leer el fuente legado vía MCP `getSourceFile`; dejar `// TODO(review): RK-339f49ce3eaf`)

## 5. Verificación

- [ ] 5.1 Un test por `#### Scenario:` de `specs/emergencies-images/spec.md`, todos en verde.
- [ ] 5.2 `openspec validate 032-emergencies-images --strict` pasa; con el MCP de RNC conectado, `getRule` comprobado para cada `RK-…` de arriba.
