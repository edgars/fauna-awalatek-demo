# Design

## Context

Evidencia: relatorio g1 (L-02: `main/views.py` `geo_viewer`, `main/templates/main/_map.html`,
`main/context_processors.py` centro del mapa), relatorio g4 (L-G4-03: `MapEmergencySerializer` con
`marker_url`/`default_marker_url` del tipo, `LineMap`/`ZoneMap` con `display_in_map`; achado
"segredo do Mapbox fixo no template"; achado "empresa selecionada na sessão"), relatorio g1 achado 003
(`marker_url`, `default_marker_url` = `/static/images/markers/<cor>.png`).

No hay formulario. Elementos del mapa:

| Capa | Origen | Se muestra | Detalle |
|---|---|---|---|
| Fondo | Mapbox satélite | siempre que `MAPBOX_TOKEN` exista | token solo por entorno |
| Centro | `company.zone` (centroide, zoom 13) | al abrir | sin zona: 4.145152, -73.613312, zoom 6 |
| Emergencias | `emergencies_emergency` de la empresa activa | `status` = ON | marcador `marker_url` del tipo o `default_marker_url` por color; modal con descripción, inicio, fin y carrusel de imágenes |
| Líneas | líneas extra de la empresa (`extra_lines`) | `display_in_map` (a confirmar) | color de la línea |
| Zonas | zonas de la empresa | `display_in_map` = verdadero | `border_color`, `background_color`, `opacity`; tooltip con nombre; botón para encuadrar cada zona |

## Goals / Non-Goals

**Goals:**
- Reproducir el Geovisor del legado para la empresa activa.
- Ningún secreto en el código ni en el bundle de build.

**Non-Goals:**
- Filtros en el mapa que el legado no tenía.
- Mostrar puntos de control (`maps_pointmap`).

## Decisions

- **Biblioteca de mapa**: `leaflet` + `react-leaflet`, como el legado (Leaflet); no es una biblioteca de UI, los controles alrededor (modal, botones, carrusel) son shadcn/ui (`Dialog`, `Button`, `Carousel`). Componente cargado solo en el cliente (`dynamic(..., { ssr: false })`).
- **Token Mapbox (g4)**: `MAPBOX_TOKEN` se lee en el servidor en tiempo de ejecución y se pasa a la página; nunca `NEXT_PUBLIC_*` ni literal en el código; el token del legado no se copia. Sin la variable, el mapa se muestra con las capas y sin fondo, con un aviso `Alert` "Fondo satelital no disponible: falta MAPBOX_TOKEN".
- **D-07**: geometría GeoJSON en texto; centroide de `company.zone` con `@turf/centroid`.
- **036 / D-05**: empresa activa de la sesión; la API nunca recibe la empresa por parámetro.
- **D-08**: fechas del modal en DD/MM/YYYY HH:mm, America/Bogota.
- **D-09 / 032**: el carrusel usa las imágenes de la emergencia (miniatura y original) del servicio de la 032.
- **Marcadores (003)**: `marker_url` si el tipo tiene archivo de marcador; si no, `default_marker_url` por `marker_color` desde el asset estático.

## Risks / Trade-offs

- [El token público de Mapbox queda visible en el navegador] → es inherente a los tiles de Mapbox; usar un token `pk.` restringido por URL en la cuenta de Mapbox, configurado solo en el entorno.
- [Muchas emergencias activas] → una sola petición GeoJSON; sin clustering porque el legado no lo tiene.
- [Leaflet y SSR de Next.js] → carga dinámica sin SSR.

## Open Questions

- ¿Las zonas son las de `owner` = empresa con `display_in_map`, o `company.extra_zones`? ¿Las líneas extra también se filtran por `display_in_map`? `getSourceFile asi-backend-develop/main/views.py` (`geo_viewer`).
- URL/estilo exacto del fondo Mapbox (`mapbox/satellite-v9`, `satellite-streets`?) y uso de `MAPBOX_API_URL`: `main/templates/main/_map.html` y `asi-backend/settings/common.py` (sin copiar el token).
- Campos exactos del modal (rótulos, formato de inicio/fin, si muestra tipo o nivel): `_map.html` y `MapEmergencySerializer`.
- Ubicación y rótulo de los botones para encuadrar cada zona: `_map.html`.
