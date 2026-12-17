# Design

## Context

Stack del Architecture Canvas de RNC (diretiva del autor): Next.js + shadcn/ui, Prisma, sqlite,
docker-compose, sin SSO. El legado es Django 4 ("Chilasi"), con plantillas server-side, Django admin
para los catastros y una API DRF para la app móvil. La evidencia leída en el legado está en
`orquestracao/001/evidencia.md`; los achados y decisiones de esta change en
`orquestracao/001/decisoes.md`.

Esta change **no crea ninguna tabla, pantalla ni regla de dominio**. El modelo de datos de cada entidad
vive solo en el `design.md` de su change (A-001-01); las tablas M2M y entidades que el paquete ponía
aquí como "de referencia" están en sus changes dueñas (A-09).

## Goals / Non-Goals

**Goals:**
- Una aplicación que arranca vacía (`npm run dev` y `docker compose up --build`) con el layout común.
- Convenciones únicas (estructura, API, componentes, formatos, geometría) que las changes de entidad
  solo reutilizan.

**Non-Goals:**
- Pantallas de dominio, login y guardas (035), empresa activa (036), despliegue de producción (034).
- Migración de datos del legado.

## Decisions

### Stack y estructura

- **Una sola app Next.js** (App Router, TypeScript estricto, sin carpeta `src/`): pantallas y API en el
  mismo proceso (D-23). Gestor de paquetes `npm`; `package-lock.json` versionado.
- **Prisma + sqlite**: `prisma/schema.prisma` con `provider = "sqlite"` y `url = env("DATABASE_URL")`,
  sin ningún `model` en esta change. Cliente único en `lib/db.ts` (singleton en desarrollo). Si la
  versión estable de Prisma exige adaptador de driver o `prisma.config.ts`, se usa lo que su
  documentación indique para sqlite, sin cambiar `DATABASE_URL`.
- **Migraciones**: cada change que crea tablas genera su migración con
  `npx prisma migrate dev --name <NNN>_<descripcion>`; nunca se edita una migración ya juntada.
  El arranque (`npm run start` y el contenedor) ejecuta `prisma migrate deploy` antes de servir; sin
  migraciones es un no-op.
- **Pruebas (D-001-03)**: Vitest para unitarias y de API (route handlers llamados con `Request` reales
  contra un sqlite descartable creado por prueba con `prisma migrate deploy`), Playwright para el smoke
  y los e2e. Scripts: `test` (vitest run), `test:e2e` (playwright), `typecheck` (`tsc --noEmit`),
  `lint` (eslint de Next), `build`.

Estructura (rutas relativas a la raíz del repo):

```text
app/
  layout.tsx                 # <html lang="es">, fuentes, ThemeProvider, <Toaster/> de sonner
  (app)/                     # grupo autenticado: la 035 pone requireUser() en este layout
    layout.tsx               # AppShell: SidebarProvider + AppSidebar + cabecera con migas
    page.tsx                 # "/" Inicio provisional; la 042 lo sustituye por el Dashboard
    (admin)/                 # grupo "Administración": la 035 pone requireStaff() en este layout
      layout.tsx             # sin lógica en la 001; solo agrupa
  api/
    health/route.ts          # GET -> {"status":"ok"} tras SELECT 1 en la base; 503 si falla
components/
  ui/                        # generados por shadcn
  app-shell/                 # app-sidebar.tsx, page-header.tsx, breadcrumbs.tsx
  data/                      # data-table.tsx, list-filters.tsx, pagination-bar.tsx
  states/                    # loading-state.tsx, empty-state.tsx, error-state.tsx, forbidden-state.tsx
  form/                      # field.tsx, lookup.tsx, multi-select.tsx, date-field.tsx, date-time-field.tsx, readonly-field.tsx
lib/
  db.ts  env.ts  navigation.ts  format.ts  geo.ts
  api/                       # handler.ts, pagination.ts, errors.ts, request-guard.ts
prisma/schema.prisma
tests/                       # unit/, api/, e2e/
.env.example  Dockerfile  docker-compose.yml
```

Cada change de entidad usa `app/(app)/(admin)/<modulo>_<entidad>/` (catastros) o la ruta del legado
que su `design.md` indique (pantallas operativas), y `app/api/<modulo>_<entidad>/`. Los grupos entre
paréntesis no cambian la URL: la lista de países sigue en `/main_countries`.

### Layout común (guía visual de la build)

- **Barra lateral** (`Sidebar` de shadcn, colapsable; en < 768 px se abre como `Sheet`): cabecera con la
  marca, cuerpo con los grupos de `lib/navigation.ts`, pie con el menú del usuario (vacío en la 001; la
  035 añade "Salir"). Marca por defecto: el texto "Chilasi" (A-001-07); la 036 la sustituye por el
  logo, fondo y color de texto de la empresa activa y añade el selector de empresa en la cabecera.
- **Cabecera de página** (`PageHeader`): migas (`Breadcrumb`) arriba, título (`h1`) y a la derecha una
  única acción principal opcional (`Button`). `<title>` del documento: `"<título> · Chilasi"`.
- **Estados compartidos**: `LoadingState` (`Skeleton`), `EmptyState` (texto + acción opcional),
  `ErrorState` (mensaje + "Reintentar"), `ForbiddenState` ("No tienes acceso a esta sección.", el
  mismo texto del legado, RK-44f00407de5a; la 035 lo usa). Toda lista y formulario los usa.
- **Lista** (`DataTable` sobre `Table` + `Pagination`): filtros arriba, columnas que identifican primero,
  números a la derecha, fechas con `lib/format.ts`, tabla ancha con desplazamiento horizontal propio,
  paginación con "Página X de Y" y total.
- **Formulario**: etiqueta encima del campo, obligatorios marcados con `*`, error debajo del campo,
  botón Guardar con estado de envío y deshabilitado mientras envía (sin doble clic), confirmación con
  `sonner`. La edición envía solo los campos cambiados (D-001-01).
- **Tema**: variables CSS de shadcn en `:root` y `.dark`; ningún color fijo en el código. Rojo
  (`destructive`) solo para error y acción destructiva; situaciones con `Badge` y texto.
- **Accesibilidad**: todo operable por teclado, foco visible, nada se rompe a 1366 px ni a 390 px.

### Navegación (D-06)

`lib/navigation.ts` exporta los grupos y un registro de ítems; cada change añade su ítem en este archivo
(solo una línea nueva en su grupo, sin reordenar las demás):

```ts
export type NavGroupId = "operacion" | "administracion";
export type NavItem = {
  id: string;            // estable, p. ej. "dashboard", "main_countries"
  label: string;         // español, verbose_name del legado (A-10)
  href: string;
  group: NavGroupId;
  order: number;         // operación: 10 Dashboard, 20 Geovisor, 30 Emergencias, 40 Registrar
  external?: boolean;    // abre en pestaña nueva (Registrar)
  requiresStaff?: boolean; // true en todo el grupo "administracion"
};
export const NAV_GROUPS = [
  { id: "operacion", label: null },              // sin rótulo, como el menú del legado
  { id: "administracion", label: "Administración" },
] as const;
export const NAV_ITEMS: NavItem[] = [];           // vacío en la 001
export function getNavigation(user: { isStaff: boolean; isSuperuser: boolean } | null): ...
```

- `getNavigation` devuelve los grupos con sus ítems ordenados (operación por `order`, administración
  por `label` con `localeCompare("es")`), omite ítems `requiresStaff` cuando el usuario no es
  `isStaff` ni `isSuperuser` (o es `null`) y omite grupos vacíos.
- Ítems previstos (los añade la change dueña, no la 001): Dashboard `/` (042), Geovisor `/geo-viewer/`
  (043), "{event_name}s" o "Emergencias" `/emergencies/` (033/036), Registrar `/public/<slug>/` externo y
  solo con `allow_create_emergencies_by_web` (041); catastros de 002-031, 037 y 038 en "Administración".
- La función que resuelve un rótulo dinámico (`{event_name}s`) recibe el contexto de empresa de la 036;
  en la 001 los rótulos son texto fijo.

### Convenciones de la API web

Aplican a las APIs de las pantallas (`/api/<modulo>_<entidad>`, nombre ya usado por cada change:
`/api/main_countries`, `/api/companies_companies`, …). La API de la app móvil vive en los caminos del
legado (`/api/main/…`, `/api/emergencies/…`, D-10) y sigue el contrato de su change; no colide con
estas rutas porque ningún prefijo del legado lleva `_<entidad>` (evidencia § 1).

| Operación | Ruta | Respuesta |
|---|---|---|
| Lista | `GET /api/<e>?page=1&size=100&q=texto&<filtro>=valor&ordering=campo\|-campo` | `200 {"items": [...], "total": n, "page": p, "size": s}` |
| Consulta | `GET /api/<e>/:id` | `200 {…}` o `404 {"detail": "No encontrado."}` |
| Alta | `POST /api/<e>` | `201 {…}` |
| Edición | `PATCH /api/<e>/:id` con solo los campos cambiados | `200 {…}` |
| Baja | `DELETE /api/<e>/:id`, solo si la change lo declara | `204` |

- **Paginación (D-001-02)**: `page` desde 1; `size` por defecto 100 (el del Django admin del legado),
  mínimo 1, máximo 100; valores inválidos → `400 {"page": ["…"]}`. `q` busca en los campos que la change
  declare (los `search_fields` del admin legado). Sin `ordering`, el orden de la change o `id`.
- **Error de validación**: `400` con la forma del DRF del legado: `{"<campo>": ["<mensaje>"]}`; error
  sin campo en `"non_field_errors"`. Validación con `zod` en el servidor; `lib/api/errors.ts` convierte
  el `ZodError` a esa forma. Los mensajes son los de la change (los del legado cuando existen).
- **Otros errores**: `404 {"detail": "No encontrado."}`, `405` para método no declarado, `500
  {"detail": "Error interno."}` sin traza. `401`/`403` los define la 035.
- **Guarda de escritura** (`lib/api/request-guard.ts`): en `POST`, `PATCH`, `PUT` y `DELETE`, si llega
  cabecera `Origin` debe ser igual al origen de `APP_BASE_URL`, si no `403 {"detail": "Origen no
  permitido."}`; el cuerpo debe ser `application/json` (o `multipart/form-data` en las rutas con archivo
  que la change declare), si no `415 {"detail": "Tipo de contenido no soportado."}`. No hay CORS: la
  app y su API comparten origen (A-001-05).
- **Envoltorio** `lib/api/handler.ts`: `withApi(handler, { methods, multipart? })` aplica la guarda,
  captura `ZodError` → `400`, `NotFoundError` → `404` y cualquier otro error → `500` con log en
  servidor.

### Mapa de componentes (columna *Componente* de los `design.md`)

| Componente | shadcn/ui | Comportamiento común |
|---|---|---|
| `input` | `Input` | `maxLength` del campo cuando la change lo indica |
| `textarea` | `Textarea` | — |
| `textarea (JSON)` | `Textarea` monoespaciado | valida JSON al salir del campo |
| `select` | `Select` | opciones fijas de la change (choices del legado), muestra el rótulo, guarda el valor |
| `lookup` | `Popover` + `Command` (combobox) | busca por `q` en `GET /api/<e>`, muestra el nombre del registro (`__str__` del legado), nunca el id; vacío permitido si el campo es opcional |
| `multiselect …` | `Popover` + `Command` con casillas y `Badge` por elegido | mismo origen que `lookup`; envía la lista de ids |
| `toggle` / `switch` | `Switch` | — |
| `date` | `DateField`: `Input` con máscara `DD/MM/YYYY` + `Popover` con `Calendar` | ver locale |
| `date-time` | `DateTimeField`: fecha como `date` + `Input` de hora `HH:mm` | huso America/Bogota |
| `file` / `file múltiple` | `Input type="file"` (con `multiple`) | envío `multipart/form-data` |
| `read-only` | texto en `ReadonlyField` (etiqueta + valor) | nunca editable |

Una change que necesite otro componente lo compone con shadcn y lo añade a esta tabla en su propio
`design.md`; nunca una segunda biblioteca de UI.

### Locale y formatos (D-08)

- Locale `es-MX` (diretiva del autor) con huso `America/Bogota` (fato del legado). Todo formateo pasa
  por `lib/format.ts`; nunca `toLocaleString` suelto.
- `formatDate(value)`: campos solo-fecha (`DateTime` guardado a medianoche UTC) → `DD/MM/YYYY`
  formateado **en UTC**, para no mostrar el día anterior.
- `formatDateTime(value)`: instantes → `DD/MM/YYYY HH:mm` (24 h) en `America/Bogota`.
- `formatNumber(n)`: separadores de `es-MX` (`1,234.5`).
- `formatMoney(n)`: `COL` + espacio + número con dos decimales y separadores de `es-MX`
  (`COL 1,234.50`). Ningún campo monetario del legado se conoce hoy; queda disponible.
- `parseDateInput("DD/MM/YYYY")` → fecha UTC a medianoche o error "Fecha inválida. Use DD/MM/YYYY.";
  `parseDateTimeInput("DD/MM/YYYY", "HH:mm")` → instante interpretado en `America/Bogota`.
- `DateField` aplica la máscara `DD/MM/YYYY` mientras se escribe (solo dígitos, barras automáticas,
  máximo 10 caracteres) y abre el `Calendar` con `locale es` de `date-fns`.
- Sin máscaras de documento, teléfono o código postal y sin servicios de dirección (ViaCEP/IBGE): el
  legado no los tiene (A-001-03). Los límites de tamaño son el `maxLength` de cada change.

### Geometría (D-07)

- Columnas de geometría: `String` con GeoJSON (`Geometry`, no `Feature`), coordenadas `[lon, lat]` en
  SRID 4326. Nunca se escriben a mano en un formulario: se muestran en el mapa y entran por la
  importación (039).
- `lib/geo.ts` (dependencia `@turf/turf`): `parseGeometry(text, kinds)` (valida tipo `Point`,
  `MultiPolygon`, `MultiLineString` u otros que se pidan y que las coordenadas estén en rango),
  `pointInGeometry(lon, lat, geometry)`, `distanceToGeometryMeters(lon, lat, geometry)`,
  `centroid(geometry)` → `{lon, lat}`. Sin índice espacial; las changes filtran por empresa antes de
  calcular.

### Configuración por entorno

- `lib/env.ts` valida con `zod` al arrancar y falla con el nombre de la variable que falta.
- `.env.example` de la 001 (cada change añade las suyas, con comentario):

```dotenv
# Base de datos sqlite (ruta del archivo)
DATABASE_URL="file:./data/fauna.db"
# Origen público de la app; usado por la guarda de escritura y para montar URLs absolutas
APP_BASE_URL="http://localhost:3000"
# Puerto HTTP
PORT=3000
```

- Ningún secreto en el código ni en archivos versionados; `.env` en `.gitignore`.
- `Dockerfile` (multi-etapa, `node:lts-slim`, `npm ci`, `prisma generate`, `next build`, salida
  `standalone`) y `docker-compose.yml` con un solo servicio `app`, puerto `${PORT:-3000}`, `env_file:
  .env` y volumen nombrado `fauna-data` montado en `/app/data` (D-23). El arranque ejecuta
  `prisma migrate deploy` y luego el servidor. La 034 completa volumen de uploads y endurecimiento.

## Risks / Trade-offs

- [Sin índice espacial] → búsquedas por radio recorren las geometrías de la empresa; aceptable en el
  volumen del legado (D-07).
- [es-MX en vez de es-CO del legado] → mismo formato de fecha; sin campos monetarios conocidos (D-08).
- [Tamaño de página 100] → listas largas en móvil; la tabla desplaza dentro de sí misma (D-001-02).
- [Prisma sin modelos en la 001] → `prisma generate` avisa de que no hay modelos; es esperado hasta la
  035.
