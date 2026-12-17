# Design

## Context

Campos de la pantalla legada, en el orden en que deben renderizarse. La columna *Componente* usa
los nombres genéricos mapeados a shadcn/ui en el diseño de la fundación.

| Campo | Etiqueta | Componente | Máscara | Comportamiento | Obligatorio | Columna de lista |
|---|---|---|---|---|---|---|
| fieldName | Field Name | input | — | — | sí | sí |
| userId | User Id | lookup | — | — | sí | sí |
| objectId | Object Id | input | — | — | sí | sí |
| oldValue | Old | input | — | — | no | sí |
| newValue | New | input | — | — | no | sí |
| modelType | Model Type | select | — | — | sí | no |

## Columnas obligatorias fuera del formulario

Columnas que la tabla exige y el formulario de alta/edición no lleva. Cada una tiene origen; la desconocida es una pregunta abierta, nunca una suposición.

| Columna | Origen | Detalle |
|---|---|---|
| timestamp | fecha/hora del servidor al escribir | — |

## Goals / Non-Goals

**Goals:**
- Reproducir el registro del legado sin inventar campo, pantalla ni regla.
- Cada `RK-…` aplicada en un punto único y comentado del código.

**Non-Goals:**
- Migrar datos del legado.
- Funcionalidades que el legado no tenía.

## Decisions

- **`userId` es un lookup de UsersUser** — select cargado desde `/api/users_users`; guarda el id del registro elegido.
- **Validación doble** — campos obligatorios validados en el formulario y en la API; la API tiene la última palabra.
- **Columnas obligatorias fuera del formulario** las rellena el servidor (ruta, sesión, derivación, fecha/hora) — ver tabla arriba.

## Risks / Trade-offs

- [Regla ambigua implementada mal] → cada NEEDS REVIEW lleva `// TODO(review): RK-…`; QA la comprueba por el MCP.
- [Columna inventada para un campo a confirmar] → sin origen confirmado, el campo no se convierte en columna.
