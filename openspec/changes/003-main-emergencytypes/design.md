# Design

## Context

Tipos de emergencia del legado (`main/models.py` `EmergencyTypes`, `main/admin.py`
`EmergencyTypesAdmin`, `main/api.py` `EmergencyTypesView`); evidencia en
`orquestracao/003/evidencia.md`, achados y decisiones en `orquestracao/003/decisoes.md`. Catastro del
grupo "Administración" (D-06): en el legado solo el personal lo ve y lo modifica en el Django admin; la
app móvil y el formulario público lo leen sin login.

Sin reglas `RK-…` propias (`findRules` devuelve 0). RK-2dea2db73161 (guardar un tipo toca todas las
empresas) queda en el gancho central de 017 (D-21).

## Goals / Non-Goals

**Goals:**
- Reproducir el catastro del admin (lista con edición en línea, alta, edición, eliminación) y la API
  pública del legado.
- Dejar un almacenamiento de archivos reutilizable por las changes siguientes (032, 028, 011…).

**Non-Goals:**
- Regla de borrado de las tablas que apuntarán al tipo (017, 020, 033; A-003-06).
- Borrar archivos reemplazados o huérfanos (el legado no lo hace).
- Migrar datos del legado.

## Decisions

### Modelo de datos

```prisma
model EmergencyType {
  id          Int    @id @default(autoincrement())
  name        String                         // max 200 (validado en zod)
  icon        String                         // ruta relativa a MEDIA_ROOT, p. ej. "emergencies/7/derrame.png"
  market      String                         // idem; nombre del legado mantenido ("Marcador"), A-17
  markerColor String @default("red") @map("marker_color")
  area1       Int    @default(0) @map("area_1")
  area2       Int    @default(0) @map("area_2")
  area3       Int    @default(0) @map("area_3")

  @@map("main_emergencytypes")
}
```

Migración `npx prisma migrate dev --name 003_main_emergencytypes`. Ninguna FK. Las columnas siguen la
tabla del legado (evidencia § 2); `market` conserva el nombre erróneo del legado.

### Campos (orden del formulario)

| Campo | Etiqueta | Componente | Máscara | Comportamiento | Obligatorio | Columna de lista |
|---|---|---|---|---|---|---|
| name | Nombre | input | máx. 200 caracteres | editable en la lista | sí | sí (2ª) |
| icon | Icono | file (imagen) | PNG/JPEG/GIF/WEBP, máx. 5 MB | en edición muestra la imagen actual y permite reemplazarla, nunca vaciarla | sí al crear | sí, miniatura 48 px |
| market | Marcador | file (imagen) | PNG/JPEG/GIF/WEBP, máx. 5 MB | igual que `icon` | sí al crear | sí, miniatura 48 px |
| markerColor | Color del marcador | select | — | opciones de abajo; por defecto `red` | sí | no |
| area1 | Area de Incidencia 1 | input numérico entero | entero −2147483648…2147483647 | por defecto 0; editable en la lista | sí | sí |
| area2 | Area de Incidencia 2 | input numérico entero | idem | idem | sí | sí |
| area3 | Area de Incidencia 3 | input numérico entero | idem | idem | sí | sí |

Opciones de `markerColor` (valor gravado → rótulo, D-003-04): `blue` Azul, `green` Verde, `orange`
Naranja, `purple` Morado, `red` Rojo, `sky` Celeste, `yellow` Amarillo, en ese orden. Mapa único en
`lib/emergency-types.ts` (`MARKER_COLORS`).

El componente `file (imagen)` compone `Input type="file" accept="image/png,image/jpeg,image/gif,image/webp"`
con una vista previa `<img>` de 48 px de la imagen actual (sin biblioteca nueva).

### Mensajes de validación (los del Django es del legado cuando existen)

| Caso | Campo | Mensaje |
|---|---|---|
| vacío / ausente | cualquiera obligatorio | "Este campo es obligatorio." |
| `name` > 200 | `name` | "Asegúrese de que este valor tenga como máximo 200 caracteres (tiene N)." |
| área no entera | `area1`… | "Introduzca un número entero." |
| área fuera de rango | `area1`… | "Asegúrese de que este valor es menor o igual a 2147483647." / "…mayor o igual a -2147483648." |
| color fuera de la lista | `markerColor` | "Escoja una opción válida. X no es una de las opciones disponibles." |
| archivo no imagen permitida | `icon`/`market` | "Suba una imagen PNG, JPEG, GIF o WEBP." |
| archivo > 5 MB | `icon`/`market` | "El archivo supera el máximo de 5 MB." |

Forma del error: `400 {"<campo>": ["<mensaje>"]}` (001). Los nombres de campo en el error son los de la
API de pantalla (`name`, `icon`, `market`, `markerColor`, `area1`, `area2`, `area3`).

### Archivos (D-003-01, D-003-02, A-003-04) — `lib/media.ts`

- `MEDIA_ROOT` en `lib/env.ts` (opcional, por defecto `./data/media`, relativo a la carpeta de
  arranque) y en `.env.example` con comentario. La 034 lo monta como volumen.
- `saveUpload(file: File, dir: string): Promise<string>` valida tipo por los bytes iniciales (firma PNG,
  JPEG, GIF87a/89a, RIFF…WEBP; la extensión y el `type` del navegador no bastan) y tamaño ≤ 5 MB
  (5 242 880 bytes); nombre saneado: base del nombre original, caracteres fuera de `[A-Za-z0-9._-]` → `_`,
  extensión según el tipo detectado; si ya existe, añade `_` + 7 caracteres alfanuméricos aleatorios
  antes de la extensión (como `get_available_name` del Django). Devuelve la ruta relativa
  (`emergencies/7/derrame.png`). Escribe con `fs/promises` creando la carpeta.
- `mediaUrl(relPath)` → `/media/<relPath>`; `absoluteMediaUrl(relPath)` → origen de `APP_BASE_URL` +
  `/media/<relPath>`.
- Ruta pública `app/media/[...path]/route.ts` (`GET`): resuelve dentro de `MEDIA_ROOT`; cualquier
  segmento `..`, ruta absoluta o archivo inexistente → `404 {"detail": "No encontrado."}`; responde el
  archivo con `Content-Type` por extensión (png, jpg/jpeg, gif, webp; otro → `application/octet-stream`),
  `X-Content-Type-Options: nosniff` y `Cache-Control: public, max-age=3600`.
- Alta: en una transacción crea la fila con `icon`/`market` vacíos, guarda los dos archivos en
  `emergencies/<id>/` y actualiza las rutas; si algo falla, la transacción se revierte y los archivos ya
  escritos se borran. Así la ruta lleva el id real (el legado graba `emergencies/None/…`).
- Edición con archivo nuevo: guarda el nuevo en `emergencies/<id>/` y actualiza la ruta; el archivo
  anterior queda en disco (como el legado). Eliminación: borra la fila; los archivos quedan.

### Marcador (A-003-01, D-003-03) — `lib/emergency-types.ts`

- `markerUrl(t)` → `mediaUrl(t.market)` (relativo, como `market.url` del legado); `null` si `market`
  está vacío.
- `defaultMarkerUrl(t)` → origen de `APP_BASE_URL` + `/static/images/markers/<markerColor>.png`
  (el legado usa el dominio del `Site`).
- `public/static/images/markers/{blue,green,orange,purple,red,sky,yellow}.png`: 7 PNG 48×48 px, alfinete
  de mapa del color, fondo transparente, generados una vez por un script en `scripts/` sin dependencia
  nueva (o dibujados a mano) y commitados. Los originales del legado no están disponibles; quien los
  tenga solo sustituye los archivos.
- La lista muestra en "Marcador" la miniatura de `market`; si faltara, la imagen por defecto del color
  (`market_tag` del legado).

### API de pantalla `/api/main_emergencytypes` (convenciones de 001)

Representación: `{"id", "name", "icon", "market", "markerColor", "area1", "area2", "area3",
"iconUrl", "marketUrl"}` (`icon`/`market` = ruta relativa; `*Url` = `/media/…`).

| Operación | Detalle |
|---|---|
| `GET /api/main_emergencytypes` | `{items,total,page,size}`; `q` busca en `name` (contiene, sin distinguir mayúsculas); `ordering` en `id`, `name`, `area1`, `area2`, `area3` con `-`; sin `ordering`, `-id` (changelist del admin) |
| `GET /:id` | `200` o `404 {"detail": "No encontrado."}` |
| `POST` | `multipart/form-data` (`withApi(..., { multipart: true })`): `name`, `markerColor`, `area1`, `area2`, `area3`, `icon` (archivo), `market` (archivo); `area*` son obligatorios como en el admin (el formulario los trae prellenados con 0; vacíos → `400`); `markerColor` ausente → `red`; `201` con la representación |
| `PATCH /:id` | `application/json` (solo `name`, `markerColor`, `area1-3`) o `multipart/form-data` (además `icon`/`market` nuevos); solo los campos enviados cambian (D-001-01); `icon`/`market` enviados vacíos → `400` "Este campo es obligatorio." |
| `DELETE /:id` | `204`; `404` si no existe |

Las mismas reglas de validación en el formulario (antes de enviar) y en el servidor (zod; el servidor
manda).

### API pública del legado (A-13, D-10, A-003-01)

- `GET /api/main/emergencies/` → `200` lista JSON sin paginación, orden `id` creciente.
- `GET /api/main/emergencies/{id}/` → `200` objeto, o `404 {"detail": "No encontrado."}`.
- Cada objeto, exactamente con los nombres del legado:
  `{"id": 7, "name": "Derrame de crudo", "icon": "http://localhost:3000/media/emergencies/7/derrame.png",
  "market": "http://localhost:3000/media/emergencies/7/pin.png", "area_1": 0, "area_2": 0, "area_3": 0}`
  (`icon`/`market` con `absoluteMediaUrl`; vacío → `null`). Sin `marker_color`, `marker_url` ni
  `default_marker_url`.
- Sin login (`AllowAny`); solo `GET` (otro método → `405`). Rutas con y sin barra final responden igual.

### Pantallas

- **Lista** `/main_emergencytypes` (`app/(app)/(admin)/main_emergencytypes/page.tsx`): título "Tipos de
  Emergencia", acción principal "Nuevo"; sin búsqueda ni filtros (A-003-02); columnas: "ID" (enlace a la
  edición), "Nombre" (input en línea), "Area de Incidencia 1/2/3" (input numérico en línea, a la
  derecha), "Icono" y "Marcador" (miniaturas 48 px con `alt` = nombre); paginación de 001.
  Edición en línea (A-003-03): al cambiar una celda la fila se marca; botón "Guardar" (deshabilitado sin
  cambios y mientras envía) manda un `PATCH` JSON por fila cambiada con solo los campos cambiados;
  errores debajo de la celda; éxito con `sonner` ("Cambios guardados.") y recarga de la página actual.
- **Alta** `/main_emergencytypes/new`: título "Nuevo Tipo de Emergencia"; campos en el orden de la tabla;
  obligatorios con `*`; error junto al campo; al guardar vuelve a la lista con `sonner`
  ("Tipo de Emergencia creado.").
- **Edición** `/main_emergencytypes/[id]/edit`: título = nombre del tipo; prellenado; imágenes actuales
  visibles; "Guardar" envía solo lo cambiado (`multipart` si hay archivo nuevo, JSON si no);
  "Eliminar" (botón `destructive`) abre `AlertDialog` "¿Eliminar el tipo de emergencia «X»?"; confirmar
  → `DELETE`, `sonner` ("Tipo de Emergencia eliminado.") y vuelta a la lista; cancelar no hace nada.
  Id inexistente → estado vacío "No encontrado." con enlace a la lista.
- Migas: "Administración" › "Tipos de Emergencia" › (Nuevo | nombre). Estados de 001 (cargando, vacío,
  error, sin permiso).
- Navegación: una línea en `NAV_ITEMS` de `lib/navigation.ts`:
  `{ id: "main_emergencytypes", label: "Tipos de Emergencia", href: "/main_emergencytypes", group: "administracion", order: 0, requiresStaff: true }`.

### Acceso (D-06, D-003-05)

- Pantallas: dentro de `app/(app)/(admin)/`, cuyo layout recibe `requireStaff()` de la 035.
- API de pantalla: cada handler (lectura y escritura) exige personal (`isStaff` o `isSuperuser`): sin
  sesión `401`, sin personal `403` (formas de la 035). API pública y `/media/…`: sin login.
- Al empezar Implementar se hace merge de `build/volund`. Si existe `lib/auth/guards.ts` (035 juntada):
  se usa `requireApiUser`/`requireStaff` en cada handler con comentario `// D-06` y se añaden
  `/api/main/emergencies` y `/media/` a la lista de rutas públicas de la 035. Si no existe: cada handler
  lleva `// TODO(035): requireStaff` y los tests de acceso se escriben completos con
  `describe.skipIf(!existsSync("lib/auth/guards.ts"))`; tras el merge con la 035 corren y fallan hasta
  que la guarda exista, y el Juntar devuelve la change.

## Risks / Trade-offs

- [La 003 termina antes que la 035] → API sin guarda en la rama; los tests de acceso saltados se
  vuelven rojos tras el merge (D-003-05). Verificar acepta esos tests como saltados solo si
  `lib/auth/guards.ts` no existe en la rama.
- [Imágenes de marcador no originales] → mismo camino y formato; sustitución de archivo (D-003-03).
- [Archivos huérfanos en disco] → igual que el legado; limpieza fuera de alcance.
- [Sin índice único en `name`] → el legado tampoco lo tiene; nombres repetidos permitidos.

## Open Questions

- Regla de borrado de un tipo con emergencias, empresas o incidentes asociados (en el legado: cascada
  en emergencias; M2M se limpian): la deciden 017, 020 y 033 (A-003-06).
- Ninguna otra: `MEDIA_URL = '/media/'` y `STATIC_URL = '/static/'` confirmados en
  `settings/common.py`.
