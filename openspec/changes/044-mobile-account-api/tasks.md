# Tasks

## 1. Registro

- [ ] 1.1 `POST /api/main/register/` público (añadido a la lista de rutas públicas de `middleware.ts` de 035); valida email y contraseña; `// TODO(review)` sobre los campos del cuerpo hasta que la Preparar los confirme. Verificación: test de registro nuevo.
- [ ] 1.2 Comprobación de email existente en `app/api/main/register/route.ts` → `409` "Ya existe un usuario con este correo o nombre de usuario". Verificación: test de email ya registrado.
- [ ] 1.3 RK-d7e39dcc3424: el handler crea con `createUser` de 035, que llama a `deriveUsername` (comentario `// RK-d7e39dcc3424` en `lib/auth/username.ts`; en el handler, comentario `// RK-d7e39dcc3424: username derivado en createUser`). Verificación: test de username ocupado.

## 2. Usuario actual y consulta

- [ ] 2.1 `GET /api/main/current/` con `requireApiUser` y `toPublicUser`. Verificación: tests con y sin token.
- [ ] 2.2 `GET /api/main/user/[username]/` autenticado; `404` si no existe. Verificación: tests ver otro usuario y username inexistente.

## 3. Edición y eliminación del propio usuario

- [ ] 3.1 RK-cadf2748d6bb: `PUT`/`PATCH`/`DELETE` de `app/api/main/user/[username]/route.ts` llaman a `assertSelf` (comentario `// RK-cadf2748d6bb` en la llamada). Verificación: tests editar y eliminar a otro usuario.
- [ ] 3.2 `PUT`/`PATCH` toman solo `firstName`, `lastName`, `avatar` (lista blanca). Verificación: tests editar el propio perfil e intentar cambiar otros campos.
- [ ] 3.3 `lib/uploads/avatar.ts`: guarda la imagen en el volumen de uploads bajo `users/` y devuelve la ruta; la respuesta da la URL absoluta. Verificación: test que sube una imagen y la lee por la URL.
- [ ] 3.4 `DELETE` borra el usuario (cascada de `user_created` y de `auth_refresh_token`/`auth_session`). Verificación: test eliminar la propia cuenta y refresh posterior rechazado.

## 4. Verificación

- [ ] 4.1 Un test por `#### Scenario:` de `specs/mobile-account-api/spec.md`, todos en verde.
- [ ] 4.2 `openspec validate 044-mobile-account-api --strict` pasa; con el MCP de RNC conectado, `getRule` comprobado para cada `RK-…` de arriba.
