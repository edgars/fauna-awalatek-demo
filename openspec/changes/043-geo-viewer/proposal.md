# Geovisor

## Why

El segundo ítem del menú del legado es el Geovisor (`/geo-viewer/`, `main/views.py` `geo_viewer` +
`main/templates/main/_map.html`): un mapa Leaflet con fondo satelital de Mapbox que muestra las
emergencias activas de la empresa seleccionada, sus líneas extra y sus zonas marcadas para mostrarse en
el mapa. No tenía change en el paquete (relatorio g1 lacuna L-02; relatorio g4 L-G4-03 y tabla de rutas).
El legado además tiene un token de Mapbox literal en un template (g4, achado "segredo do Mapbox"); en
la app nueva el token solo viene de entorno.

## What Changes

- Página `/geo-viewer/` (Geovisor) para usuarios con acceso web (D-05), filtrada por la empresa activa (036).
- Mapa centrado en el centroide de la zona de la empresa (zoom 13) o, sin zona, en lat 4.145152 / lon -73.613312, zoom 6.
- Capas: emergencias con estado activo (marcador del tipo, modal con descripción, inicio, fin y carrusel de imágenes), líneas extra de la empresa y zonas con "Mostrar en el mapa" (colores, opacidad, tooltip con nombre y botones para encuadrar cada zona).
- Fondo satelital Mapbox con token solo de la variable de entorno `MAPBOX_TOKEN`.
- Endpoint `GET /api/geo-viewer` con el GeoJSON de las tres capas para la página.

## Capabilities

### New Capabilities

- `geo-viewer`: mapa operativo de emergencias activas, zonas y líneas de la empresa activa.

### Modified Capabilities

_none_

## Impact

- Depende de: 033-emergencies-emergencies (emergencias, estado, `start_time`/`finish_time`), 032-emergencies-images (imágenes del carrusel), 007-maps-zonemaps (zonas, colores, opacidad, `display_in_map`), 009-maps-linemaps (líneas), 036-company-context (empresa activa), 037-companies-company-maps (`zone` y `extra_lines`/`extra_zones` de la empresa). Indirectamente 003-main-emergencytypes (marcadores) y 035-auth-and-access (login).
- Dependencias npm nuevas: `leaflet`, `react-leaflet`; `@turf/turf` ya decidido en D-07 para el centroide.
- Variable de entorno `MAPBOX_TOKEN` (y `MAPBOX_API_URL` si la Preparar la confirma) en `.env.example`, sin valor.
- Fuera de escopo: el mapa del detalle de emergencia (033) y el mapa estático del PDF (040); puntos (`maps_pointmap`) en el Geovisor (el relatorio no los incluye); edición sobre el mapa; copiar el token del legado.
