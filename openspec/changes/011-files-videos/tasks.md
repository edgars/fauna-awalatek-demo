# Tasks

## 1. Modelo de datos

- [ ] 1.1 Migración creando `files_video` con las columnas de `design.md` (tipos y nulidad); entidad/modelo en el ORM.
- [ ] 1.2 FK `companyId` → `CompaniesCompany`; test de integridad.

## 2. API

- [ ] 2.1 `GET /api/files_videos` paginado con búsquedapor `title`, `companyId`, `file`, `thumbnails`, `tags`; test de paginación.
- [ ] 2.2 `POST /api/files_videos` validando el cuerpo (obligatorios: `companyId`, `file`); test rechazando un cuerpo inválido con `400`.
- [ ] 2.3 `GET /api/files_videos/:id`, `PUT /api/files_videos/:id`, `DELETE /api/files_videos/:id`; tests de cada verbo.
- [ ] 2.4 El servidor rellena las columnas obligatorias fuera del formulario: `created`, `updated` (ruta, sesión, derivación, fecha/hora) — nunca exigidas al cliente.

## 3. Pantallas

- [ ] 3.1 Página `/files_videos`: tabla con las columnas de lista (`title`, `companyId`, `file`, `thumbnails`, `tags`), búsqueda y paginación, botón *Nuevo*.
- [ ] 3.2 Formulario `/files_videos/new` con los campos en el orden de `design.md`; obligatorios con error inline.
- [ ] 3.3 Formulario `/files_videos/[id]/edit` prellenado, con guardar y eliminar (confirmación).
- [ ] 3.4 Select de `companyId` cargado desde `/api/companies_companies` mostrando `name`.

## 4. Reglas de negocio

- [ ] 4.1 Enforce `RK-d8888fc0481c` — Deletes files on `post_delete` (after delete of Video); comentario `// RK-d8888fc0481c` en el punto del código donde rige la regla.

## 5. Verificación

- [ ] 5.1 Un test por `#### Scenario:` de `specs/files-videos/spec.md`, todos en verde.
- [ ] 5.2 `openspec validate 011-files-videos --strict` pasa; con el MCP de RNC conectado, `getRule` comprobado para cada `RK-…` de arriba.
