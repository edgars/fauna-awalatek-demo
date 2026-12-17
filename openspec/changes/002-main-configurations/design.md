# Design

## Context

Legado: `main/models.py` `Configuration` (sin `ordering`, `__str__` = `key`), `main/admin.py`
(`list_display = ["key", "value"]`, sin búsqueda ni filtros), `main/api.py` `ConfigurationView`
(`ReadOnlyModelViewSet`, `AllowAny`, campos `key`, `value`), `maps/models.py`
`ZoneMap.is_within_zone_or_near_lines` (lee `ONLY_EMERGENCIES_WITHIN_ZONE` y `PROXIMITY_DISTANCE`).
Evidencia completa en `orquestracao/002/evidencia.md`; hallazgos y decisiones en
`orquestracao/002/decisoes.md`.

### Modelo de datos

| Campo Prisma | Columna | Tipo | Nulidad / default | Notas |
|---|---|---|---|---|
| id | id | Int autoincrement | PK | |
| key | key | String | NOT NULL | máx. 200 (validado en app), **sin** `@unique` (D-002-02) |
| value | value | String | NOT NULL | máx. 200 (validado en app) |

Modelo `MainConfiguration` con `@@map("main_configuration")`; migración
`npx prisma migrate dev --name 002_main_configuration`. En `prisma/schema.prisma` solo se añade el
modelo, sin tocar el resto.

### Formulario y lista

Títulos: lista "Configuraciones", alta "Nueva configuración", edición "Editar configuración"
(migas: Administración › Configuraciones › …). Campos en este orden (componentes del mapa de la 001):

| Campo | Etiqueta | Componente | Máscara | Comportamiento | Obligatorio | Columna de lista |
|---|---|---|---|---|---|---|
| key | Clave | input | — | `maxLength` 200 | sí | sí (1.ª) |
| value | Valor | input | — | `maxLength` 200 | sí | sí (2.ª) |

- Lista: sin búsqueda ni filtros (A-002-03), orden `id` descendente (el del admin), paginación
  D-001-02, acción principal "Nuevo"; cada fila abre la edición. Estados cargando, vacío, error.
- Edición: `PATCH` con solo los campos cambiados (D-001-01); "Eliminar" con `AlertDialog` de
  confirmación ("¿Eliminar la configuración «<clave>»?"); al confirmar, `DELETE` y vuelta a la lista
  con `sonner`; cancelar no cambia nada.
- Errores de validación de la API se muestran junto al campo (`FieldError`).

### API de pantalla `/api/main_configurations`

Construida con `withApi` de la 001 (errores DRF, guarda de escritura por `Origin`/`Content-Type`).

| Método | Ruta | Respuesta |
|---|---|---|
| GET | `/api/main_configurations?page=&size=` | `{"items":[{"id","key","value"}],"total","page","size"}`, orden `id` desc |
| POST | `/api/main_configurations` | `201` con `{"id","key","value"}` |
| GET | `/api/main_configurations/:id` | `{"id","key","value"}` o `404 {"detail":"No encontrado."}` |
| PATCH | `/api/main_configurations/:id` | solo los campos enviados; `200` con el registro |
| DELETE | `/api/main_configurations/:id` | `204` |

- Validación (zod, `lib/zod.ts`): `key` y `value` texto, `trim`, no vacíos, máximo 200. Faltante o
  vacío → `400 {"key": ["<mensaje>"]}`. `PATCH` valida solo lo enviado.
- `PUT` y otros métodos → `405` (opción `methods` de `withApi`).
- Toda ruta llama primero a `assertAdminApi(request)` de `lib/api/admin-guard.ts` (D-002-05, que
  sustituye a D-002-01): mientras no exista verificación de identidad y rol **niega todo** con
  `401 {"detail": "Las credenciales de autenticación no se proveyeron."}` y lleva
  `// TODO(review): D-002-05 requireStaff de la 035 (401/403)`. Las pantallas de alta y edición
  consultan `hasAdminAccess()` del mismo archivo y muestran "No tienes acceso a esta sección."; la
  lista muestra el mismo estado por el 401 de la API. Es el
  único punto que la change posterior a la 035 cambiará; ninguna ruta lo omite.

### API pública del app `/api/main/configurations` (A-16, D-10)

| Método | Ruta | Respuesta |
|---|---|---|
| GET | `/api/main/configurations` | array `[{"key","value"}]`, orden `id` asc, sin paginación, sin `id` |
| GET | `/api/main/configurations/:id` | `{"key","value"}`; inexistente o no numérico → `404 {"detail":"No encontrado."}` |

- Sin login: no llama a `assertAdminApi` ni a guardas de usuario; la 035 ya la lista como ruta
  exenta (AllowAny). Otros métodos → `405`.
- Archivos `app/api/main/configurations/route.ts` y `app/api/main/configurations/[id]/route.ts`. La
  ruta con barra final del legado (`/api/main/configurations/`) llega por el redirect 308 por defecto
  de Next.js; no se cambia `next.config.ts`.

### Lector de claves `lib/configuration.ts` (D-17, D-002-02, D-002-03)

- `getConfigurationValue(key: string): Promise<string | null>` — la fila de menor `id` con esa
  `key` (exacta), o `null`. `// TODO(review): D-002-02` (clave repetida).
- `isZoneRestrictionEnabled(): Promise<boolean>` — lee `ONLY_EMERGENCIES_WITHIN_ZONE` por `value`;
  devuelve `false` solo si el valor es exactamente `"OFF"`; ausente u otro valor → `true`.
  `// TODO(review): D-17 comportamiento ON/OFF`.
- `getProximityDistanceMeters(): Promise<number>` — `PROXIMITY_DISTANCE` en metros: entero según
  la sintaxis de `int(str)` de Python del legado (en los extremos solo espacios de la propiedad
  Unicode `White_Space`, que incluye U+0085 y excluye U+FEFF; A-002-09; signo `+`/`-`, dígitos
  con `_` simple entre ellos; A-002-08); ausente o no entero → `50`. `// TODO(review): D-002-03`.
- Constantes exportadas: `ONLY_EMERGENCIES_WITHIN_ZONE`, `PROXIMITY_DISTANCE`,
  `DEFAULT_PROXIMITY_DISTANCE = 50`.

### Navegación

Una línea en `NAV_ITEMS` de `lib/navigation.ts`: `{ id: "main_configurations", label:
"Configuraciones", href: "/main_configurations", group: "administracion", order: 0,
requiresStaff: true }`, sin reordenar las demás.

## Goals / Non-Goals

**Goals:**
- Reproducir el registro, la API pública y la lectura de claves del legado sin inventar campo,
  pantalla ni regla.

**Non-Goals:**
- Login y comprobación real de personal (035; D-002-05: hasta entonces se niega el acceso).
- Búsqueda, filtros, unicidad de clave, validación del valor por clave.
- Migrar datos del legado.

## Decisions

- **D-002-05** (sustituye a D-002-01) — API y pantallas de administración detrás de
  `assertAdminApi`/`hasAdminAccess`, que niegan (401) hasta conectar `requireStaff`; la API pública
  sigue sin sesión.
- **D-002-01** (sustituida por D-002-05) — API de escritura detrás de `assertAdminApi`, punto único que la change posterior a
  la 035 conecta a `requireStaff`; pantallas en `app/(app)/(admin)/`.
- **D-002-02** — sin unicidad en `key`; el lector usa la fila de menor `id`.
- **D-002-03** — `PROXIMITY_DISTANCE` no entero vale 50.
- **D-17** — leer `value`; solo `"OFF"` desactiva la restricción de zona; distancia en metros,
  por defecto 50.
- **Validación doble** — obligatorios y longitud en el formulario y en la API; la API tiene la
  última palabra.

## Risks / Trade-offs

- [Pantallas de Configuraciones inutilizables hasta conectar `requireStaff`] → aceptado (D-002-05):
  el acceso se niega con 401; la change posterior a la 035 cambia solo el cuerpo del punto único.
- [Clave repetida ignorada sin aviso] → aceptado (D-002-02); sugerencia futura: unicidad.
- [Clientes que no siguen el 308 de la barra final] → solo afecta a GET; ningún cliente HTTP común
  lo deja de seguir.

## Open Questions

_none_ (reglas sin verificar: ninguna; la change no tiene `RK-…`).
