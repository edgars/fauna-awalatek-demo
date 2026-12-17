# Design

## Context

Evidencia: relatorio g1 (lacuna L-03; achados "geometria tratada como texto livre", "campo created_at
ausente", "tipos e tamanhos herdados de ElementMap"), legado `maps/admin.py` (`ImportMixin`),
`maps/forms.py`, `maps/load.py`, `maps/models.py:9-25,31,103,117`,
`main/management/commands/import_zones.py`.

### Formularios de importación (`maps/forms.py`)

Importar SHP:

| Campo | Etiqueta | Componente | Máscara | Comportamiento | Obligatorio |
|---|---|---|---|---|---|
| company | Empresa | select de `companies_company` (muestra `name`) | — | — | sí |
| addExtra | Mostrar en el mapa | switch | — | default false | no |
| shp | a confirmar (archivo `.shp`) | file | — | acepta `.shp` | sí |
| dbf | a confirmar (archivo `.dbf`) | file | — | acepta `.dbf` | sí |
| shx | a confirmar (archivo `.shx`) | file | — | acepta `.shx` | sí |
| prj | a confirmar (archivo `.prj`) | file | — | acepta `.prj` | no |

Importar KMZ:

| Campo | Etiqueta | Componente | Máscara | Comportamiento | Obligatorio |
|---|---|---|---|---|---|
| company | Empresa | select de `companies_company` | — | — | sí |
| addExtra | Mostrar en el mapa | switch | — | default false | no |
| kmz | a confirmar (archivo `.kmz`) | file | — | acepta `.kmz` | sí |

### Reglas de `maps/load.py` (g1)

- Cada feature del archivo se convierte en un registro de la entidad destino.
- `name` = índice de la feature; `owner` = empresa elegida; `display_in_map` = "Mostrar en el mapa"; `filename` = nombre del archivo subido.
- Con "Mostrar en el mapa", los registros creados se añaden a `company.extra_zones` / `extra_points` / `extra_lines` según la entidad.
- Los registros importados se identifican por `created_at >= inicio de la importación`.
- Tipos destino: zona `MultiPolygon` (`mpoly`), punto `Point` (`point`), línea `MultiLineString` (`line`); SRID 4326.

## Goals / Non-Goals

**Goals:**
- Única vía de entrada de geometría, con las reglas de `load.py`.
- Importación atómica y repetible desde pantalla y desde línea de comandos.

**Non-Goals:**
- Dibujar o editar geometría a mano.
- Reproyección general de CRS (ver Open Questions).
- Importar atributos del `.dbf`/KML a columnas que `load.py` no mapea.

## Decisions

- **D-28 — bibliotecas**: `shapefile` lee `.shp` + `.dbf` (el `.shx` se exige como en el legado; el `.prj` se lee si viene); `jszip` abre el `.kmz` y `@tmcw/togeojson` convierte el `doc.kml` a GeoJSON.
- **D-07 — almacenamiento**: la geometría se guarda como GeoJSON en texto (SRID 4326); `Polygon` se promueve a `MultiPolygon` y `LineString` a `MultiLineString` para coincidir con los tipos del legado.
- **D-03 / D-06**: la M2M `extra_*` es de la 037; la importación solo es accesible para `is_staff`/`is_superuser`.
- **Transacción**: toda la importación de un archivo va en una transacción Prisma; si una feature falla, no se graba nada y se informa el error. (Decisión de implementación: el legado se apoyaba en la transacción del admin; confirmar en Open Questions.)
- **`.prj`**: sin `.prj` o con WGS84 se asume EPSG:4326; un `.prj` con otro CRS se rechaza con mensaje hasta que la Preparar confirme si `load.py` reproyecta.
- **Línea de comandos**: `npm run import-zones -- <companyId> <ruta>` reutiliza el mismo servicio que la pantalla (equivalente a `import_zones <company_id>`).
- **Rutas**: subrutas `import-shp` e `import-kmz` de la lista de cada entidad (como las URLs del `ImportMixin`), y `POST /api/maps/import/{zones|points|lines|roads}`.

## Risks / Trade-offs

- [Archivos grandes bloquean la petición] → límite de tamaño configurable por entorno y mensaje claro; sin cola (D-23 no tiene worker).
- [Diferencias entre `shapefile`/`togeojson` y GDAL del legado] → test con un archivo de muestra por tipo; comparar el número de features con el legado en la Preparar.
- [Corredores: mapeo de feature a `maps_road` no detallado en el relatorio] → Open Question; sin confirmación no se implementa una regla inventada.

## Open Questions

- Corredores viales: ¿cómo `load.py` convierte una feature en `maps_road` (crea `LineMap` + `Road`? qué `zone`?) — `getSourceFile asi-backend-develop/maps/load.py` y `maps/admin.py`.
- ¿`load.py` reproyecta cuando el `.prj` no es WGS84, o usa el SRID del `.prj` tal cual? — `maps/load.py`.
- ¿Qué hace exactamente `import_zones <company_id>` (de dónde lee los archivos, qué entidad crea, si marca `is_block`)? — `getSourceFile asi-backend-develop/main/management/commands/import_zones.py`.
- Rótulos de los campos de archivo y textos de éxito/error del admin — `maps/forms.py` y `maps/admin.py`.
- ¿`load.py` usa el índice desde 0 o desde 1 para `name`, y copia algún atributo (p. ej. `Name` del KML) a `description`/`tag`? — `maps/load.py`.
- ¿Un error en una feature aborta todo el archivo en el legado? — `maps/load.py`.
