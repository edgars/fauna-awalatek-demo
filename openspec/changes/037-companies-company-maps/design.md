# Design

## Context

Evidencia del legado (informes g1 y g2):

- `companies/models.py` `class Company`: `zone` FK → `maps.ZoneMap` con `on_delete=SET_NULL`, nula;
  `extra_zones`, `extra_points`, `extra_lines` `ManyToManyField` a ZoneMap, PointMap y LineMap.
- `companies/admin.py` fieldsets: grupo "Mapa y Zonas" (zone, extra_zones, extra_points, extra_lines);
  `filter_horizontal` para las M2M.
- getErModel: `companies_company.zone_id` (BIGINT nulo) → `maps_zonemap`; tablas
  `companies_company_extra_zones` (`company_id`, `zonemap_id`), `companies_company_extra_points`
  (`company_id`, `pointmap_id`), `companies_company_extra_lines` (`company_id`, `linemap_id`).
- `maps/models.py:33-39`: `ZoneMap.owner` → Company; `__str__` de ZoneMap "nombre, empresa" (g1).
- `main/context_processors.py`: centro del mapa = centroide de `company.zone` (`zone_centroid`);
  `main/views.py` geo_viewer: zoom 13 con zona (g1 L-02).

### Grupo "Mapa y Zonas" del formulario de empresa

| Campo | Etiqueta | Componente | Máscara | Comportamiento | Obligatorio | Columna de lista |
|---|---|---|---|---|---|---|
| zoneId | Zona (a confirmar) | select (lookup de `maps_zonemap`, muestra "nombre, empresa") | — | vacío permitido | no | no |
| extraZones | a confirmar | multiselect de `maps_zonemap` | — | — | no | no |
| extraPoints | a confirmar | multiselect de `maps_pointmap` | — | — | no | no |
| extraLines | a confirmar | multiselect de `maps_linemap` | — | — | no | no |

El grupo va entre "Imágenes y Wiki" y "Opciones de Emergencia", en el orden de los fieldsets del admin.

## Goals / Non-Goals

**Goals:**
- Romper el ciclo empresa ↔ mapas sin tocar el orden de 007-010 ni de 017 (D-03).
- Reproducir el grupo "Mapa y Zonas" del admin.
- Centrar el mapa en la zona de la empresa.

**Non-Goals:**
- Importar geometrías (039).
- Filtrar los selects por empresa propietaria (el legado no lo hace según los informes; ver Open Questions).

## Decisions

- **D-03** — esta change, posterior a 010, añade `zoneId` (`onDelete: SetNull`) y las tres N:N; ni 017 ni
  la fundación las crean.
- **N:N explícitas** — modelos Prisma `CompaniesCompanyExtraZone`, `CompaniesCompanyExtraPoint`,
  `CompaniesCompanyExtraLine` con `id`, `companyId`, `<mapa>Id`, único por par y `onDelete: Cascade` en las
  dos FKs (comportamiento de las tablas M2M de Django), manteniendo los nombres de tabla del legado.
- **Escritura en un solo paso** — la API de empresa recibe `extraZones`/`extraPoints`/`extraLines` como listas
  de ids y reemplaza las filas en la misma transacción que guarda la empresa; la extensión de hash de la
  empresa (D-21) se dispara por el guardado de la empresa.
- **D-07: centroide** — `getMapCenter(company)` calcula con `@turf/turf` `centroid` sobre el GeoJSON de
  `maps_zonemap.mpoly` y devuelve zoom 13; sin zona sigue el centro por defecto de 036
  (4.145152 / -73.613312 / zoom 6).
- **Borrar una zona** — la empresa que la tenía queda con `zoneId = null` (SET NULL); sus filas en
  `companies_company_extra_zones` se borran.

## Risks / Trade-offs

- [Borrar una zona: 007 la marca con PROTECT por `owner`, pero eso es otra FK] → aquí solo rige SET NULL.
- [Centroide de MultiPolygon fuera del polígono (formas cóncavas)] → igual que `centroid` de GEOS en el legado; aceptado.
- [Etiquetas sin confirmar] → no se inventa el texto: la Preparar las lee (Open Questions).

## Open Questions

- Preparar: leer `companies/models.py` (MCP `getSourceFile`) y fijar los `verbose_name`/`help_text` de `zone`,
  `extra_zones`, `extra_points` y `extra_lines` (etiquetas de la tabla de arriba).
- Preparar: confirmar en `companies/admin.py` si `zone` o las `extra_*` tienen `formfield_for_foreignkey` /
  `formfield_for_manytomany` que filtren por `owner` o por `is_block`.
- Preparar: confirmar en `companies/serializers.py` si la API de empresa del app (`CompanyViewSet`) expone
  `zone` o `extra_*`; si lo hace, añadir los campos a esa API.
