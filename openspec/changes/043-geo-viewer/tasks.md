# Tasks

## 1. Datos

- [ ] 1.1 `lib/geo-viewer/layers.ts`: para la empresa activa (036) devuelve centro (centroide con `@turf/centroid` o default 4.145152/-73.613312 zoom 6), emergencias ON con `markerUrl`/`defaultMarkerUrl`, zonas con `displayInMap` y líneas extra (037) como GeoJSON. Verificación: tests unitarios con semilla de dos empresas.
- [ ] 1.2 `GET /api/geo-viewer` con la salida de 1.1; empresa de la sesión, `401` sin sesión. Verificación: tests de acceso y de aislamiento entre empresas.
- [ ] 1.3 Imágenes de la emergencia para el modal reutilizando el servicio de la 032. Verificación: test del escenario "Modal de la emergencia".

## 2. Pantalla

- [ ] 2.1 Instalar `leaflet` y `react-leaflet`; componente de mapa cargado con `dynamic(..., { ssr: false })`. Verificación: `npm run build` sin errores de SSR.
- [ ] 2.2 Página `/geo-viewer/` e ítem "Geovisor" en el menú (D-06); redirección al login sin sesión. Verificación: test de render y de redirección.
- [ ] 2.3 Capa de zonas (colores, opacidad, tooltip) y botones de encuadre con shadcn `Button`; capa de líneas con su color. Verificación: test de componente con dos zonas.
- [ ] 2.4 Marcadores y modal shadcn `Dialog` con descripción, inicio, fin (DD/MM/YYYY HH:mm, America/Bogota) y `Carousel`. Verificación: test de componente.

## 3. Token de Mapbox

- [ ] 3.1 Leer `MAPBOX_TOKEN` en el servidor y pasarlo a la página en tiempo de ejecución; añadir `MAPBOX_TOKEN=` a `.env.example`; aviso `Alert` sin token. Verificación: tests de los escenarios "Token configurado" y "Sin token".
- [ ] 3.2 Comprobación en CI: `grep -rE "pk\.[A-Za-z0-9_-]{20,}" src .next` sin resultados. Verificación: script `npm run check:secrets` en verde.

## 4. Verificación

- [ ] 4.1 Un test por `#### Scenario:` de `specs/geo-viewer/spec.md`, todos en verde.
- [ ] 4.2 `openspec validate 043-geo-viewer --strict` pasa.
