# Tasks

## 1. Modelo de datos

- [ ] 1.1 Migración creando `users_user` con las columnas de `design.md` (tipos y nulidad); entidad/modelo en el ORM.

## 2. API

- [ ] 2.1 `GET /api/users_users` paginado con búsquedapor `username`, `firstName`, `lastName`, `email`; test de paginación.
- [ ] 2.2 `POST /api/users_users` validando el cuerpo (obligatorios: `username`, `email`, `companies`, `dateJoined`); test rechazando un cuerpo inválido con `400`.
- [ ] 2.3 `GET /api/users_users/:id`, `PUT /api/users_users/:id`, `DELETE /api/users_users/:id`; tests de cada verbo.
- [ ] 2.4 El servidor rellena las columnas obligatorias fuera del formulario: `password` (ruta, sesión, derivación, fecha/hora) — nunca exigidas al cliente.

## 3. Pantallas

- [ ] 3.1 Página `/users_users`: tabla con las columnas de lista (`username`, `firstName`, `lastName`, `email`), búsqueda y paginación, botón *Nuevo*.
- [ ] 3.2 Formulario `/users_users/new` con los campos en el orden de `design.md`; obligatorios con error inline.
- [ ] 3.3 Formulario `/users_users/[id]/edit` prellenado, con guardar y eliminar (confirmación).

## 4. Reglas de negocio

- [ ] 4.1 Enforce `RK-d7e39dcc3424` — Username is derived on save when NOT id; comentario `// RK-d7e39dcc3424` en el punto del código donde rige la regla. **(CONFIRMAR** — leer el cuerpo de `User.generate_username(email)` vía MCP `getSourceFile` antes de implementar)

## 5. Verificación

- [ ] 5.1 Un test por `#### Scenario:` de `specs/users-users/spec.md`, todos en verde.
- [ ] 5.2 `openspec validate 028-users-users --strict` pasa; con el MCP de RNC conectado, `getRule` comprobado para cada `RK-…` de arriba.
