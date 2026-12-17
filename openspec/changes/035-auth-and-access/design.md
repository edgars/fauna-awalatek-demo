# Design

## Context

Evidencia del legado (informes de conferencia g1, g3 y g4):

- `asi-backend/settings/common.py`: `AUTH_USER_MODEL = 'users.user'`, `LOGIN_URL='main-login'` (`/auth/`),
  REST con `JWTAuthentication` + `IsAuthenticated` por defecto, `SIMPLE_JWT` access 5 min / refresh 1 día,
  rotación + blacklist (en `production.py` 1 h / 5 días), hasher Argon2.
- `users/models.py:9-31,52-56`: `AbstractUser` + `email` único (mensaje "A user with that email already
  exists.", RK-41e4971eabe4) que es el `USERNAME_FIELD`; `REQUIRED_FIELDS` username, first_name;
  `created` auto_now_add, `modified` auto_now; `avatar` ImageField `users/` opcional;
  `send_notifications` default True; orden `['-created','-modified']`; `generate_username` (RK-d7e39dcc3424).
- `users/views.py:10-24`: login web por email + contraseña (el formulario postea `username`, autentica por
  email); solo acepta `is_company_admin` (grupos `COMPANY_ADMIN_GROUPS`) — si no, "No tienes acceso a esta
  sección." (RK-44f00407de5a); credencial errónea "Usuario o contraseña inválidos." (RK-ec0f561f4dbd);
  logout vuelve al login. `users/urls.py`: `/auth/`, `/auth/logout/`.
- `main/urls.py` + `main/api.py`: `login/` (TokenObtainAPIView), `refresh/`, `logout/` (LogoutAPIView,
  blacklist).
- `main/serializers.py` (getModuleRules del módulo main, informe g1): RK-92b568055324 "Invalid credentials",
  RK-d86c9b8f4409 "Account is not active yet" (`is_verified`), RK-cadf2748d6bb "Invalid operation"
  (user != auth_user), RK-5981af974822 "Passwords don't match", RK-d4ed04e09be7 "Verification link has
  expired", RK-e67e9b592d44 y RK-b4230d8bfe1d "Invalid token". El informe no detalla en qué serializer ni
  en qué endpoint se aplica cada una (ver Open Questions).

### Tabla `users_user`

| Campo | Columna | Tipo | Nulo / default | Etiqueta (legado) |
|---|---|---|---|---|
| id | id | Int PK auto | no | — |
| password | password | String (hash Argon2) | no | — |
| lastLogin | last_login | DateTime? | sí | — |
| isSuperuser | is_superuser | Boolean | default false | — |
| username | username | String único | no (derivado, RK-d7e39dcc3424) | — |
| firstName | first_name | String | default "" | — |
| lastName | last_name | String | default "" | — |
| email | email | String único | no (RK-41e4971eabe4) | Correo Electrónico |
| isStaff | is_staff | Boolean | default false | — |
| isActive | is_active | Boolean | default true | — |
| dateJoined | date_joined | DateTime | default now | — |
| avatar | avatar | String? (ruta `users/…`) | sí | Imagen |
| sendNotifications | send_notifications | Boolean | default true | Enviar notificaciones |
| created | created | DateTime | default now, solo lectura | Fecha de creación |
| modified | modified | DateTime | `@updatedAt`, solo lectura | Fecha de la última modificación |

Orden por defecto de las consultas de usuarios: `created` desc, `modified` desc. `verbose_name`
"Usuario" / "Usuarios". Las etiquetas marcadas "—" son las de `AbstractUser` y las fija 028 en su pantalla.

### Grupos

| Tabla | Columnas |
|---|---|
| `auth_group` | `id` Int PK, `name` String único |
| `users_user_groups` | `id` Int PK, `userId` → `users_user` (CASCADE), `groupId` → `auth_group` (CASCADE), único (`userId`,`groupId`) |

Siembra en migración: "Administrador de Empresa" y "admin".

### Formulario de login web (`/auth`)

| Campo | Etiqueta | Componente | Obligatorio |
|---|---|---|---|
| username (se compara con `email`) | a confirmar (Open Questions) | input email | sí |
| password | a confirmar (Open Questions) | input password | sí |

## Goals / Non-Goals

**Goals:**
- Que `users_user` exista con todas sus columnas antes de cualquier change con `user_created`.
- Login web y JWT móvil con los mismos mensajes y reglas del legado, cada `RK-…` en un único punto comentado.
- Una sola función de guarda reutilizada por todas las pantallas y APIs.

**Non-Goals:**
- Pantalla de administración de usuarios y M2M `companies` (028).
- Permisos finos por modelo (D-27).
- Recuperar contraseña, verificación por correo, registro público (044 cubre el registro por API).
- Migrar usuarios ni hashes del legado.

## Decisions

- **D-04: esta change crea `users_user` completo sin `companies`** — 028 pasa a ser solo la pantalla de
  administración + la M2M, después de 017. La columna `password` nunca se devuelve por ninguna API.
- **D-05: quién entra en la web** — el login acepta a quien pertenece al grupo "Administrador de Empresa"
  (pantallas operativas) o tiene `isStaff`/`isSuperuser` (grupo "Administración"); cualquier otro usuario
  autenticado correctamente recibe "No tienes acceso a esta sección." (RK-44f00407de5a) y no se crea
  sesión. Credencial errónea o usuario inactivo: "Usuario o contraseña inválidos." (RK-ec0f561f4dbd).
- **D-06 / D-27: guarda en dos niveles** — `requireUser()` para toda pantalla y API; `requireStaff()`
  para las rutas del grupo "Administración" (lectura y escritura). Sin `user_permissions`.
- **Sesión web en tabla** — `auth_session` (`id` = hash SHA-256 del token, `userId`, `expiresAt`,
  `createdAt`); cookie `httpOnly`, `sameSite=lax`, `secure` en producción, con el token opaco. Duración
  `SESSION_TTL` (por defecto 14 días, el valor por defecto de Django; ver Open Questions). Logout borra la
  fila y la cookie. El usuario se guarda en `lastLogin` al entrar.
- **Guarda de rutas** — `middleware.ts` redirige a `/auth?next=<ruta>` cuando falta la cookie (chequeo
  barato); la validación real (`requireUser()`/`requireStaff()` contra `auth_session`) se hace en el layout
  del grupo de rutas autenticadas y en cada route handler. Exentos: `/auth`, `/api/main/login/`,
  `/api/main/refresh/`, y las rutas públicas que otras changes declaren (formulario público 041,
  `/page/<id>/`, `/api/main/register/` de 044, configuraciones/tipos de emergencia `AllowAny`).
- **API: sesión o Bearer** — `requireApiUser(req)` acepta la cookie de sesión (pantallas) o
  `Authorization: Bearer <access>` (app móvil, D-10). Sin ninguna: `401`.
- **JWT** — biblioteca `jose` (HS256 con `AUTH_SECRET`). Access 5 min y refresh 1 día por defecto
  (`JWT_ACCESS_TTL`, `JWT_REFRESH_TTL`; producción del legado usaba 1 h / 5 días, configurable por entorno).
  Cada refresh lleva `jti` y se registra en `auth_refresh_token` (`jti` único, `userId`, `expiresAt`,
  `blacklistedAt?`), equivalente a las tablas de blacklist de simplejwt. `refresh` rota: emite access y
  refresh nuevos y pone en blacklist el refresh usado. `logout` pone en blacklist el refresh recibido.
- **Argon2** — `@node-rs/argon2` (argon2id). Hash y verificación solo en `lib/auth/password.ts`.
- **Username derivado (RK-d7e39dcc3424)** — `deriveUsername(email)` en `lib/auth/username.ts`, solo en
  la creación: parte local del email; mientras exista, añade un dígito aleatorio 0-9 (`ana@x.co` → `ana`,
  si existe `ana7`, si existe `ana73`). Lo usan el script de superusuario, 028 y 044.
- **Email único (RK-41e4971eabe4)** — índice único en `email` y comprobación previa en
  `lib/auth/users.ts#assertEmailAvailable` con el mensaje "A user with that email already exists."
- **Primer acceso** — `scripts/create-superuser.ts` (equivalente a `createsuperuser` de Django): pide
  email y contraseña, crea el usuario con `isStaff` e `isSuperuser` en true.

## Risks / Trade-offs

- [Contexto de las RK de `main/serializers.py` no detallado] → se implementa la lectura más probable con
  `// TODO(review): RK-…`; la Preparar confirma leyendo el archivo (Open Questions).
- [Usuario con access JWT vigente tras logout] → el access vive 5 min y no se revoca (igual que simplejwt);
  aceptado.
- [Hashes Argon2 de Django con prefijo `argon2$`] → no se migran datos; si se migran, haría falta un
  adaptador de verificación.
- [Cookie robada] → `httpOnly`, `secure`, `sameSite=lax`, expiración de servidor.

## Open Questions

- Preparar: leer `main/serializers.py` (MCP `getSourceFile`) y confirmar, para cada RK, en qué serializer y
  endpoint se aplica y con qué código HTTP: RK-92b568055324 (¿login de `/api/main/login/`?),
  RK-d86c9b8f4409 (`is_verified` no existe en `users/models.py` según g3: ¿se lee `is_active`?),
  RK-cadf2748d6bb (¿es la comprobación de "solo uno mismo" de `UserDetailAPIView` que usa 044?),
  RK-5981af974822 (¿qué endpoint recibe contraseña y confirmación?), RK-e67e9b592d44 y RK-b4230d8bfe1d
  (¿refresh, logout u otro?), RK-d4ed04e09be7 ("Verification link has expired": ningún endpoint de
  verificación aparece en `main/urls.py` según los informes; si es código muerto, registrarla como no
  implementada con motivo; si no, añadir el requisito).
- Preparar: leer `main/api.py` `TokenObtainAPIView` y confirmar el cuerpo de la petición (`email`/`password`)
  y el de la respuesta (`access`/`refresh` u otros campos) de `/api/main/login/`, y la respuesta de
  `/api/main/logout/`.
- Preparar: leer la plantilla de login de `users/templates/` y `users/views.py` para las etiquetas del
  formulario, el título de la página y a dónde redirige tras un login correcto (`next` o dashboard).
- Preparar: confirmar en `settings/common.py` si hay `SESSION_COOKIE_AGE` propio (si no, 14 días de Django).
- Preparar: confirmar el valor de `COMPANY_ADMIN_GROUPS` (si incluye "admin" además de
  "Administrador de Empresa").
