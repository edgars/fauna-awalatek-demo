# Design

## Context

Contrato del legado según el informe g4 (`emergencies/api.py`, `emergencies/serializers.py`, rutas en
`asi-backend/urls.py`):

| Ruta | Verbo | Comportamiento del legado |
|---|---|---|
| `/api/emergencies/` | GET | emergencias de las empresas del usuario, `status` = `ON` |
| `/api/emergencies/last/` | GET | variante `last` del mismo conjunto (semántica a confirmar) |
| `/api/emergencies/` | POST | crea; valida RK-290699b827e7, RK-1076a72b3148, RK-4849c09b7399 (`serializers.py:66`, `:71`, `:81`) |
| `/api/emergencies/<id>/` | GET/PUT/PATCH | CRUD del `ModelViewSet` (alcance a confirmar) |
| `/api/emergencies/<id>/` | DELETE | solo `user_created`; otro usuario → `401` (`DestroyModelOwnerMixin`) |
| `/api/emergencies/images/<emergency_id>/` | POST | multipart `image` + `name`; `user_created` = usuario autenticado; `serializer.save(model=emergency)` |
| `/api/emergencies/images/<emergency_id>/` | DELETE | borra la imagen (identificación de la imagen a confirmar) |

Campos de imagen calculados y de solo lectura en el serializer: `thumbnail`, `width`, `height`, `register_date`,
`user_created`.

Reglas de creación:

| Clave | Regla | Origen |
|---|---|---|
| RK-290699b827e7 | Latitud y longitud obligatorias | `serializers.py:66` |
| RK-1076a72b3148 | La compañía es obligatoria | `serializers.py:71` |
| RK-4849c09b7399 | El punto (lon, lat) debe estar dentro de `company.zone.mpoly`; si no, error de fuera de la zona de cobertura | `serializers.py:81` |

## Goals / Non-Goals

**Goals:**
- Que el app móvil existente funcione contra el nuevo backend sin cambios de rutas (D-10).
- Cada RK aplicada en un único punto del código con su comentario.

**Non-Goals:**
- Cambiar el formato de respuesta del legado o versionar la API.
- Endpoints de usuario/cuenta (044), dispositivos v1 y endpoints de prueba de push.

## Decisions

- **D-10** — rutas del legado (`/api/emergencies/...`) en Route Handlers de Next.js, autenticadas por el JWT de la 035
  (`Authorization: Bearer <access>`); sin JWT válido → `401`.
- **D-15** — el único borrado físico de una emergencia es `DELETE /api/emergencies/<id>/` por su creador; la web no
  tiene borrado.
- **D-07** — RK-4849c09b7399 se evalúa con `@turf/turf` `booleanPointInPolygon(point([lon, lat]), zona)` sobre el
  GeoJSON de `company.zone` (037); sin índice espacial.
- **D-17** — se lee `Configuration` por la clave `value` (no `values`); con `ONLY_EMERGENCIES_WITHIN_ZONE` = `OFF`
  se acepta cualquier punto y RK-4849c09b7399 no se aplica; con `ON` (o ausente, a confirmar) se aplica.
- **D-09** — `POST` de imagen usa el servicio de la 032 (redimensionado > 2 MB a lado 2048 JPEG 90 con rotación EXIF,
  miniatura 300x300) y liga la imagen a la emergencia `emergency_id`; la notificación por imagen (RK-339f49ce3eaf)
  la aplica el servicio de la 032, no esta change.
- **Creación por el servicio de la 033** — el `POST` llama al mismo servicio de creación que el formulario público,
  que ya dispara la notificación de creación; esta change no duplica la regla.
- **Filtro por empresas del usuario** — la consulta usa la M2M usuario–empresas (028); una emergencia de otra
  empresa responde `404` en las rutas por `id`.
- **Errores de validación** — `400` con el mensaje por campo (contrato de la fundación), usando el texto del legado
  de cada RK.

## Risks / Trade-offs

- [El app espera un JSON con forma exacta] → el serializer del legado se confirma en Preparar y se reproduce campo a
  campo; test de contrato con un fixture de respuesta.
- [`401` en vez de `403` para borrar ajeno] → se mantiene el `401` del legado porque el app puede depender de él.
- [Empresa sin zona definida] → comportamiento a confirmar; hasta entonces `// TODO(review): RK-4849c09b7399`.

## Open Questions

La Preparar debe confirmar en el legado por el MCP de RNC (`getSourceFile`):

- `asi-backend-develop/emergencies/serializers.py`: campos de lectura y escritura del serializer de emergencia
  (anidados de tipo, imágenes, empresa), textos exactos de los errores de RK-290699b827e7, RK-1076a72b3148 y
  RK-4849c09b7399, qué pasa si la empresa no tiene `zone`, y si `serializers.py:81` consulta
  `ONLY_EMERGENCIES_WITHIN_ZONE` / `PROXIMITY_DISTANCE` (como `ZoneMap.is_within_zone_or_near_lines` de
  `maps/models.py:63-80`) o solo `mpoly.contains`.
- `asi-backend-develop/emergencies/api.py`: semántica de `last/` (última emergencia, últimas N), paginación, si
  `PUT`/`PATCH` están habilitados, si la creación verifica que la empresa enviada pertenezca al usuario, y cómo se
  identifica la imagen en el `DELETE` de `/api/emergencies/images/<emergency_id>/` y quién puede borrarla.
- Valor de `ONLY_EMERGENCIES_WITHIN_ZONE` cuando la clave no existe en `Configuration`.
