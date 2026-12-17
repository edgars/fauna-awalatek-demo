# Tipos de Emergencia

## Why

El legado mantiene los tipos de emergencia (`main.EmergencyTypes`, tabla `main_emergencytypes`) en el
Django admin, solo para personal (`is_staff`), y los publica sin login en `GET /api/main/emergencies/`
para el formulario público y la app móvil. Cada tipo tiene nombre, icono, imagen de marcador, color de
marcador y tres áreas de incidencia. Emergencias, empresas e incidentes (017, 020, 033) dependen de él.

Depende de: 001-project-foundation. Usa la guarda de personal de 035-auth-and-access cuando ya está
juntada (D-003-05).

## What Changes

- Tabla `main_emergencytypes` con `name`, `icon`, `market`, `marker_color`, `area_1`, `area_2`, `area_3`
  (A-17); migración propia.
- Almacenamiento de archivos subidos reutilizable (`lib/media.ts`, `MEDIA_ROOT`) y ruta pública
  `/media/[...path]` (D-003-01); solo imágenes PNG/JPEG/GIF/WEBP hasta 5 MB (D-003-02).
- Siete imágenes de marcador por defecto en `/static/images/markers/<color>.png` (D-003-03).
- Pantallas del grupo "Administración", solo personal: lista `/main_emergencytypes` con nombre y áreas
  editables en la propia lista (A-003-03), alta `/main_emergencytypes/new`, edición
  `/main_emergencytypes/[id]/edit` con eliminación confirmada.
- API de pantalla `/api/main_emergencytypes` (lista, consulta, alta y edición `multipart/form-data`,
  `PATCH` parcial, `DELETE`).
- API pública del legado `GET /api/main/emergencies/` y `GET /api/main/emergencies/{id}/` con los campos
  del legado (A-13, D-10, A-003-01).
- Funciones `markerUrl` y `defaultMarkerUrl` para las changes de emergencias (A-003-01).
- Ítem "Tipos de Emergencia" en el grupo "Administración" de `lib/navigation.ts`.

## Capabilities

### New Capabilities

- `main-emergencytypes`: catastro de tipos de emergencia (pantallas, API de pantalla, API pública y
  archivos de icono y marcador).

### Modified Capabilities

_none_

## Out of scope

- Actualizar `updated_at`/hash de todas las empresas al guardar un tipo (RK-2dea2db73161): lo hace el
  gancho central de 017 (D-21).
- Regla de borrado de las tablas que apuntan al tipo (emergencias en cascada en el legado, M2M de
  empresas e incidentes): la decide cada change dueña (017, 020, 033), A-003-06.
- `marker_url`/`default_marker_url` en la API de mapa de emergencias: 033/043/045 usan las funciones de
  esta change.
- Borrar del disco el archivo reemplazado o el de un tipo eliminado (el legado no lo hace, A-003-04).
- Búsqueda y filtros en la lista (el admin del legado no los tiene, A-003-02).
- Migrar datos o archivos del legado.

## Impact

- `prisma/schema.prisma` (modelo nuevo) y migración `003_main_emergencytypes`.
- `lib/env.ts` y `.env.example`: variable `MEDIA_ROOT`.
- `lib/media.ts`, `lib/emergency-types.ts`, `app/media/[...path]/route.ts`,
  `app/api/main_emergencytypes/`, `app/api/main/emergencies/`,
  `app/(app)/(admin)/main_emergencytypes/`, `public/static/images/markers/`.
- `lib/navigation.ts`: una línea nueva en "Administración".
