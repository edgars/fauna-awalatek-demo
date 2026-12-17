# Vínculo empresa ↔ mapas

## Why

En el legado `companies_company.zone_id` apunta a `maps_zonemap` y las tablas de mapas
(`maps_zonemap`, `maps_pointmap`, `maps_linemap`, `maps_road`) apuntan a `companies_company` por
`owner_id` (getErModel, informes g1 "007/017 ciclo de FK" y g2 "017 x 007-010 dependência circular").
Con D-03 la 017 se crea antes de los mapas y sin `zone` ni `extra_*`; esta change cierra el ciclo
después de los mapas.

## What Changes

- Columna `companies_company.zoneId` (nula, FK `maps_zonemap`, `ON DELETE SET NULL`).
- Relaciones N:N `companies_company_extra_zones`, `companies_company_extra_points`,
  `companies_company_extra_lines`.
- Grupo "Mapa y Zonas" (zone, extra_zones, extra_points, extra_lines) en el formulario de empresa de 017,
  con un select y tres multiselects.
- API de empresa (`/api/companies_companies`) lee y escribe `zoneId`, `extraZones`, `extraPoints`, `extraLines`.
- Centro del mapa de la empresa activa = centroide de su zona, zoom 13 (completa `getMapCenter` de 036).

## Capabilities

### New Capabilities

- `companies-company-maps`: zona y elementos extra de mapa de la empresa y su uso para centrar el mapa.

### Modified Capabilities

_none_

## Impact

- Depende de: 007-maps-zonemaps, 008-maps-pointmaps, 009-maps-linemaps, 010-maps-roads, 017-companies-companies.
  Si 036-company-context ya está aplicada, se completa su `getMapCenter`; si no, 036 lo usará al aplicarse.
- Prisma: `CompaniesCompany.zoneId` + tres relaciones N:N explícitas; migración propia.
- Código: formulario y API de empresa de 017 (`app/companies_companies/...`, `app/api/companies_companies/...`),
  `lib/company-context.ts#getMapCenter`.
- La fundación (001) deja de declarar `companies_company_extra_*` como tablas de referencia y 017 deja de
  declarar `zoneId`/`extraZones`/`extraPoints`/`extraLines` (corrección que aplica la Preparar de esas
  changes, D-01).
- Fuera de alcance: importación SHP/KMZ que añade a `extra_*` (039-maps-import, D-28); API de mapas del app;
  geovisor y su dibujo de líneas/zonas extra; `owner_id` de las tablas de mapas (007-010).
