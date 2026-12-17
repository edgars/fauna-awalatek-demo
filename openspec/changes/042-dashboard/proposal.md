# Dashboard

## Why

La página inicial del legado (`/`, `main/views.py` `dashboard` + `templates/main/dashboard.html`) muestra
los totales de emergencias de la empresa seleccionada, con filtros por tipo, bloque y fechas. Es el
primer ítem del menú (`main/templates/includes/sidebar.html`) y no tenía change en el paquete (relatorio
g1 lacuna L-01; relatorio g4 tabla de rutas, `/` "nenhuma", y L-G4-02).

## What Changes

- Página `/` (Dashboard) para usuarios con acceso web (D-05), siempre filtrada por la empresa activa (036).
- Filtros: tipo de emergencia (solo los `emergencies_allowed` de la empresa), Bloque (zonas de la empresa), fecha inicial y fecha final sobre `start_time`.
- Totales: por nivel, por estado, por fuente, por tipo (con %), por mes, por corredor vial (con %), y las últimas 5 emergencias.
- Endpoint `GET /api/dashboard` con los mismos filtros, para la página.

## Capabilities

### New Capabilities

- `dashboard`: página inicial con totales de emergencias de la empresa activa y filtros.

### Modified Capabilities

_none_

## Impact

- Depende de: 033-emergencies-emergencies (tabla `emergencies_emergency`, choices de nivel/estado/fuente), 036-company-context (empresa activa en sesión y menú), 003-main-emergencytypes (tipos), 007-maps-zonemaps (zonas/Bloque), 010-maps-roads (corredores viales). Indirectamente 017-companies-companies (`emergencies_allowed`) y 035-auth-and-access (login).
- Fuera de escopo: exportación del dashboard; reportes Excel/PDF (040); ítems ocultos "Reportes" y "Products" del menú legado; detalles visuales (gráficos, colores) no confirmados en el relatorio (ver design.md Open Questions).
