# Tasks

## 1. Lectura de archivos

- [ ] 1.1 Instalar `shapefile`, `jszip` y `@tmcw/togeojson` (D-28). Verificación: `npm ls shapefile jszip @tmcw/togeojson`.
- [ ] 1.2 `lib/maps/import/read-shp.ts`: lee `.shp` + `.dbf` (exige `.shx`), lee `.prj` si viene y rechaza CRS distinto de WGS84. Verificación: tests con un SHP de muestra por tipo de geometría y uno con `.prj` no WGS84.
- [ ] 1.3 `lib/maps/import/read-kmz.ts`: abre el `.kmz` con `jszip`, convierte el KML con `@tmcw/togeojson`. Verificación: test con un KMZ de muestra.
- [ ] 1.4 `lib/maps/import/normalize.ts`: promueve `Polygon`→`MultiPolygon` y `LineString`→`MultiLineString`, rechaza tipos incompatibles con la entidad (D-07). Verificación: tests unitarios.

## 2. Servicio de importación

- [ ] 2.1 `lib/maps/import/load.ts` `importFeatures(entity, companyId, addExtra, filename, features)` en una transacción Prisma: `name` = índice, `owner` = empresa, `displayInMap` = `addExtra`, `filename`, `createdAt` = ahora (reglas de `maps/load.py`). Verificación: tests de los escenarios de zonas, puntos y líneas.
- [ ] 2.2 Con `addExtra`, conectar los registros a `extra_zones`/`extra_points`/`extra_lines` de la empresa (037). Verificación: tests "Importar con/sin Mostrar en el mapa".
- [ ] 2.3 Corredores viales: implementar el mapeo confirmado por la Preparar (Open Questions). Verificación: test del escenario "Importar corredores".
- [ ] 2.4 Rollback ante error de lectura o de geometría. Verificación: test "Archivo corrupto" sin registros creados.

## 3. API y pantallas

- [ ] 3.1 `POST /api/maps/import/[entity]` (multipart; `entity` ∈ zones, points, lines, roads) solo `is_staff`/`is_superuser`; `400` por campo obligatorio, `403` sin permiso. Verificación: tests de acceso y validación.
- [ ] 3.2 Páginas `import-shp` e `import-kmz` bajo la lista de cada entidad (007-010) con shadcn `Form`, select Empresa, switch "Mostrar en el mapa" e inputs de archivo; botones "Importar SHP" / "Importar KMZ" en las listas. Verificación: test de render y envío.
- [ ] 3.3 Mensaje de resultado con el número de registros creados y retorno a la lista. Verificación: prueba manual con un archivo de muestra.

## 4. Línea de comandos

- [ ] 4.1 `scripts/import-zones.ts` y script `import-zones` en `package.json`, reutilizando `importFeatures`; código de salida distinto de cero si la empresa no existe. Verificación: test de los dos escenarios del comando.

## 5. Verificación

- [ ] 5.1 Un test por `#### Scenario:` de `specs/maps-import/spec.md`, todos en verde.
- [ ] 5.2 `openspec validate 039-maps-import --strict` pasa.
