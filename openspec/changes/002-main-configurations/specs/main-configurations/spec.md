# Spec Delta

## Purpose

Configuraciones: la aplicación SHALL mantener los pares clave/valor de `main_configuration` como lo
hacía el legado (registro del administrador, lectura pública del app móvil y lectura de las claves
que usa la validación de reportes).

## ADDED Requirements

### Requirement: Listar configuraciones
El sistema SHALL mostrar en `/main_configurations`, dentro del grupo "Administración", la lista
"Configuraciones" con las columnas "Clave" y "Valor", ordenada por `id` descendente y paginada
(`size` 100), sin búsqueda ni filtros; la API `GET /api/main_configurations` SHALL responder
`{"items","total","page","size"}` con ese orden.

#### Scenario: Abrir la lista
- **GIVEN** existen las configuraciones `PROXIMITY_DISTANCE`=`50` (id 1) y `ONLY_EMERGENCIES_WITHIN_ZONE`=`ON` (id 2)
- **WHEN** el administrador abre `/main_configurations`
- **THEN** ve la tabla con las columnas "Clave" y "Valor" y la fila de `ONLY_EMERGENCIES_WITHIN_ZONE` antes que la de `PROXIMITY_DISTANCE`
- **AND** no hay campo de búsqueda

#### Scenario: Lista paginada por la API
- **GIVEN** existen 101 configuraciones
- **WHEN** llega `GET /api/main_configurations?page=2`
- **THEN** la respuesta es `200` con `total` 101, `page` 2, `size` 100 y un solo ítem, el de menor `id`

### Requirement: Crear configuración
El sistema SHALL permitir crear una configuración en `/main_configurations/new` ("Nueva
configuración") con los campos, en este orden, "Clave" (`key`) y "Valor" (`value`), y la API
`POST /api/main_configurations` SHALL grabarla y responder `201` con `{"id","key","value"}`. Una
clave ya existente SHALL aceptarse (D-002-02).

#### Scenario: Guardar un registro válido
- **WHEN** el administrador rellena Clave `PROXIMITY_DISTANCE` y Valor `50` y guarda
- **THEN** el registro se graba en `main_configuration`, aparece la confirmación y la lista lo muestra

#### Scenario: Clave repetida aceptada
- **GIVEN** existe la configuración `PROXIMITY_DISTANCE`=`50`
- **WHEN** llega `POST /api/main_configurations` con `{"key": "PROXIMITY_DISTANCE", "value": "200"}`
- **THEN** la respuesta es `201` y existen dos filas con esa clave

### Requirement: Editar configuración
El sistema SHALL permitir editar una configuración en `/main_configurations/[id]/edit` ("Editar
configuración") con el formulario prellenado, enviando por `PATCH /api/main_configurations/:id`
solo los campos cambiados; un `id` inexistente SHALL responder `404 {"detail": "No encontrado."}`.

#### Scenario: Modificar un registro
- **GIVEN** la configuración `PROXIMITY_DISTANCE`=`50`
- **WHEN** el administrador la abre desde la lista, cambia Valor a `80` y guarda
- **THEN** el `PATCH` lleva solo `{"value": "80"}`, el registro se actualiza y la lista muestra `80`

#### Scenario: Registro inexistente
- **WHEN** llega `GET /api/main_configurations/999` sin ese registro
- **THEN** la respuesta es `404` con `{"detail": "No encontrado."}`

### Requirement: Eliminar configuración
El sistema SHALL permitir eliminar una configuración desde su edición tras una confirmación
explícita, por `DELETE /api/main_configurations/:id` (`204`).

#### Scenario: Eliminar con confirmación
- **GIVEN** la configuración `PROXIMITY_DISTANCE` abierta para edición
- **WHEN** el administrador pulsa "Eliminar" y confirma
- **THEN** el registro se borra de `main_configuration` y la lista deja de mostrarlo
- **AND** cancelar la confirmación no cambia nada

### Requirement: Validación de configuración
El sistema SHALL rechazar guardar una configuración con "Clave" o "Valor" vacíos o de más de 200
caracteres, en el formulario (error junto al campo) y en la API (`400 {"<campo>": ["<mensaje>"]}`),
sin grabar nada.

#### Scenario: Guardar sin un campo obligatorio
- **WHEN** el administrador guarda con Clave vacía
- **THEN** el formulario muestra un error junto a "Clave" y nada se graba
- **AND** `POST /api/main_configurations` con `{"key": "", "value": "50"}` responde `400` con un mensaje en `key`

#### Scenario: Valor demasiado largo
- **WHEN** llega `POST /api/main_configurations` con `value` de 201 caracteres
- **THEN** la respuesta es `400` con un mensaje en `value` y nada se graba

### Requirement: Acceso de administración a la API de pantalla
Toda ruta de `/api/main_configurations` SHALL pasar primero por el punto único
`assertAdminApi(request)` de `lib/api/admin-guard.ts` (D-002-01, D-06); `PUT` y los métodos no
declarados SHALL responder `405`.

#### Scenario: Todas las rutas pasan por el punto de acceso
- **WHEN** se ejecutan `GET`, `POST`, `GET /:id`, `PATCH /:id` y `DELETE /:id` de `/api/main_configurations` con `assertAdminApi` sustituido por uno que rechaza con `403`
- **THEN** las cinco respuestas son `403` y ningún registro cambia

#### Scenario: Método no permitido
- **WHEN** llega `PUT /api/main_configurations/1`
- **THEN** la respuesta es `405`

### Requirement: API pública de configuraciones del app móvil
El sistema SHALL exponer sin login, en la ruta del legado, `GET /api/main/configurations` con el
array `[{"key","value"}]` de todas las configuraciones ordenadas por `id` ascendente y sin
paginación, y `GET /api/main/configurations/:id` con `{"key","value"}`; un `id` inexistente o no
numérico SHALL responder `404 {"detail": "No encontrado."}` y cualquier otro método `405`
(A-16, D-10).

#### Scenario: Leer la lista sin login
- **GIVEN** existen `PROXIMITY_DISTANCE`=`50` (id 1) y `ONLY_EMERGENCIES_WITHIN_ZONE`=`OFF` (id 2)
- **WHEN** llega `GET /api/main/configurations` sin cookie ni `Authorization`
- **THEN** la respuesta es `200` con `[{"key": "PROXIMITY_DISTANCE", "value": "50"}, {"key": "ONLY_EMERGENCIES_WITHIN_ZONE", "value": "OFF"}]`

#### Scenario: Detalle inexistente
- **WHEN** llega `GET /api/main/configurations/abc`
- **THEN** la respuesta es `404` con `{"detail": "No encontrado."}`

#### Scenario: Escritura rechazada
- **WHEN** llega `POST /api/main/configurations` con un cuerpo JSON
- **THEN** la respuesta es `405` y nada se graba

### Requirement: Lectura de las claves de validación de reportes
El sistema SHALL leer las claves por el campo `value` en `lib/configuration.ts` (D-17): la
restricción de zona (`ONLY_EMERGENCIES_WITHIN_ZONE`) SHALL estar desactivada solo cuando el valor es
exactamente `OFF`; la distancia de proximidad (`PROXIMITY_DISTANCE`) SHALL estar en metros y valer
50 cuando la clave falta o no es un entero (D-002-03); con una clave repetida SHALL usarse la fila
de menor `id` (D-002-02).

#### Scenario: Restricción desactivada
- **GIVEN** `ONLY_EMERGENCIES_WITHIN_ZONE`=`OFF`
- **WHEN** se llama a `isZoneRestrictionEnabled()`
- **THEN** devuelve `false`, y devuelve `true` con el valor `ON`, con `off` o sin la clave

#### Scenario: Distancia por defecto
- **WHEN** se llama a `getProximityDistanceMeters()` sin la clave `PROXIMITY_DISTANCE`, o con el valor `50 m`
- **THEN** devuelve `50`, y devuelve `120` con el valor `120`

#### Scenario: Clave repetida
- **GIVEN** `PROXIMITY_DISTANCE`=`80` (id 3) y `PROXIMITY_DISTANCE`=`200` (id 7)
- **WHEN** se llama a `getProximityDistanceMeters()`
- **THEN** devuelve `80`

### Requirement: Navegación de configuraciones
El registro de navegación SHALL tener el ítem "Configuraciones" (`/main_configurations`) en el
grupo "Administración" con `requiresStaff`, visible solo para `isStaff` o `isSuperuser`.

#### Scenario: Ítem visible solo para personal
- **WHEN** `getNavigation` recibe un usuario con `isStaff=false` e `isSuperuser=false`, y después uno con `isStaff=true`
- **THEN** el primero no ve "Configuraciones" y el segundo la ve en "Administración"
