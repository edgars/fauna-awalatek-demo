# Design

## Context

Campos de la pantalla legada, en el orden en que deben renderizarse. La columna *Componente* usa
los nombres genéricos mapeados a shadcn/ui en el diseño de la fundación.

| Campo | Etiqueta | Componente | Máscara | Comportamiento | Obligatorio | Columna de lista |
|---|---|---|---|---|---|---|
| title | Title | input | — | — | sí | sí |
| description | Description | textarea | — | — | no | no |
| video | Video | input | — | — | no | sí |
| pageId | Page Id | lookup | — | — | no | sí |
| menuId | Menu Id | lookup | — | — | no | sí |
| parentId | Parent Id | input | — | — | no | sí |
| published | Published | toggle | — | — | no | no |

## Columnas obligatorias fuera del formulario

Columnas que la tabla exige y el formulario de alta/edición no lleva. Cada una tiene origen; la desconocida es una pregunta abierta, nunca una suposición.

| Columna | Origen | Detalle |
|---|---|---|
| lft | desconocida — ver Open Questions | — |
| rght | desconocida — ver Open Questions | — |
| treeId | desconocida — ver Open Questions | — |
| level | desconocida — ver Open Questions | — |
| link | desconocida — ver Open Questions | — |

## Goals / Non-Goals

**Goals:**
- Reproducir el registro del legado sin inventar campo, pantalla ni regla.
- Cada `RK-…` aplicada en un punto único y comentado del código.

**Non-Goals:**
- Migrar datos del legado.
- Funcionalidades que el legado no tenía.

## Decisions

- **Dónde rige cada regla** — `RK-00b805cd0929`: por definir — leer la regla antes de elegir la capa
- **`pageId` es un lookup de PecsPage** — select cargado desde `/api/pecs_pages`; guarda el id del registro elegido.
- **`menuId` es un lookup de PecsMenu** — select cargado desde `/api/pecs_menus`; guarda el id del registro elegido.
- **Validación doble** — campos obligatorios validados en el formulario y en la API; la API tiene la última palabra.

## Evidencia del legado

Condiciones que el generador no pudo expresar en lenguaje de dominio. Son evidencia para quien implementa, no comportamiento a reproducir; el escenario usa el disparador genérico.

- `RK-00b805cd0929` — origen (origen: `models.py:117`); condición legada: `AFTER DELETE pecs_menuitem`

## Risks / Trade-offs

- [Regla ambigua implementada mal] → cada NEEDS REVIEW lleva `// TODO(review): RK-…`; QA la comprueba por el MCP.
- [Columna inventada para un campo a confirmar] → sin origen confirmado, el campo no se convierte en columna.

## Open Questions

- **Columna obligatoria sin origen** `lft` — la tabla la exige, el formulario no la lleva y nada en la UIR dice de dónde viene.
- **Columna obligatoria sin origen** `rght` — la tabla la exige, el formulario no la lleva y nada en la UIR dice de dónde viene.
- **Columna obligatoria sin origen** `treeId` — la tabla la exige, el formulario no la lleva y nada en la UIR dice de dónde viene.
- **Columna obligatoria sin origen** `level` — la tabla la exige, el formulario no la lleva y nada en la UIR dice de dónde viene.
- **Columna obligatoria sin origen** `link` — la tabla la exige, el formulario no la lleva y nada en la UIR dice de dónde viene.
