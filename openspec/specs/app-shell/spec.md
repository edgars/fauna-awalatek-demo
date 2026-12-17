# app-shell Specification

## Purpose

Esqueleto de la aplicación Fauna 2.0: layout y navegación, convenciones de API y de componentes,
configuración por entorno y geometría que toda change reutiliza.

## Requirements

### Requirement: Arranque de la aplicación
La aplicación SHALL arrancar sin ninguna tabla de dominio, aplicar las migraciones pendientes con `prisma migrate deploy` antes de servir y responder `GET /api/health` con `200 {"status":"ok"}` cuando la base de datos responde, o `503` cuando no responde.

#### Scenario: Arrancar con la base vacía
- **WHEN** el operador copia `.env.example` a `.env` y arranca la aplicación sin archivo de base de datos
- **THEN** se crea el archivo sqlite de `DATABASE_URL`, `GET /api/health` responde `200 {"status":"ok"}` y `/` muestra el layout

#### Scenario: Base de datos inaccesible
- **WHEN** `DATABASE_URL` apunta a una ruta donde no se puede abrir el archivo
- **THEN** `GET /api/health` responde `503`

### Requirement: Layout común
Toda pantalla autenticada SHALL renderizarse dentro del mismo layout: barra lateral con la marca y los grupos de navegación, migas de pan, título de la página y como máximo una acción principal a la derecha; el layout SHALL funcionar a 1366 px y a 390 px de ancho y ser operable por teclado.

#### Scenario: Página inicial
- **WHEN** el usuario abre `/`
- **THEN** ve la barra lateral con la marca "Chilasi", la miga "Inicio" y el título "Inicio"

#### Scenario: Pantalla estrecha
- **WHEN** el usuario abre `/` con 390 px de ancho
- **THEN** la barra lateral queda oculta tras un botón de menú que la abre y la cierra, y la página no tiene desplazamiento horizontal

### Requirement: Estados de pantalla
Las listas y formularios SHALL usar los componentes compartidos de estado: cargando, vacío, error con "Reintentar" y sin permiso con el texto "No tienes acceso a esta sección." (RK-44f00407de5a).

#### Scenario: Lista vacía
- **WHEN** una lista recibe `{"items": [], "total": 0}`
- **THEN** muestra el estado vacío en lugar de una tabla sin filas

#### Scenario: Error al cargar
- **WHEN** la carga de una lista responde `500`
- **THEN** muestra el estado de error y "Reintentar" vuelve a pedir los datos

### Requirement: Navegación
La navegación SHALL salir del registro `lib/navigation.ts`, con el grupo de operación (sin rótulo, ordenado por `order`) y el grupo "Administración" (ordenado por rótulo); los ítems marcados `requiresStaff` SHALL mostrarse solo a usuarios `isStaff` o `isSuperuser`, y un grupo sin ítems visibles SHALL omitirse. No SHALL existir ítems "Reportes", "Products", "Configuración" ni "Perfil".

#### Scenario: Usuario sin rol de personal
- **WHEN** el registro tiene "Dashboard" (operación) y "Paises" (Administración, `requiresStaff`) y `getNavigation` recibe un usuario con `isStaff=false` e `isSuperuser=false`
- **THEN** devuelve solo el grupo de operación con "Dashboard"

#### Scenario: Usuario de personal
- **WHEN** el mismo registro se evalúa para un usuario con `isStaff=true`
- **THEN** devuelve el grupo de operación y el grupo "Administración" con "Paises"

#### Scenario: Registro vacío
- **WHEN** el registro no tiene ítems
- **THEN** la barra lateral muestra solo la marca, sin grupos

### Requirement: Errores de la API web
Los errores de validación de toda API de pantalla SHALL responder `400` con la forma `{"<campo>": ["<mensaje>"]}` y el error sin campo en `non_field_errors`; un registro inexistente SHALL responder `404 {"detail": "No encontrado."}`.

#### Scenario: Cuerpo inválido
- **WHEN** llega un `POST` con un campo obligatorio `name` vacío a una ruta construida con `withApi`
- **THEN** la respuesta es `400` con `{"name": ["<mensaje>"]}`

### Requirement: Convenciones de la API web
Toda API de pantalla SHALL exponerse en `/api/<modulo>_<entidad>` con lista paginada `{"items","total","page","size"}` (`page` desde 1, `size` por defecto 100 y máximo 100, `q`, filtros y `ordering`), `GET /:id`, `POST`, `PATCH /:id` con solo los campos cambiados y `DELETE /:id` solo cuando la change lo declare.

#### Scenario: Tamaño de página fuera de rango
- **WHEN** llega `GET /api/<e>?size=500`
- **THEN** la respuesta es `400` con `{"size": ["<mensaje>"]}`

#### Scenario: Edición parcial
- **WHEN** llega `PATCH /api/<e>/1` con solo `{"name": "Nuevo"}` sobre un registro con `name` y `description`
- **THEN** solo `name` cambia y `description` conserva su valor

### Requirement: Guarda de escritura
Las peticiones `POST`, `PATCH`, `PUT` y `DELETE` a la API SHALL rechazarse con `403 {"detail": "Origen no permitido."}` cuando la cabecera `Origin` existe y difiere del origen de `APP_BASE_URL`, y con `415 {"detail": "Tipo de contenido no soportado."}` cuando el cuerpo no es `application/json` (o `multipart/form-data` en rutas declaradas con archivo).

#### Scenario: Origen ajeno
- **WHEN** llega un `POST` con `Origin: https://otro.example` y `APP_BASE_URL=http://localhost:3000`
- **THEN** la respuesta es `403` y no se ejecuta el handler

#### Scenario: Formulario HTML simple
- **WHEN** llega un `POST` sin `Origin` con `Content-Type: application/x-www-form-urlencoded` a una ruta JSON
- **THEN** la respuesta es `415` y no se ejecuta el handler

### Requirement: Configuración por entorno
El sistema SHALL leer toda la configuración (base de datos, origen público, puerto, secretos) de variables de entorno documentadas en `.env.example`, validarlas al arrancar y fallar nombrando la variable ausente; ningún secreto SHALL existir en el código ni en archivos versionados.

#### Scenario: Variable obligatoria ausente
- **WHEN** la aplicación arranca sin `DATABASE_URL`
- **THEN** el arranque falla con un mensaje que nombra `DATABASE_URL`

### Requirement: Geometría compartida
Las geometrías SHALL guardarse como texto GeoJSON (objeto `Geometry`, SRID 4326, coordenadas `[lon, lat]`) y los cálculos espaciales SHALL hacerse en `lib/geo.ts` con `@turf/turf`: validación por tipo, punto dentro de geometría, distancia en metros y centroide.

#### Scenario: Punto dentro de una zona
- **WHEN** se evalúa el punto lon -73.60, lat 4.15 contra un `MultiPolygon` que lo contiene
- **THEN** `pointInGeometry` devuelve `true`, y devuelve `false` para lon -70.00, lat 4.15

#### Scenario: GeoJSON inválido
- **WHEN** `parseGeometry` recibe `{"type":"Point","coordinates":[200, 4]}` pidiendo `Point`
- **THEN** devuelve un error de coordenadas fuera de rango
