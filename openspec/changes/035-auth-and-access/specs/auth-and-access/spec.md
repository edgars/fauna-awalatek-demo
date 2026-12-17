# Spec Delta

## Purpose

Autenticación y acceso: la aplicación SHALL identificar a cada usuario como lo hacía el legado (email +
contraseña Argon2), restringir la web a administradores de empresa y personal, proteger toda ruta y
autenticar el app móvil con JWT.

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
El email SHALL ser único entre usuarios y es el identificador de login (RK-41e4971eabe4); crear o cambiar un usuario con un email ya usado MUST rechazarse con "A user with that email already exists."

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
El login web en `/auth` SHALL autenticar por email y contraseña y crear sesión solo para usuarios activos del grupo "Administrador de Empresa" o con `isStaff`/`isSuperuser` (D-05); a un usuario autenticado que no cumple MUST mostrarle "No tienes acceso a esta sección." (RK-44f00407de5a) sin crear sesión, y ante credenciales erróneas o usuario inactivo MUST mostrar "Usuario o contraseña inválidos." (RK-ec0f561f4dbd).

#### Scenario: Administrador de empresa entra
- **GIVEN** un usuario activo del grupo "Administrador de Empresa"
- **WHEN** envía su email y contraseña correctos en `/auth`
- **THEN** se crea la sesión, se actualiza `lastLogin` y entra en la aplicación

#### Scenario: Personal entra
- **GIVEN** un usuario activo con `isStaff = true` sin grupos
- **WHEN** envía credenciales correctas
- **THEN** se crea la sesión

#### Scenario: Usuario sin acceso
- **GIVEN** un usuario activo sin grupo "Administrador de Empresa" y sin `isStaff`/`isSuperuser`
- **WHEN** envía credenciales correctas
- **THEN** ve "No tienes acceso a esta sección." y no se crea sesión

#### Scenario: Credenciales erróneas
- **WHEN** alguien envía un email inexistente o una contraseña incorrecta
- **THEN** ve "Usuario o contraseña inválidos." y no se crea sesión

### Requirement: Logout web
El sistema SHALL cerrar la sesión en `/auth/logout` borrando la sesión del servidor y la cookie, y MUST volver a `/auth`.

#### Scenario: Salir
- **GIVEN** un usuario con sesión
- **WHEN** abre `/auth/logout`
- **THEN** la sesión deja de valer y es redirigido a `/auth`

### Requirement: Guarda de rutas
Toda pantalla web y toda API no declarada pública SHALL exigir usuario autenticado; las pantallas MUST redirigir a `/auth` y las APIs MUST responder `401`; las rutas del grupo "Administración" MUST exigir además `isStaff` o `isSuperuser` (D-06, D-27).

#### Scenario: Pantalla sin sesión
- **WHEN** un visitante sin sesión abre una pantalla protegida
- **THEN** es redirigido a `/auth`

#### Scenario: API sin credencial
- **WHEN** se llama a una API protegida sin cookie de sesión ni `Authorization: Bearer`
- **THEN** la respuesta es `401`

#### Scenario: Administración sin ser personal
- **GIVEN** un usuario con sesión del grupo "Administrador de Empresa" sin `isStaff` ni `isSuperuser`
- **WHEN** abre o escribe en una ruta del grupo "Administración"
- **THEN** la pantalla se le niega y la API responde `403`

### Requirement: Obtener tokens JWT
`POST /api/main/login/` SHALL devolver un access token (5 min por defecto) y un refresh token (1 día por defecto) a un usuario activo con email y contraseña correctos; con credenciales erróneas MUST rechazar con "Invalid credentials" (RK-92b568055324) y con una cuenta no activa MUST rechazar con "Account is not active yet" (RK-d86c9b8f4409, lectura a confirmar con `// TODO(review)`).

#### Scenario: Login móvil correcto
- **WHEN** un usuario activo envía email y contraseña correctos a `/api/main/login/`
- **THEN** recibe `access` y `refresh`, y el `access` autentica las APIs protegidas como `Bearer`

#### Scenario: Login móvil con contraseña errónea
- **WHEN** envía una contraseña incorrecta
- **THEN** la respuesta es de error con "Invalid credentials" y no hay tokens

#### Scenario: Cuenta no activa
- **GIVEN** un usuario con `isActive = false`
- **WHEN** envía credenciales correctas a `/api/main/login/`
- **THEN** la respuesta es de error con "Account is not active yet"

### Requirement: Refrescar con rotación
`POST /api/main/refresh/` SHALL aceptar un refresh token válido, no expirado y no incluido en la blacklist, devolver un access y un refresh nuevos y MUST poner el refresh usado en la blacklist; un refresh inválido, expirado o en blacklist MUST rechazarse con "Invalid token" (RK-e67e9b592d44, RK-b4230d8bfe1d, lectura a confirmar con `// TODO(review)`).

#### Scenario: Refresh válido
- **WHEN** el app envía un refresh válido
- **THEN** recibe access y refresh nuevos y el refresh anterior ya no sirve

#### Scenario: Refresh reutilizado
- **WHEN** el app envía un refresh que ya fue rotado
- **THEN** la respuesta es de error con "Invalid token"

### Requirement: Logout móvil con blacklist
`POST /api/main/logout/` SHALL poner en la blacklist el refresh token recibido, de modo que MUST dejar de servir para `/api/main/refresh/`; un token inválido MUST rechazarse con "Invalid token".

#### Scenario: Logout invalida el refresh
- **GIVEN** un refresh válido
- **WHEN** el app llama a `/api/main/logout/` con ese refresh y después a `/api/main/refresh/` con el mismo
- **THEN** el logout responde éxito y el refresh posterior se rechaza con "Invalid token"

### Requirement: Operación solo sobre el propio usuario
El sistema SHALL ofrecer una comprobación única que rechace con "Invalid operation" una operación de cuenta en la que el usuario objetivo no es el usuario autenticado (RK-cadf2748d6bb, lectura a confirmar con `// TODO(review)`), y las APIs de cuenta MUST usarla.

#### Scenario: Usuario distinto
- **WHEN** la comprobación recibe un usuario objetivo distinto del autenticado
- **THEN** rechaza con "Invalid operation"

#### Scenario: Mismo usuario
- **WHEN** la comprobación recibe el propio usuario autenticado
- **THEN** deja seguir la operación

### Requirement: Contraseña y confirmación coinciden
El sistema SHALL ofrecer una validación única que, cuando un flujo recibe contraseña y confirmación, MUST rechazar con "Passwords don't match" si difieren (RK-5981af974822, lectura a confirmar con `// TODO(review)`).

#### Scenario: Confirmación distinta
- **WHEN** la validación recibe `abc12345` y `abc12346`
- **THEN** rechaza con "Passwords don't match"

### Requirement: Primer superusuario
El sistema SHALL incluir un script que cree un usuario con `isStaff` e `isSuperuser` en `true` a partir de email y contraseña, aplicando RK-41e4971eabe4 y RK-d7e39dcc3424.

#### Scenario: Crear el primer acceso
- **WHEN** el operador ejecuta el script con `admin@x.co` y una contraseña
- **THEN** existe el usuario `admin` con `isStaff` e `isSuperuser` y puede entrar por `/auth`
