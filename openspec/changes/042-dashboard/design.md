# Design

## Context

Evidencia: relatorio g1 (L-01: `main/views.py` `dashboard`, `templates/main/dashboard.html`), relatorio g4
(tabla de rutas `/`, L-G4-02, achado "choices de status, nível e fonte", achado "empresa selecionada na
sessão filtra tudo"), `main/context_processors.py` `companies_info`, `main/templates/includes/sidebar.html`.

### Filtros

| Campo | Etiqueta | Componente | Máscara | Comportamiento | Obligatorio |
|---|---|---|---|---|---|
| emergencyType | a confirmar (tipo de emergencia) | select | — | opciones = `emergencies_allowed` de la empresa activa | no |
| zone | Bloque | select | — | opciones = zonas de la empresa activa (`company.zones`) | no |
| startDate | Fecha de Inicio | date | DD/MM/YYYY | `start_time >= fecha` | no |
| endDate | Fecha de Fin | date | DD/MM/YYYY | `start_time <= fecha` | no |

### Totales (sobre las emergencias filtradas de la empresa activa)

| Bloque | Agrupa por | Valores (rótulos del legado, g4) |
|---|---|---|
| Por nivel | `emergency_level` | low=Bajo, medium=Medio, high=Alto, critical=Critico, catastrophic=Catastrófico |
| Por estado | `status` | ON=Activa, OFF=Inactiva, ELIMINATED=Eliminada |
| Por fuente | `source` | COMMUNITY=Comunidad, PROJECT_PARTNER=Personal Vinculado al Proyecto, COMPANY_PARTNER=Personal de la Compañía (+ " {company.alias}" si existe) |
| Por tipo | `emergency_type` | nombre del tipo, cantidad y % |
| Por mes | mes de `start_time` | cantidad por mes |
| Por corredor | `road` | nombre del corredor vial, cantidad y % |
| Últimas 5 | orden `-start_time` | 5 emergencias más recientes |

## Goals / Non-Goals

**Goals:**
- Reproducir los totales y filtros de la página inicial del legado para la empresa activa.
- Un solo cálculo en el servidor (`lib/dashboard/stats.ts`) usado por la página y por la API.

**Non-Goals:**
- Métricas nuevas que el legado no tenía.
- Cache de 15 min del legado (sustituible; D-23 sin redis).

## Decisions

- **036 / D-05**: la página exige sesión web con acceso operativo y usa la empresa activa de la 036; sin empresa activa muestra el estado vacío.
- **D-08**: fechas en DD/MM/YYYY; los filtros de fecha y la agrupación por mes se calculan en America/Bogota.
- **Porcentajes**: % = cantidad del grupo / total de emergencias filtradas × 100, redondeado a 1 decimal (el relatorio no detalla el redondeo; ver Open Questions).
- **Componentes shadcn/ui**: `Card` para cada bloque de totales y `Table` para las últimas 5; gráficos solo si la Preparar confirma que `dashboard.html` los tiene (componente `chart` de shadcn).
- **Estados `ELIMINATED`**: se cuentan en "Por estado" igual que los otros (el relatorio no indica exclusión; ver Open Questions).

## Risks / Trade-offs

- [Cálculo en memoria con muchas emergencias] → agregaciones con `groupBy` de Prisma; el mes se agrupa en la aplicación por la zona horaria.
- [Diferencias de presentación con el legado] → Open Questions; la Preparar confirma con `dashboard.html`.

## Open Questions

- Presentación de cada bloque (tarjetas, gráficos, colores) y rótulos exactos de títulos/filtros: `getSourceFile asi-backend-develop/main/templates/main/dashboard.html`.
- Rango de la serie "por mes" (año actual, últimos 12 meses o solo los meses con datos) y si el filtro de fecha final es inclusivo: `main/views.py` `dashboard`.
- ¿El dashboard excluye emergencias `ELIMINATED` de algún total? `main/views.py`.
- ¿Qué relación es `company.zones` (zonas con `owner` = empresa, solo `is_block`?)? `companies/models.py` y `maps/models.py`.
- Columnas mostradas en "últimas 5" y si enlazan al detalle de la emergencia: `dashboard.html`.
- Redondeo de los porcentajes: `main/views.py` / `dashboard.html`.
