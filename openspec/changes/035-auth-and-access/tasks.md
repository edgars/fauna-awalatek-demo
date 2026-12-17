# Tasks

## 1. Modelo de datos

- [ ] 1.1 Modelo Prisma `UsersUser` (`users_user`) con las columnas y defaults de la tabla de `design.md`, `email` y `username` `@unique`, sin `companies`; migración `035_auth_and_access`. Verificación: `npx prisma migrate dev` sin error y test que crea un usuario y comprueba los defaults (Scenario "Crear un usuario con valores por defecto").
- [ ] 1.2 Modelos `AuthGroup` (`auth_group`, `name` único) y `UsersUserGroup` (`users_user_groups`, FKs CASCADE, único por par); la migración inserta "Administrador de Empresa" y "admin". Verificación: test sobre base vacía migrada que lista los dos grupos.
- [ ] 1.3 Modelos `AuthSession` (`auth_session`) y `AuthRefreshToken` (`auth_refresh_token`, `jti` único, `blacklistedAt` nulo) según `design.md` › Tablas técnicas. Verificación: test de inserción y de borrado en cascada al borrar el usuario.
- [ ] 1.4 La M2M `users_user_companies` no se crea aquí (queda en 028). Verificación: revisión del SQL de la migración de esta change, sin `users_user_companies`.

## 2. Servicios de cuenta

- [ ] 2.1 `lib/auth/password.ts` con `hashPassword`/`verifyPassword` (`@node-rs/argon2`, argon2id). Verificación: test que el hash no es el texto y que verifica bien y mal.
- [ ] 2.2 RK-d7e39dcc3424: `lib/auth/username.ts#deriveUsername(email)` con comentario `// RK-d7e39dcc3424` en el bucle que añade el dígito; llamado solo en `lib/auth/users.ts#createUser`. Verificación: tests de username libre, ocupado (`ana` → `ana<d>`) y edición sin cambio.
- [ ] 2.3 RK-41e4971eabe4: `lib/auth/users.ts#assertEmailAvailable` con comentario `// RK-41e4971eabe4`, usado por `createUser` y `updateUser`, `400 {"email": ["A user with that email already exists."]}`; `createUser`/`updateUser` validan los tamaños de `design.md` (email ≤ 254, username/firstName/lastName ≤ 150). Verificación: test de email repetido.
- [ ] 2.4 `lib/auth/users.ts#toPublicUser` que nunca incluye `password`; todas las respuestas de usuario pasan por ella. Verificación: test que serializa un usuario y no ve `password`.
- [ ] 2.5 `lib/auth/users.ts#canUseWeb(user)`: `true` si pertenece al grupo "Administrador de Empresa" o tiene `isStaff`/`isSuperuser` (D-05); el grupo "admin" solo no basta. Verificación: tests de los cuatro casos.
- [ ] 2.6 `scripts/create-superuser.ts` (`npm run create-superuser`, argumentos `--email`/`--password` o pregunta interactiva) que crea el usuario con `isStaff`/`isSuperuser` usando 2.1-2.3. Verificación: test que ejecuta la función del script en una base descartable y luego entra por la acción de login (Scenario "Crear el primer acceso").

## 3. Sesión web y guarda

- [ ] 3.1 `lib/auth/session.ts`: crear sesión (token opaco en cookie `fauna_session` `httpOnly`, `sameSite=lax`, `secure` en producción; SHA-256 en `auth_session`; expiración `SESSION_TTL`), leer y destruir; al crear, borra las sesiones expiradas del usuario. Verificación: test de ida y vuelta y de sesión expirada.
- [ ] 3.2 `lib/auth/jwt.ts` con `jose` (HS256, `AUTH_SECRET`): `issueTokens(user)` (claims `token_type`, `exp`, `iat`, `jti`, `user_id`, `user` de `design.md`; registra el `jti` del refresh en `auth_refresh_token`), `verifyAccess`, `verifyRefresh` (no expirado, `token_type` refresh, `jti` registrado y sin `blacklistedAt`), `blacklist(jti)`; constantes de mensajes de librería con `// TODO(review)` (D-035-01). Verificación: tests de emisión/verificación, expiración y blacklist.
- [ ] 3.3 `lib/auth/guards.ts#requireUser`, `requireStaff` (pantallas; sin sesión redirige a `/auth`, sin personal devuelve el estado "sin permiso"), `requireApiUser(req)` (cookie o `Bearer`; sin credencial `401 {"detail": "Authentication credentials were not provided."}`, `Bearer` inválido/expirado/no access `452 "token_not_valid"`, usuario inexistente o inactivo `401`) y `requireApiStaff(req)` (`403 {"detail": "No tienes acceso a esta sección."}`). Verificación: tests de los Scenarios "API sin credencial", "Access expirado", "Access válido" y "Administración sin ser personal".
- [ ] 3.4 `proxy.ts`: después del bloque `DB_UNAVAILABLE` (sin cambiarlo), redirige a `/auth?next=<ruta>` las pantallas sin cookie `fauna_session`, salvo `/auth`, `/auth/*`, `/api/*` y `PUBLIC_PATHS` de `lib/auth/public-paths.ts` (lista nueva, vacía por ahora, que otras changes amplían). No crear `middleware.ts` (A-035-06). Verificación: test e2e del Scenario "Pantalla sin sesión".
- [ ] 3.5 `app/(app)/layout.tsx` llama a `requireUser()` y pasa el usuario a `getNavigation(user)`; `app/(app)/(admin)/layout.tsx` llama a `requireStaff()`. Verificación: test e2e de una pantalla de administración de prueba con un administrador de empresa sin `isStaff` (ve "No tienes acceso a esta sección.").
- [ ] 3.6 Variables `AUTH_SECRET` (obligatoria, ≥ 32 caracteres), `SESSION_TTL` (1209600), `JWT_ACCESS_TTL` (300), `JWT_REFRESH_TTL` (86400) en `lib/env.ts` y `.env.example`, con comentario. Verificación: test de `loadEnv` sin `AUTH_SECRET` que nombra la variable.

## 4. Login y logout web

- [ ] 4.1 Página `/auth` fuera del layout autenticado (shadcn/ui `card`, `field`/`label`, `input`, `button`, `alert`) con el título, rótulos y botón de `design.md` › Pantalla de login; acción de servidor `app/auth/actions.ts` que busca el usuario por `email` = campo "Nombre de usuario" y redirige siempre a `/` (ignora `next`, A-035-05). Verificación: test e2e del Scenario "Administrador de empresa entra" y test del Scenario "El login ignora next".
- [ ] 4.2 RK-44f00407de5a: en `app/auth/actions.ts`, comentario `// RK-44f00407de5a` donde se llama a `canUseWeb` (D-05); mensaje "No tienes acceso a esta sección." sin crear sesión. Verificación: tests de los Scenarios "Usuario sin acceso" y "Personal entra".
- [ ] 4.3 RK-ec0f561f4dbd: en la misma acción, comentario `// RK-ec0f561f4dbd` donde falla la verificación (email inexistente, contraseña errónea o `isActive = false`); mensaje "Usuario o contraseña inválidos.". Verificación: tests de los Scenarios "Credenciales erróneas" y "Usuario inactivo".
- [ ] 4.4 `lastLogin` actualizado en login correcto. Verificación: aserción en el test de 4.1.
- [ ] 4.5 `/auth/logout` (GET, como el enlace "Salir" del legado) destruye la sesión, borra la cookie y redirige a `/auth`. Verificación: test e2e del Scenario "Salir".

## 5. JWT del app móvil

- [ ] 5.1 `lib/api/request-guard.ts`: añadir `form?: boolean` a `GuardOptions` (acepta `application/x-www-form-urlencoded`) sin cambiar el defecto (D-035-02); `lib/auth/body.ts#readBody(req)` lee JSON, form o multipart. Verificación: tests de la guarda con y sin la opción.
- [ ] 5.2 `POST /api/main/login/` (`withApi(..., { methods: ["POST"], form: true, multipart: true })`) con el contrato de `design.md`: valida `email`/`password` con zod (400), verifica con `verifyPassword` e `isActive` (401 de D-035-01), emite tokens y actualiza `lastLogin`. Verificación: tests de los Scenarios "Login móvil correcto", "Login móvil con formulario", "Login móvil con contraseña errónea" y "Cuenta inactiva".
- [ ] 5.3 `POST /api/main/refresh/` con rotación: `verifyRefresh`, usuario activo, `blacklist` del usado, `issueTokens`; inválido `452 "token_not_valid"`. Verificación: tests de los Scenarios "Refresh válido" y "Refresh reutilizado".
- [ ] 5.4 `POST /api/main/logout/`: `requireApiUser`, lee `refresh_token`, `verifyRefresh` + `blacklist`, `200 {"detail": "Sesión cerrada correctamente"}`; cualquier fallo del token o campo ausente `400` sin cuerpo. Verificación: tests de los Scenarios "Logout invalida el refresh", "Logout con token inválido" y "Logout sin Bearer".

## 6. Verificación

- [ ] 6.1 Un test por `#### Scenario:` de `specs/auth-and-access/spec.md`, con el nombre literal, todos en verde.
- [ ] 6.2 `openspec validate 035-auth-and-access --strict` pasa; con el MCP de RNC conectado, `getRule` comprobado para RK-41e4971eabe4, RK-d7e39dcc3424, RK-44f00407de5a y RK-ec0f561f4dbd. Las siete RK de código muerto (proposal › Out of scope) no tienen comentario en el código.
