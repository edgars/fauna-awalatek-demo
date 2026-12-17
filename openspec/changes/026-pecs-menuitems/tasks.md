# Tasks

## 1. Modelo de datos

- [ ] 1.1 Migración creando `pecs_menuitem` con las columnas de `design.md` (tipos y nulidad); entidad/modelo en el ORM.
- [ ] 1.2 FK `pageId` → `PecsPage`; test de integridad.
- [ ] 1.3 FK `menuId` → `PecsMenu`; test de integridad.

## 2. API

- [ ] 2.1 `GET /api/pecs_menuitems` paginado con búsquedapor `title`, `video`, `pageId`, `menuId`, `parentId`; test de paginación.
- [ ] 2.2 `POST /api/pecs_menuitems` validando el cuerpo (obligatorios: `title`); test rechazando un cuerpo inválido con `400`.
- [ ] 2.3 `GET /api/pecs_menuitems/:id`, `PUT /api/pecs_menuitems/:id`, `DELETE /api/pecs_menuitems/:id`; tests de cada verbo.

## 3. Pantallas

- [ ] 3.1 Página `/pecs_menuitems`: tabla con las columnas de lista (`title`, `video`, `pageId`, `menuId`, `parentId`), búsqueda y paginación, botón *Nuevo*.
- [ ] 3.2 Formulario `/pecs_menuitems/new` con los campos en el orden de `design.md`; obligatorios con error inline.
- [ ] 3.3 Formulario `/pecs_menuitems/[id]/edit` prellenado, con guardar y eliminar (confirmación).
- [ ] 3.4 Select de `pageId` cargado desde `/api/pecs_pages` mostrando `title`.
- [ ] 3.5 Select de `menuId` cargado desde `/api/pecs_menus` mostrando `name`.

## 4. Reglas de negocio

- [ ] 4.1 Enforce `RK-00b805cd0929` — Deletes files on `post_delete` (after delete of Menu item); comentario `// RK-00b805cd0929` en el punto del código donde rige la regla.

## 5. Verificación

- [ ] 5.1 Un test por `#### Scenario:` de `specs/pecs-menuitems/spec.md`, todos en verde.
- [ ] 5.2 `openspec validate 026-pecs-menuitems --strict` pasa; con el MCP de RNC conectado, `getRule` comprobado para cada `RK-…` de arriba.
