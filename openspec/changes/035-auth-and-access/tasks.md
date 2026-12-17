# Tasks

## 1. Modelo de datos

- [ ] 1.1 Modelo Prisma `UsersUser` (`users_user`) con las columnas y defaults de la tabla de `design.md`, `email` y `username` `@unique`, sin `companies`; migración aplicada. Verificación: `npx prisma migrate dev` sin error y test que crea un usuario y comprueba los defaults.
- [ ] 1.2 Modelos `AuthGroup` (`auth_group`, `name` único) y `UsersUserGroup` (`users_user_groups`, FKs CASCADE, único por par); la migración inserta "Administrador de Empresa" y "admin". Verificación: test sobre base vacía migrada que lista los dos grupos.
- [ ] 1.3 Modelos `AuthSession` (`auth_session`) y `AuthRefreshToken` (`auth_refresh_token`, `jti` único, `blacklistedAt` nulo) según `design.md`. Verificación: migración aplicada y test de inserción/borrado en cascada al borrar el usuario.
- [ ] 1.4 La M2M `users_user_companies` no se crea aquí (queda en 028). Verificación: revisión del SQL de la migración de esta change, sin `users_user_companies`.

## 2. Servicios de cuenta

- [ ] 2.1 `lib/auth/password.ts` con `hashPassword`/`verifyPassword` (`@node-rs/argon2`, argon2id). Verificación: test que el hash no es el texto y que verifica bien y mal.
- [ ] 2.2 RK-d7e39dcc3424: `lib/auth/username.ts#deriveUsername(email)` con comentario `// RK-d7e39dcc3424` en el bucle que añade el dígito; llamado solo en `createUser`. Verificación: tests de username libre, ocupado (`ana` → `ana<d>`) y edición sin cambio.
- [ ] 2.3 RK-41e4971eabe4: `lib/auth/users.ts#assertEmailAvailable` con comentario `// RK-41e4971eabe4`, usado por `createUser` y `updateUser`, mensaje "A user with that email already exists.". Verificación: test de email repetido.
- [ ] 2.4 `lib/auth/users.ts#toPublicUser` que nunca incluye `password`; todas las respuestas de usuario pasan por ella. Verificación: test que serializa un usuario y no ve `password`.
- [ ] 2.5 RK-cadf2748d6bb: `lib/auth/guards.ts#assertSelf(target, authUser)` con comentario `// RK-cadf2748d6bb` y `// TODO(review): RK-cadf2748d6bb` (contexto a confirmar), mensaje "Invalid operation". Verificación: tests mismo/distinto usuario.
- [ ] 2.6 RK-5981af974822: `lib/auth/validators.ts#assertPasswordsMatch` con comentario `// RK-5981af974822` y `// TODO(review): RK-5981af974822`, mensaje "Passwords don't match". Verificación: test de confirmación distinta.
- [ ] 2.7 `scripts/create-superuser.ts` (`npm run create-superuser`) que crea el usuario con `isStaff`/`isSuperuser` usando 2.1-2.3. Verificación: ejecutar el script en una base de prueba y entrar por `/auth`.

## 3. Sesión web y guarda

- [ ] 3.1 `lib/auth/session.ts`: crear sesión (token opaco en cookie `httpOnly`, hash en `auth_session`, expiración `SESSION_TTL`), leer y destruir. Verificación: test de ida y vuelta y de sesión expirada.
- [ ] 3.2 `lib/auth/guards.ts#requireUser`, `requireStaff` y `requireApiUser(req)` (cookie o `Bearer`); sin credencial `401`, sin personal `403`. Verificación: tests de los tres casos.
- [ ] 3.3 `middleware.ts` que redirige a `/auth?next=` sin cookie, excepto la lista de rutas públicas de `design.md`; layout del grupo autenticado llamando a `requireUser()` y el del grupo "Administración" a `requireStaff()`. Verificación: test e2e de pantalla protegida sin sesión.
- [ ] 3.4 Variables `AUTH_SECRET`, `SESSION_TTL`, `JWT_ACCESS_TTL`, `JWT_REFRESH_TTL` en `.env.example`. Verificación: revisión manual del archivo.

## 4. Login y logout web

- [ ] 4.1 Página `/auth` (shadcn/ui `form`, `input`, `button`) con email y contraseña; acción de servidor que autentica por `email`. Verificación: test e2e de login correcto.
- [ ] 4.2 RK-44f00407de5a: en la acción de login (`app/auth/actions.ts`), comentario `// RK-44f00407de5a` donde se comprueba grupo "Administrador de Empresa" o `isStaff`/`isSuperuser` (D-05); mensaje "No tienes acceso a esta sección." sin crear sesión. Verificación: test de usuario sin acceso.
- [ ] 4.3 RK-ec0f561f4dbd: en la misma acción, comentario `// RK-ec0f561f4dbd` donde falla la verificación (email inexistente, contraseña errónea o `isActive = false`); mensaje "Usuario o contraseña inválidos.". Verificación: test de credenciales erróneas.
- [ ] 4.4 `lastLogin` actualizado en login correcto. Verificación: test.
- [ ] 4.5 `/auth/logout` destruye la sesión y redirige a `/auth`. Verificación: test e2e.

## 5. JWT del app móvil

- [ ] 5.1 `lib/auth/jwt.ts` con `jose` (HS256, `AUTH_SECRET`): emitir access y refresh (`jti` registrado en `auth_refresh_token`), verificar. Verificación: test de emisión/verificación y de expiración.
- [ ] 5.2 `POST /api/main/login/` con RK-92b568055324 (comentario `// RK-92b568055324` en el rechazo por credenciales, "Invalid credentials") y RK-d86c9b8f4409 (comentario `// RK-d86c9b8f4409` + `// TODO(review): RK-d86c9b8f4409` en el rechazo de cuenta no activa, "Account is not active yet"). Verificación: tests login correcto, contraseña errónea, cuenta inactiva.
- [ ] 5.3 `POST /api/main/refresh/` con rotación y blacklist; RK-e67e9b592d44 y RK-b4230d8bfe1d con comentarios `// RK-e67e9b592d44`, `// RK-b4230d8bfe1d` y `// TODO(review)` en el rechazo "Invalid token" de `lib/auth/jwt.ts#verifyRefresh`. Verificación: tests refresh válido y reutilizado.
- [ ] 5.4 `POST /api/main/logout/` que pone el refresh en blacklist (usa `verifyRefresh`). Verificación: test logout + refresh rechazado.
- [ ] 5.5 RK-d4ed04e09be7: la Preparar lee `main/serializers.py` por el MCP y decide (requisito nuevo o registro como no implementada con motivo) antes de implementar. Verificación: decisión anotada en `design.md` Open Questions.

## 6. Verificación

- [ ] 6.1 Un test por `#### Scenario:` de `specs/auth-and-access/spec.md`, todos en verde.
- [ ] 6.2 `openspec validate 035-auth-and-access --strict` pasa; con el MCP de RNC conectado, `getRule` comprobado para cada `RK-…` de arriba.
