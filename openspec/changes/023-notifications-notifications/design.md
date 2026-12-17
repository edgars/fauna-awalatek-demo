# Design

## Context

Campos de la pantalla legada, en el orden en que deben renderizarse. La columna *Componente* usa
los nombres genéricos mapeados a shadcn/ui en el diseño de la fundación.

| Campo | Etiqueta | Componente | Máscara | Comportamiento | Obligatorio | Columna de lista |
|---|---|---|---|---|---|---|
| title | Title | input | — | — | sí | sí |
| recipients | Recipients | input | — | — | no | sí |
| sendToAll | Send To All | toggle | — | — | no | sí |

## Columnas obligatorias fuera del formulario

Columnas que la tabla exige y el formulario de alta/edición no lleva. Cada una tiene origen; la desconocida es una pregunta abierta, nunca una suposición.

| Columna | Origen | Detalle |
|---|---|---|
| description | desconocida — ver Open Questions | — |

## Goals / Non-Goals

**Goals:**
- Reproducir el registro del legado sin inventar campo, pantalla ni regla.
- Cada `RK-…` aplicada en un punto único y comentado del código.

**Non-Goals:**
- Migrar datos del legado.
- Funcionalidades que el legado no tenía.

## Decisions

- **Dónde rige cada regla** — `RK-5d093963c272`, `RK-0a18492a61a5`: por definir — leer la regla antes de elegir la capa
- **Validación doble** — campos obligatorios validados en el formulario y en la API; la API tiene la última palabra.

## Evidencia del legado

Condiciones que el generador no pudo expresar en lenguaje de dominio. Son evidencia para quien implementa, no comportamiento a reproducir; el escenario usa el disparador genérico.

- `RK-5d093963c272`, `RK-0a18492a61a5` — origen (origen: `models.py:98`); condición legada: `AFTER SAVE notifications_notification`

## Risks / Trade-offs

- [Regla ambigua implementada mal] → cada NEEDS REVIEW lleva `// TODO(review): RK-…`; QA la comprueba por el MCP.
- [Columna inventada para un campo a confirmar] → sin origen confirmado, el campo no se convierte en columna.

## Open Questions

- **NEEDS REVIEW** `RK-5d093963c272`, `RK-0a18492a61a5` — Send push if required (after save of Notificación)
- **Columna obligatoria sin origen** `description` — la tabla la exige, el formulario no la lleva y nada en la UIR dice de dónde viene.
