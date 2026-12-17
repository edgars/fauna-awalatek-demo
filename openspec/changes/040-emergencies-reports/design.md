# Design

## Context

El legado (`asi-backend-develop/emergencies/views.py`, `emergencies/urls.py`) expone, junto a la lista web de
emergencias, dos informes. Ambos requieren sesión web y trabajan sobre la empresa seleccionada en la sesión
(`selected_company_id`, ver 036-company-context).

**Exportación Excel `/emergencies/excel/`**

Filtros (los mismos de la lista `/emergencies/` de la 033, pasados por query string):

| Filtro | Etiqueta (legado) | Origen de las opciones | Se aplica sobre |
|---|---|---|---|
| tipo | Tipo de Emergencia | `company.emergencies_allowed` | `emergency_type` |
| zona | Bloque | `company.zones` | `company_zone` |
| fecha inicial | Fecha de Inicio | — | `start_time` |
| fecha final | Fecha de Fin | — | `start_time` |
| usuario | Usuario | — (a confirmar) | `user_created` |

Orden de filas: `-start_time` (como la lista).

Columnas:

1. Si la empresa tiene `ExcelConfig` (1:1, 021) con columnas `ExcelColumnConfig`, se usan esas columnas en orden
   ascendente de `position` (default 1). Cada columna tiene `header_title` (100), `column_name` (100) y
   `processing_method` (100) (evidencia g2: `companies/models.py`).
2. Si no, se usa el mapeo por defecto `DEFAULT_EXCEL_COLUMNS_MAPPING` del legado, con estos encabezados, en este
   orden: Código, Fuente de Reporte, Tipo Reporte, Bloque, Especie, Ubicación, Corredor Vial, latitud, longitud,
   Fecha de Inicio, Fecha de Fin, Estado, Usuario, description.
3. En ambos casos se agrega la URL pública de la emergencia; la imagen se incluye solo cuando el indicador de
   imagen está activo.

El campo de la emergencia detrás de cada encabezado por defecto no está trazado en el informe g4: no se deriva
del nombre del encabezado (ver Open Questions).

**PDF `/emergencies/pdf/<id>/`**

Plantilla `basic-report`, tamaño de página Letter, márgenes de 0.75in en los cuatro lados. La acción *PDF* está
en la columna *Acciones* de la lista (ver, editar, PDF).

## Goals / Non-Goals

**Goals:**
- Reproducir el Excel y el PDF del legado sin inventar columnas, filtros ni contenido.
- Un único módulo de consulta de emergencias filtradas, compartido por la lista de la 033 y el Excel, para que
  los dos devuelvan siempre las mismas filas.

**Non-Goals:**
- Editar la configuración de columnas (es de la 021).
- Informes nuevos (los ítems "Reportes"/"Products" del menú legado están ocultos y no tienen contenido).
- Migrar datos.

## Decisions

- **D-14** — el Excel y el PDF viven en esta change; la 033 solo enlaza a ellos desde la lista.
- **D-08** — fechas en `DD/MM/YYYY` (locale es-MX de la fundación) y horas convertidas al huso `America/Bogota`
  tanto en el Excel como en el PDF.
- **D-05 / D-27** — mismas condiciones de acceso que la lista (administrador de empresa o staff), sin permisos
  finos.
- **Filtro de empresa en el servidor** — la empresa sale siempre de la sesión (036), nunca de un parámetro de la
  URL; un `id` de otra empresa en `/emergencies/pdf/<id>/` responde `404`.
- **Consulta compartida** — `lib/emergencies/query.ts` (o el módulo equivalente creado por la 033) recibe los
  filtros y la empresa y lo usan la lista y el Excel.
- **Bibliotecas** — `exceljs` para el `.xlsx` (soporta imágenes incrustadas) y `@react-pdf/renderer` para el PDF
  (sin navegador headless dentro del contenedor, coherente con D-23: un único servicio `app`). Letter = 612x792
  pt; 0.75in = 54 pt.
- **URL pública** — se construye con la URL base de la app (variable de entorno `APP_BASE_URL`) más la ruta de
  confirmación pública de la 041 (`/emergencies/public/<pk>`).

## Risks / Trade-offs

- [Mapeo encabezado→campo mal adivinado] → no se implementa ningún encabezado por defecto sin su campo
  confirmado en `DEFAULT_EXCEL_COLUMNS_MAPPING`; hasta entonces la tarea queda bloqueada en Preparar.
- [`processing_method` con semántica desconocida] → se implementa solo lo que el legado muestre; un método no
  reconocido escribe el valor crudo y deja `// TODO(review)`.
- [Excel grande con imágenes] → la imagen solo se incluye con el indicador activo; se usa la miniatura de la 032.
- [`@react-pdf/renderer` no reproduce exactamente el HTML del legado] → se reproduce el contenido y el formato
  de página, no el píxel.

## Open Questions

La Preparar debe confirmar en el legado por el MCP de RNC antes de implementar:

- `getSourceFile asi-backend-develop/emergencies/views.py` (y el módulo donde esté `DEFAULT_EXCEL_COLUMNS_MAPPING`,
  probablemente `emergencies/utils.py` o `settings`): campo de la emergencia de cada encabezado por defecto
  (Código, Ubicación, Especie, Tipo Reporte, description), formato de fechas, nombre del archivo descargado y
  nombre de la hoja (¿`ExcelConfig.report_name`?).
- Qué es y de dónde viene el indicador de imagen (parámetro de la URL, campo de `ExcelConfig` u otro) y qué imagen
  se escribe (primera imagen, miniatura, `avatar_url`).
- Valores posibles de `ExcelColumnConfig.processing_method` y qué hace cada uno; cómo se interpreta
  `column_name` (campo directo, ruta con relaciones).
- Encabezado y posición de la columna de URL pública; ruta exacta de la URL pública en el legado
  (`/emergencies/public/<pk>` o `/detail/<id>/`).
- Filtro de usuario: qué usuarios ofrece el select de la lista y cómo llega al Excel.
- `getSourceFile asi-backend-develop/emergencies/templates/.../basic-report*.html` (plantilla del PDF): secciones,
  campos y rótulos, si incluye mapa estático (`maps/<id>_map.png`, Mapbox) e imágenes.
