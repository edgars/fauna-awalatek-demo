# Design

## Context

Evidencia del legado leída por el MCP de RNC en la Preparar (detalle en `orquestracao/035/evidencia.md`):

- `asi-backend/settings/common.py`: `AUTH_USER_MODEL = 'users.user'`, `LOGIN_URL='main-login'` (`/auth/`),
  REST solo con `JWTAuthentication` + `IsAuthenticated` por defecto, `EXCEPTION_HANDLER` propio,
  `SIMPLE_JWT` access 5 min / refresh 1 día, rotación + blacklist, `UPDATE_LAST_LOGIN`, HS256,
  `USER_ID_CLAIM='user_id'` (en `production.py` 1 h / 5 días), hasher Argon2,
  `COMPANY_ADMIN_GROUPS = ['Administrador de Empresa']`, sin `SESSION_COOKIE_AGE` (14 días de Django).
- `users/models.py` + `users/migrations/0001_initial.py`: `AbstractUser` + `email` único (mensaje "A user
  with that email already exists.", RK-41e4971eabe4) que es el `USERNAME_FIELD`; `created` auto_now_add,
  `modified` auto_now; `avatar` ImageField `users/` opcional; `send_notifications` default True; orden
  `['-created','-modified']`; `generate_username` llamado en `save()` solo sin id (RK-d7e39dcc3424).
- `users/views.py` + `users/templates/users/login.html`: login web por el campo `username` comparado con
  el email; solo acepta `is_company_admin` — si no, "No tienes acceso a esta sección." (RK-44f00407de5a);
  credencial errónea o usuario inactivo "Usuario o contraseña inválidos." (RK-ec0f561f4dbd); éxito →
  siempre `/` (dashboard); logout vuelve a `/auth/`.
- `main/api.py`: `login/` = `TokenObtainPairView` con claim `user`; `refresh/` = `TokenRefreshView`;
  `logout/` = `LogoutAPIView` (`IsAuthenticated`, `refresh_token`, blacklist).
- `main/exceptions.py`: todo `InvalidToken` → `452` con cuerpo `"token_not_valid"`.
- Los serializers de cuenta de `main/serializers.py` (`UserLoginSerializer`, `UserLogoutSerializer`,
  `UserSignUpSerializer`, `AccountVerificationSerializer`) son código muerto: sus RK no se implementan
  (A-035-01, ver proposal › Out of scope).

### Tabla `users_user`

| Campo | Columna | Tipo | Nulo / default | Etiqueta (legado) |
|---|---|---|---|---|
| id | id | Int PK auto | no | — |
| password | password | String ≤ 128 (hash Argon2) | no | — |
| lastLogin | last_login | DateTime? | sí | — |
| isSuperuser | is_superuser | Boolean | default false | — |
| username | username | String ≤ 150, único | no (derivado, RK-d7e39dcc3424) | — |
| firstName | first_name | String ≤ 150 | default "" | — |
| lastName | last_name | String ≤ 150 | default "" | — |
| email | email | String ≤ 254, único | no (RK-41e4971eabe4) | Correo Electrónico |
| isStaff | is_staff | Boolean | default false | — |
| isActive | is_active | Boolean | default true | — |
| dateJoined | date_joined | DateTime | default now | — |
| avatar | avatar | String? (ruta `users/…`) | sí | Imagen |
| sendNotifications | send_notifications | Boolean | default true | Enviar notificaciones |
| created | created | DateTime | default now, solo lectura | Fecha de creación |
| modified | modified | DateTime | `@updatedAt`, solo lectura | Fecha de la última modificación |

Orden por defecto de las consultas de usuarios: `created` desc, `modified` desc. `verbose_name`
"Usuario" / "Usuarios". Las etiquetas marcadas "—" son las de `AbstractUser` y las fija 028 en su pantalla.
Los tamaños (A-035-07) se validan en `lib/auth/users.ts` al crear/editar (sqlite no los impone).

### Grupos

| Tabla | Columnas |
|---|---|
| `auth_group` | `id` Int PK, `name` String ≤ 150 único |
| `users_user_groups` | `id` Int PK, `userId` → `users_user` (CASCADE), `groupId` → `auth_group` (CASCADE), único (`userId`,`groupId`) |

Siembra en migración (D-04): "Administrador de Empresa" y "admin". Solo "Administrador de Empresa" da
acceso a la web (`COMPANY_ADMIN_GROUPS`); "admin" sin `isStaff`/`isSuperuser` no da acceso.

### Tablas técnicas (D-31)

| Tabla | Columnas |
|---|---|
| `auth_session` | `id` String PK (SHA-256 hex del token opaco), `userId` → `users_user` (CASCADE), `expiresAt` DateTime, `createdAt` DateTime default now |
| `auth_refresh_token` | `id` Int PK, `jti` String único, `userId` → `users_user` (CASCADE), `expiresAt` DateTime, `createdAt` DateTime default now, `blacklistedAt` DateTime? |

### Pantalla de login (`/auth`)

Página fuera del layout autenticado (sin barra lateral), tarjeta centrada (`card`), título "Iniciar Sesión".

| Campo | Etiqueta | Componente | Obligatorio | Comportamiento |
|---|---|---|---|---|
| username (se compara con `email`) | Nombre de usuario | `input` `type="text"`, `autocomplete="username"` | sí | — |
| password | Contraseña | `input` `type="password"`, `autocomplete="current-password"` | sí | — |

Botón principal "Iniciar Sesión" (deshabilitado mientras envía). El mensaje de error (RK-44f00407de5a o
RK-ec0f561f4dbd) aparece como `Alert` destructivo encima del formulario, como en el legado; los campos
vacíos los marca el formulario antes de enviar. Login correcto → redirección a `/` siempre (A-035-05).

### Contrato de la API JWT (A-035-02, A-035-03, A-035-04, D-035-01, D-035-02)

Las tres rutas aceptan `application/json`, `application/x-www-form-urlencoded` y `multipart/form-data`
(`withApi(..., { form: true, multipart: true })`); la comprobación de `Origin` de la 001 sigue igual.

| Ruta | Auth | Cuerpo | Éxito | Errores |
|---|---|---|---|---|
| `POST /api/main/login/` | pública | `{email, password}` | `200 {"refresh", "access"}`; actualiza `lastLogin` | campo ausente `400 {"email": ["<mensaje zod es de la 001>"]}` (forma DRF de la 001); credencial errónea o usuario inactivo `401 {"detail": "No active account found with the given credentials"}` |
| `POST /api/main/refresh/` | pública | `{refresh}` | `200 {"access", "refresh"}`; el refresh usado pasa a blacklist | campo ausente `400 {"refresh": [...]}`; inválido, expirado, en blacklist o de usuario inactivo `452 "token_not_valid"` |
| `POST /api/main/logout/` | `Bearer` | `{refresh_token}` | `200 {"detail": "Sesión cerrada correctamente"}`; refresh a blacklist | sin `Bearer` `401`; access inválido `452 "token_not_valid"`; campo ausente, token inválido, expirado o ya en blacklist `400` sin cuerpo |

Claims de los dos tokens (HS256, `AUTH_SECRET`): `token_type` (`"access"`/`"refresh"`), `exp`, `iat`, `jti`,
`user_id` y `user` = `{id, username, first_name, last_name, email}` (`UserTokenSerializer` del legado).

Guarda de toda API protegida (`requireApiUser`): sin cookie de sesión válida ni `Authorization: Bearer` →
`401 {"detail": "Authentication credentials were not provided."}`; `Bearer` con firma inválida, expirado o
que no es `access` → `452 "token_not_valid"`; usuario del token inexistente o inactivo → `401`.

## Goals / Non-Goals

**Goals:**
- Que `users_user` exista con todas sus columnas antes de cualquier change con `user_created`.
- Login web y JWT móvil con los mismos mensajes, códigos y contratos del legado, cada `RK-…` en un único
  punto comentado.
- Una sola función de guarda reutilizada por todas las pantallas y APIs.

**Non-Goals:**
- Pantalla de administración de usuarios y M2M `companies` (028).
- Permisos finos por modelo (D-27).
- Recuperar contraseña, verificación por correo, registro público (044 cubre el registro por API).
- Migrar usuarios ni hashes del legado.
- Comprobar grupo en cada pantalla operativa: el legado solo usa `@login_required` después del login
  (`main/views.py`); el filtro por grupo ocurre en el login (D-05).

## Decisions

- **D-04: esta change crea `users_user` completo sin `companies`** — 028 pasa a ser solo la pantalla de
  administración + la M2M, después de 017. La columna `password` nunca se devuelve por ninguna API
  (`toPublicUser`).
- **D-05: quién entra en la web** — el login acepta a quien pertenece al grupo "Administrador de Empresa"
  o tiene `isStaff`/`isSuperuser`; cualquier otro usuario autenticado correctamente recibe "No tienes
  acceso a esta sección." (RK-44f00407de5a) y no se crea sesión. Credencial errónea o usuario inactivo:
  "Usuario o contraseña inválidos." (RK-ec0f561f4dbd). El JWT del app no mira grupos (cualquier usuario
  activo, como simplejwt).
- **D-06 / D-27: guarda en dos niveles** — `requireUser()` en `app/(app)/layout.tsx` (toda pantalla) y
  `requireStaff()` en `app/(app)/(admin)/layout.tsx` (grupo "Administración"); en la API,
  `requireApiUser(req)` y `requireApiStaff(req)` (`403 {"detail": "No tienes acceso a esta sección."}`).
  `requireStaff()` en pantalla muestra el estado "sin permiso" de la 001 (`forbidden-state`). El layout
  pasa el usuario a `getNavigation(user)`. Sin `user_permissions`.
- **D-31: sesión web en tabla** — `auth_session`; cookie `fauna_session` `httpOnly`, `sameSite=lax`,
  `secure` en producción, `path=/`, con el token opaco (32 bytes aleatorios, base64url). Duración
  `SESSION_TTL` en segundos (por defecto 1209600 = 14 días, valor de Django confirmado). Logout borra la
  fila y la cookie. Login correcto actualiza `lastLogin`.
- **Guarda en `proxy.ts` (A-035-06)** — Next 16 usa `proxy.ts` (creado por la 001); se añade, después del
  bloque `DB_UNAVAILABLE` y sin cambiarlo, la redirección a `/auth?next=<ruta>` de las pantallas cuando
  falta la cookie `fauna_session` (chequeo barato; las rutas `/api/*` no se redirigen, responden en su
  handler). La validación real (`requireUser()`/`requireStaff()` contra `auth_session`) se hace en los
  layouts y en cada route handler. Exentos de la redirección: `/auth` y `/auth/*`, `/api/*`, y las rutas
  públicas que otras changes añadan a la lista `PUBLIC_PATHS` de `lib/auth/public-paths.ts` (formulario
  público 041 `/public/…`, `/page/<id>/` de 024, manifiesto/service worker 041). Las APIs públicas
  (`/api/main/login/`, `/api/main/refresh/`, `/api/main/register/` de 044, configuraciones y tipos de
  emergencia `AllowAny`) simplemente no llaman a `requireApiUser`.
- **API: sesión o Bearer** — `requireApiUser(req)` acepta la cookie de sesión (pantallas) o
  `Authorization: Bearer <access>` (app móvil, D-10), con los códigos del contrato de arriba.
- **JWT** — biblioteca `jose` (HS256 con `AUTH_SECRET`, mínimo 32 caracteres). Access 5 min y refresh 1
  día por defecto (`JWT_ACCESS_TTL`, `JWT_REFRESH_TTL` en segundos: 300 y 86400; producción del legado
  usaba 1 h / 5 días, configurable por entorno). Cada refresh emitido se registra en `auth_refresh_token`;
  `refresh` rota: emite access y refresh nuevos y pone en blacklist el usado; `logout` pone en blacklist
  el recibido. Mensajes de librería en su texto original con `// TODO(review)` (D-035-01), en constantes
  de `lib/auth/jwt.ts`.
- **Tipos de contenido (D-035-02)** — `GuardOptions` de `lib/api/request-guard.ts` gana la opción
  `form?: boolean` (acepta `application/x-www-form-urlencoded`); solo se añade, el defecto no cambia.
  `lib/auth/body.ts#readBody(req)` lee JSON, form o multipart a un objeto de strings.
- **Argon2** — `@node-rs/argon2` (argon2id). Hash y verificación solo en `lib/auth/password.ts`.
- **Username derivado (RK-d7e39dcc3424)** — `deriveUsername(email)` en `lib/auth/username.ts`, solo en
  la creación: parte local del email; mientras exista, añade un dígito aleatorio 0-9 (`ana@x.co` → `ana`,
  si existe `ana7`, si existe `ana73`). Lo usan el script de superusuario, 028 y 044.
- **Email único (RK-41e4971eabe4)** — índice único en `email` y comprobación previa en
  `lib/auth/users.ts#assertEmailAvailable` con `400 {"email": ["A user with that email already exists."]}`.
- **Primer acceso** — `scripts/create-superuser.ts` (`npm run create-superuser`, equivalente a
  `createsuperuser` de Django): pide email y contraseña (o los lee de argumentos `--email`/`--password`),
  crea el usuario con `isStaff` e `isSuperuser` en true.

## Risks / Trade-offs

- [Texto de los mensajes de simplejwt/DRF en español no verificado] → texto original con
  `// TODO(review)` (D-035-01); el app decide por el código HTTP.
- [Formato del cuerpo que envía el app móvil no verificado] → se aceptan JSON, form y multipart como el
  legado (D-035-02).
- [Usuario con access JWT vigente tras logout] → el access vive 5 min y no se revoca (igual que simplejwt);
  aceptado.
- [Hashes del legado (Argon2 con prefijo `argon2$` de Django, PBKDF2 del fixture)] → no se migran datos;
  si se migran, haría falta un adaptador de verificación.
- [Cookie robada] → `httpOnly`, `secure`, `sameSite=lax`, expiración de servidor.
- [Filas viejas en `auth_session`/`auth_refresh_token`] → se borran las expiradas del mismo usuario al
  crear una nueva; sin tarea programada.

## Open Questions

Ninguna. Las preguntas del paquete se resolvieron en la Preparar leyendo el legado: RK de
`main/serializers.py` (código muerto, A-035-01), contrato de login/refresh/logout (A-035-02..04), etiquetas
y redirección del login (A-035-05), `SESSION_COOKIE_AGE` (no definido, 14 días) y `COMPANY_ADMIN_GROUPS`
(solo "Administrador de Empresa") (A-035-07).
