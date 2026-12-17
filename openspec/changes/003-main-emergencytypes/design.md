# Design

## Context

Campos de la pantalla legada, en el orden en que deben renderizarse. La columna *Componente* usa
los nombres genéricos mapeados a shadcn/ui en el diseño de la fundación.

| Campo | Etiqueta | Componente | Máscara | Comportamiento | Obligatorio | Columna de lista |
|---|---|---|---|---|---|---|
| name | Name | input | — | — | sí | sí |
| icon | Icon | input | — | — | sí | sí |
| market | Market | input | — | — | sí | sí |
| area1 | Area 1 | input | — | — | sí | sí |
| area2 | Area 2 | input | — | — | sí | sí |
| area3 | Area 3 | input | — | — | sí | no |
| markerColor | Marker Color | select | — | — | sí | no |

## Goals / Non-Goals

**Goals:**
- Reproducir el registro del legado sin inventar campo, pantalla ni regla.
- Cada `RK-…` aplicada en un punto único y comentado del código.

**Non-Goals:**
- Migrar datos del legado.
- Funcionalidades que el legado no tenía.

## Decisions

- **Validación doble** — campos obligatorios validados en el formulario y en la API; la API tiene la última palabra.

## Risks / Trade-offs

- [Regla ambigua implementada mal] → cada NEEDS REVIEW lleva `// TODO(review): RK-…`; QA la comprueba por el MCP.
- [Columna inventada para un campo a confirmar] → sin origen confirmado, el campo no se convierte en columna.
