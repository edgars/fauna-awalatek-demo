# Configuraciones

## Why

El legado guarda parámetros del sistema como pares clave/valor en `main_configuration`
("Configuración"/"Configuraciones"). Los mantiene un administrador en el admin de Django y los lee
sin login el app móvil (`GET /api/main/configurations/`) y la validación de reportes de emergencia
(`ONLY_EMERGENCIES_WITHIN_ZONE`, `PROXIMITY_DISTANCE`, D-17). La aplicación nueva debe preservar ese
registro, la API pública y la lectura de esas claves.

## What Changes

- Tabla `main_configuration` (`id`, `key`, `value`; texto hasta 200, ambos obligatorios, sin
  unicidad, D-002-02).
- Pantallas del grupo "Administración" (D-06): lista `/main_configurations`, alta
  `/main_configurations/new` y edición `/main_configurations/[id]/edit` con eliminación confirmada.
- API de pantalla `/api/main_configurations` (lista paginada, `GET /:id`, `POST`, `PATCH /:id`,
  `DELETE /:id`) que pasa por el punto único de acceso de administración `assertAdminApi`, que niega
  (401) hasta que la 035 aporte la verificación de identidad (D-002-05, sustituye a D-002-01).
- API pública del app móvil en la ruta del legado: `GET /api/main/configurations/` y
  `GET /api/main/configurations/<id>/`, sin login (A-16, D-10).
- Lector de claves `lib/configuration.ts` (D-17, D-002-02, D-002-03) que usan 007, 033, 041 y 045.
- Ítem de navegación "Configuraciones" en "Administración".
- Sin reglas `RK-…`: el legado no tiene reglas de negocio sobre esta tabla.

## Capabilities

### New Capabilities

- `main-configurations`: registro de configuraciones (lista, formularios, eliminación), API pública
  de lectura y lector de las claves usadas por la validación de reportes.

### Modified Capabilities

_none_

## Impact

- Depende de: 001-project-foundation.
- Prisma: modelo `MainConfiguration` (`@@map("main_configuration")`) y su migración.
- Código: `app/(app)/(admin)/main_configurations/*`, `app/api/main_configurations/*`,
  `app/api/main/configurations/*`, `lib/configuration.ts`, `lib/api/admin-guard.ts`, una línea en
  `lib/navigation.ts`.
- Changes que lo usan: 007-maps-zonemaps, 033-emergencies-emergencies, 041, 045 (lector de claves).

## Out of scope

- Login y la comprobación real de `isStaff`/`isSuperuser`: los da la 035; esta change deja las
  pantallas en el grupo `(admin)` y la API detrás de `assertAdminApi`, que hasta entonces niega el
  acceso (D-002-05).
- Búsqueda y filtros en la lista (el admin del legado no los tiene).
- Validar el contenido del valor según la clave (el legado no lo hace; D-002-03).
- Migrar datos del legado.
