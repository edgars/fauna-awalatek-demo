# Design

## Context

Campos de la pantalla legada, en el orden en que deben renderizarse. La columna *Componente* usa
los nombres genéricos mapeados a shadcn/ui en el diseño de la fundación.

| Campo | Etiqueta | Componente | Máscara | Comportamiento | Obligatorio | Columna de lista |
|---|---|---|---|---|---|---|
| name | Name | input | — | — | no | sí |
| description | Description | textarea | — | — | no | no |
| filename | Filename | file | — | — | no | sí |
| altitudeMode | Altitude Mode | input | — | — | no | sí |
| icon | Icon | input | — | — | no | sí |
| snippet | Snippet | input | — | — | no | sí |
| tag | Tag | input | — | — | no | no |
| mpoly | Mpoly | input | — | — | sí | no |
| ownerId | Owner Id | lookup | — | — | no | no |
| borderColor | Border Color | input | — | — | sí | no |
| timestamp | Timestamp | date | — | — | no | no |
| begin | Begin | date | — | — | no | no |
| end | End | date | — | — | no | no |
| tessellate | Tessellate | input | — | — | no | no |
| extrude | Extrude | input | — | — | no | no |
| visibility | Visibility | input | — | — | no | no |
| drawOrder | Draw Order | input | — | — | no | no |
| opacity | Opacity | input | — | — | sí | no |
| displayInMap | Display In Map | toggle | — | — | no | no |
| isBlock | Is Block | toggle | — | — | no | no |

## Columnas obligatorias fuera del formulario

Columnas que la tabla exige y el formulario de alta/edición no lleva. Cada una tiene origen; la desconocida es una pregunta abierta, nunca una suposición.

| Columna | Origen | Detalle |
|---|---|---|
| backgroundColor | desconocida — ver Open Questions | — |

## Goals / Non-Goals

**Goals:**
- Reproducir el registro del legado sin inventar campo, pantalla ni regla.
- Cada `RK-…` aplicada en un punto único y comentado del código.

**Non-Goals:**
- Migrar datos del legado.
- Funcionalidades que el legado no tenía.

## Decisions

- **Dónde rige cada regla** — `RK-834514cda0c0`: por definir — leer la regla antes de elegir la capa
- **Dónde rige cada regla** — `RK-4cf67e927d9b`: por definir — leer la regla antes de elegir la capa
- **`ownerId` es un lookup de CompaniesCompany** — select cargado desde `/api/companies_companies`; guarda el id del registro elegido.
- **Validación doble** — campos obligatorios validados en el formulario y en la API; la API tiene la última palabra.

## Risks / Trade-offs

- [Regla ambigua implementada mal] → cada NEEDS REVIEW lleva `// TODO(review): RK-…`; QA la comprueba por el MCP.
- [Columna inventada para un campo a confirmar] → sin origen confirmado, el campo no se convierte en columna.

## Open Questions

- **Columna obligatoria sin origen** `backgroundColor` — la tabla la exige, el formulario no la lleva y nada en la UIR dice de dónde viene.
