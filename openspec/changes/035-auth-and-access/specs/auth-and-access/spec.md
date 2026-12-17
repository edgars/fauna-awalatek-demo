# Spec Delta

## Purpose

Autenticación y acceso: la aplicación SHALL identificar a cada usuario como lo hacía el legado (email +
contraseña Argon2), restringir la web a administradores de empresa y personal, proteger toda ruta y
autenticar el app móvil con JWT con el mismo contrato del legado.

## ADDED Requirements

### Requirement: Tabla de usuarios completa
El sistema SHALL mantener la tabla `users_user` con las columnas de `AbstractUser` (`password`, `lastLogin`, `isSuperuser`, `username`, `firstName`, `lastName`, `isStaff`, `isActive`, `dateJoined`) más `email`, `avatar`, `sendNotifications` (por defecto `true`), `created` y `modified` (solo lectura), sin la relación `companies`, y ninguna API SHALL devolver `password`.

#### Scenario: Crear un usuario con valores por defecto
- **WHEN** se crea un usuario indicando solo email y contraseña
- **THEN** queda con `sendNotifications = true`, `isActive = true`, `isStaff = false`, `isSuperuser = false`, `firstName` y `lastName` vacíos y `created`/`modified` rellenados por el servidor

#### Scenario: La contraseña no sale por la API
- **WHEN** cualquier endpoint devuelve un usuario
- **THEN** el cuerpo no contiene `password`

### Requirement: Email único como identificador de login
El email SHALL ser único entre usuarios y es el identificador de login (RK-41e4971eabe4); crear o cambiar un usuario con un email ya usado MUST rechazarse con "A user with that email already exists.".

#### Scenario: Email repetido
- **GIVEN** existe un usuario con `ana@x.co`
- **WHEN** se intenta crear otro usuario con `ana@x.co`
- **THEN** la operación se rechaza con "A user with that email already exists." y no se graba nada

### Requirement: Username derivado del email al crear
Al crear un usuario el sistema SHALL derivar `username` de la parte local del email y, mientras ese username exista, añadir un dígito aleatorio 0-9 al final (RK-d7e39dcc3424); la derivación MUST ocurrir solo en la creación.

#### Scenario: Username libre
- **WHEN** se crea un usuario con `ana@x.co` y no existe el username `ana`
- **THEN** su `username` es `ana`

#### Scenario: Username ocupado
- **GIVEN** existe el username `ana`
- **WHEN** se crea un usuario con `ana@otra.co`
- **THEN** su `username` es `ana` seguido de uno o más dígitos y no coincide con ningún username existente

#### Scenario: Editar no cambia el username
- **WHEN** se edita el email de un usuario existente
- **THEN** su `username` no cambia

### Requirement: Contraseñas con Argon2
El sistema SHALL guardar las contraseñas solo como hash Argon2 (argon2id) y MUST verificar las credenciales contra ese hash.

#### Scenario: Hash guardado
- **WHEN** se define la contraseña `secreta123` a un usuario
- **THEN** la columna `password` contiene un hash Argon2 y no el texto `secreta123`

### Requirement: Grupos de usuarios
El sistema SHALL tener las tablas `auth_group` y `users_user_groups` y la migración MUST sembrar los grupos "Administrador de Empresa" y "admin".

#### Scenario: Grupos sembrados
- **WHEN** se aplican las migraciones sobre una base vacía
- **THEN** `auth_group` contiene "Administrador de Empresa" y "admin"

### Requirement: Login web restringido
La pantalla `/auth` SHALL autenticar por email y crear sesión solo para usuarios activos del grupo "Administrador de Empresa" o con `isStaff`/`isSuperuser` (D-05), redirigiendo siempre a `/`; a quien no cumple MUST mostrarle "No tienes acceso a esta sección." (RK-44f00407de5a) y ante credenciales erróneas o usuario inactivo "Usuario o contraseña inválidos." (RK-ec0f561f4dbd), sin crear sesión.

#### Scenario: Administrador de empresa entra
- **GIVEN** un usuario activo del grupo "Administrador de Empresa"
- **WHEN** envía su email y contraseña correctos en `/auth`
- **THEN** se crea la sesión, se actualiza `lastLogin` y es redirigido a `/`

#### Scenario: Personal entra
- **GIVEN** un usuario activo con `isStaff = true` sin grupos
- **WHEN** envía credenciales correctas
- **THEN** se crea la sesión

#### Scenario: Usuario sin acceso
- **GIVEN** un usuario activo solo del grupo "admin", sin `isStaff` ni `isSuperuser`
- **WHEN** envía credenciales correctas
- **THEN** ve "No tienes acceso a esta sección." y no se crea sesión

#### Scenario: Credenciales erróneas
- **WHEN** alguien envía un email inexistente o una contraseña incorrecta
- **THEN** ve "Usuario o contraseña inválidos." y no se crea sesión

#### Scenario: Usuario inactivo
- **GIVEN** un usuario del grupo "Administrador de Empresa" con `isActive = false`
- **WHEN** envía credenciales correctas
- **THEN** ve "Usuario o contraseña inválidos." y no se crea sesión

#### Scenario: El login ignora next
- **WHEN** un administrador de empresa entra desde `/auth?next=https://otro.example`
- **THEN** es redirigido a `/`

### Requirement: Logout web
El sistema SHALL cerrar la sesión en `/auth/logout` borrando la sesión del servidor y la cookie, y MUST volver a `/auth`.

#### Scenario: Salir
- **GIVEN** un usuario con sesión
- **WHEN** abre `/auth/logout`
- **THEN** la sesión deja de valer y es redirigido a `/auth`

### Requirement: Guarda de rutas
Toda pantalla web y toda API no declarada pública SHALL exigir usuario autenticado; las pantallas MUST redirigir a `/auth`; las APIs MUST responder `401` sin credencial y `452` con cuerpo `"token_not_valid"` cuando el `Bearer` es inválido o expiró (`main/exceptions.py` del legado); las rutas del grupo "Administración" MUST exigir además `isStaff` o `isSuperuser` (D-06, D-27).

#### Scenario: Pantalla sin sesión
- **WHEN** un visitante sin sesión abre una pantalla protegida
- **THEN** es redirigido a `/auth`

#### Scenario: API sin credencial
- **WHEN** se llama a una API protegida sin cookie de sesión ni `Authorization: Bearer`
- **THEN** la respuesta es `401`

#### Scenario: Access expirado
- **WHEN** se llama a una API protegida con un `Bearer` cuyo access expiró
- **THEN** la respuesta es `452` con cuerpo `"token_not_valid"`

#### Scenario: Access válido
- **GIVEN** un access obtenido en `/api/main/login/` por un usuario activo
- **WHEN** se llama a una API protegida con ese `Bearer`
- **THEN** la API identifica a ese usuario

#### Scenario: Administración sin ser personal
- **GIVEN** un usuario con sesión del grupo "Administrador de Empresa" sin `isStaff` ni `isSuperuser`
- **WHEN** abre o escribe en una ruta del grupo "Administración"
- **THEN** la pantalla muestra "No tienes acceso a esta sección." y la API responde `403`

### Requirement: Obtener tokens JWT
`POST /api/main/login/` SHALL recibir `email` y `password` (JSON, form o multipart, D-035-02); a un usuario activo con credenciales correctas MUST responder `200` con `refresh` y `access` (claims `user_id` y `user` de `design.md`) y actualizar `lastLogin`; con credenciales erróneas o usuario inactivo MUST responder `401` con "No active account found with the given credentials" (D-035-01).

#### Scenario: Login móvil correcto
- **WHEN** un usuario activo envía email y contraseña correctos a `/api/main/login/`
- **THEN** recibe `200` con `access` y `refresh`, el `access` lleva la claim `user` con su `username` y `lastLogin` se actualiza

#### Scenario: Login móvil con formulario
- **WHEN** el app envía las mismas credenciales como `application/x-www-form-urlencoded`
- **THEN** recibe `200` con `access` y `refresh`

#### Scenario: Login móvil con contraseña errónea
- **WHEN** envía una contraseña incorrecta
- **THEN** la respuesta es `401` con "No active account found with the given credentials" y no hay tokens

#### Scenario: Cuenta inactiva
- **GIVEN** un usuario con `isActive = false`
- **WHEN** envía credenciales correctas a `/api/main/login/`
- **THEN** la respuesta es `401` con "No active account found with the given credentials"

### Requirement: Refrescar con rotación
`POST /api/main/refresh/` SHALL aceptar en `refresh` un refresh token válido, no expirado y no incluido en la blacklist, devolver `200` con `access` y `refresh` nuevos y MUST poner el refresh usado en la blacklist; un refresh inválido, expirado o en blacklist MUST responder `452` con cuerpo `"token_not_valid"`.

#### Scenario: Refresh válido
- **WHEN** el app envía un refresh válido
- **THEN** recibe `access` y `refresh` nuevos y el refresh anterior ya no sirve

#### Scenario: Refresh reutilizado
- **WHEN** el app envía un refresh que ya fue rotado
- **THEN** la respuesta es `452` con cuerpo `"token_not_valid"`

### Requirement: Logout móvil con blacklist
`POST /api/main/logout/` SHALL exigir un `Bearer` válido, recibir `refresh_token` y ponerlo en la blacklist, respondiendo `200` con `detail` "Sesión cerrada correctamente", de modo que MUST dejar de servir para `/api/main/refresh/`; un `refresh_token` ausente, inválido, expirado o ya en blacklist MUST responder `400` sin cuerpo.

#### Scenario: Logout invalida el refresh
- **GIVEN** un refresh válido y su access
- **WHEN** el app llama a `/api/main/logout/` con ese `refresh_token` y después a `/api/main/refresh/` con el mismo refresh
- **THEN** el logout responde `200` con "Sesión cerrada correctamente" y el refresh posterior responde `452`

#### Scenario: Logout con token inválido
- **WHEN** el app llama a `/api/main/logout/` con un `Bearer` válido y `refresh_token` igual a `abc`
- **THEN** la respuesta es `400` sin cuerpo

#### Scenario: Logout sin Bearer
- **WHEN** se llama a `/api/main/logout/` sin `Authorization`
- **THEN** la respuesta es `401`

### Requirement: Primer superusuario
El sistema SHALL incluir un script que cree un usuario con `isStaff` e `isSuperuser` en `true` a partir de email y contraseña, aplicando RK-41e4971eabe4 y RK-d7e39dcc3424.

#### Scenario: Crear el primer acceso
- **WHEN** el operador ejecuta el script con `admin@x.co` y una contraseña
- **THEN** existe el usuario `admin` con `isStaff` e `isSuperuser` y puede entrar por `/auth`
