# Design

## Context

Campos de la pantalla legada, en el orden en que deben renderizarse. La columna *Componente* usa
los nombres genéricos mapeados a shadcn/ui en el diseño de la fundación.

| Campo | Etiqueta | Componente | Máscara | Comportamiento | Obligatorio | Columna de lista |
|---|---|---|---|---|---|---|
| name | Name | input | — | — | sí | sí |
| description | Description | textarea | — | — | no | no |
| activityListId | Activity List Id | lookup | — | — | sí | sí |
| wikiUrl | Wiki Url | input | — | — | no | sí |
| assignedTo | Assigned To | input | — | — | no | sí |
| userCreatedId | User Created Id | lookup | — | — | sí | sí |
| startDate | Start Date | date | — | — | no | no |
| endDate | End Date | date | — | — | no | no |
| progress | Progress | input | — | — | sí | no |
| priority | Priority | select | — | — | sí | no |

## Columnas obligatorias fuera del formulario

Columnas que la tabla exige y el formulario de alta/edición no lleva. Cada una tiene origen; la desconocida es una pregunta abierta, nunca una suposición.

| Columna | Origen | Detalle |
|---|---|---|
| registerDate | desconocida — ver Open Questions | — |
| dateModified | desconocida — ver Open Questions | — |

## Goals / Non-Goals

**Goals:**
- Reproducir el registro del legado sin inventar campo, pantalla ni regla.
- Cada `RK-…` aplicada en un punto único y comentado del código.

**Non-Goals:**
- Migrar datos del legado.
- Funcionalidades que el legado no tenía.

## Decisions

- **Dónde rige cada regla** — `RK-551fdec90f82`: por definir — leer la regla antes de elegir la capa
- **Dónde rige cada regla** — `RK-cae6bf3fb31f`: por definir — leer la regla antes de elegir la capa
- **Dónde rige cada regla** — `RK-4d70b8cb460c`: por definir — leer la regla antes de elegir la capa
- **Dónde rige cada regla** — `RK-e14f5aed1ef2`, `RK-37fe601cb78e`: por definir — leer la regla antes de elegir la capa
- **`activityListId` es un lookup de ActivitiesActivitylist** — select cargado desde `/api/activities_activitylists`; guarda el id del registro elegido.
- **`userCreatedId` es un lookup de UsersUser** — select cargado desde `/api/users_users`; guarda el id del registro elegido.
- **Validación doble** — campos obligatorios validados en el formulario y en la API; la API tiene la última palabra.

## Evidencia del legado

Condiciones que el generador no pudo expresar en lenguaje de dominio. Son evidencia para quien implementa, no comportamiento a reproducir; el escenario usa el disparador genérico.

- `RK-4d70b8cb460c` — origen (origen: `models.py:310`); condición legada: `BEFORE SAVE activities_activity`
- `RK-e14f5aed1ef2`, `RK-37fe601cb78e` — origen (origen: `models.py:329`); condición legada: `AFTER SAVE activities_activity`

## Risks / Trade-offs

- [Regla ambigua implementada mal] → cada NEEDS REVIEW lleva `// TODO(review): RK-…`; QA la comprueba por el MCP.
- [Columna inventada para un campo a confirmar] → sin origen confirmado, el campo no se convierte en columna.

## Open Questions

- **NEEDS REVIEW** `RK-e14f5aed1ef2`, `RK-37fe601cb78e` — Log changes (after save of Actividad)
- **Columna obligatoria sin origen** `registerDate` — la tabla la exige, el formulario no la lleva y nada en la UIR dice de dónde viene.
- **Columna obligatoria sin origen** `dateModified` — la tabla la exige, el formulario no la lleva y nada en la UIR dice de dónde viene.
