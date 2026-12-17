# Importación SHP/KMZ de mapas

## Why

En el legado la geometría de zonas, puntos, líneas y corredores viales nunca se digita: entra por la
importación de archivos SHP o KMZ del Django admin (`maps/admin.py` `ImportMixin`, acciones
`import-shp` e `import-kmz`), con el formulario de `maps/forms.py` y las reglas de `maps/load.py`, y por
el comando `import_zones <company_id>` (`main/management/commands/import_zones.py`). Es el único camino
de entrada de geometría (relatorio g1, lacuna L-03 y achado "geometria tratada como texto livre"). El
paquete no tenía change para ello; D-28 fija las bibliotecas Node.

## What Changes

- Acciones "Importar SHP" e "Importar KMZ" en las listas de Administración de zonas (007), puntos (008), líneas (009) y corredores viales (010), solo para `is_staff`/`is_superuser` (D-06).
- Formulario de importación con Empresa obligatoria y "Mostrar en el mapa"; SHP exige `.shp`, `.dbf`, `.shx` y acepta `.prj` opcional; KMZ exige `.kmz`.
- Servicio de importación según `maps/load.py`: cada feature se convierte en un registro (`name` = índice, `owner` = empresa, `displayInMap` = "Mostrar en el mapa", `filename` = nombre del archivo, `createdAt` = ahora); con "Mostrar en el mapa" añade los registros a `extra_zones`/`extra_points`/`extra_lines` de la empresa (037).
- Geometría guardada como GeoJSON en texto, SRID 4326 (D-07).
- Script de línea de comandos equivalente a `import_zones <company_id>`.

## Capabilities

### New Capabilities

- `maps-import`: importación SHP/KMZ de zonas, puntos, líneas y corredores viales, por pantalla y por línea de comandos.

### Modified Capabilities

_none_

## Impact

- Depende de: 007-maps-zonemaps, 008-maps-pointmaps, 009-maps-linemaps, 010-maps-roads (tablas destino y sus listas), 017-companies-companies (empresa obligatoria), 037-companies-company-maps (M2M `extra_zones`, `extra_points`, `extra_lines`). Indirectamente 035-auth-and-access (acceso de administración).
- Dependencias npm nuevas: `shapefile`, `jszip`, `@tmcw/togeojson` (D-28); sin `ogr2ogr`/GDAL.
- API nueva `POST /api/maps/import/{zones|points|lines|roads}` (multipart, administración).
- Fuera de escopo: exportación de geometrías; import/export CSV/XLSX de corredores (queda en 010); API GeoJSON del app móvil (L-04); edición manual de geometría; reproyección de sistemas de coordenadas distintos de WGS84 hasta que la Preparar confirme el legado (ver design.md Open Questions).
