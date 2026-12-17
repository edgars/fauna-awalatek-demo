# Design

## Context

Campos de la pantalla legada, en el orden en que deben renderizarse. La columna *Componente* usa
los nombres genéricos mapeados a shadcn/ui en el diseño de la fundación.

| Campo | Etiqueta | Componente | Máscara | Comportamiento | Obligatorio | Columna de lista |
|---|---|---|---|---|---|---|
| username | Username | input | — | — | sí | sí |
| firstName | First Name | input | — | — | no | sí |
| lastName | Last Name | input | — | — | no | sí |
| email | Email | input | — | — | sí | sí |
| companies | Companies | input | — | — | sí | no |
| lastLogin | Last Login | date | — | — | no | no |
| dateJoined | Date Joined | date | — | — | sí | no |
| sendNotifications | Send Notifications | toggle | — | — | no | no |
| isActive | Is Active | toggle | — | — | no | no |
| isStaff | Is Staff | toggle | — | — | no | no |
| isSuperuser | Is Superuser | toggle | — | — | no | no |
| created | Created | read-only | — | — | no | no |
| modified | Modified | read-only | — | — | no | no |

## Columnas obligatorias fuera del formulario

Columnas que la tabla exige y el formulario de alta/edición no lleva. Cada una tiene origen; la desconocida es una pregunta abierta, nunca una suposición.

| Columna | Origen | Detalle |
|---|---|---|
| password | credencial — almacenada como hash, definida en su propio flujo | — |

## Goals / Non-Goals

**Goals:**
- Reproducir el registro del legado sin inventar campo, pantalla ni regla.
- Cada `RK-…` aplicada en un punto único y comentado del código.

**Non-Goals:**
- Migrar datos del legado.
- Funcionalidades que el legado no tenía.

## Decisions

- **Dónde rige cada regla** — `RK-d7e39dcc3424`: por definir — leer la regla antes de elegir la capa
- **Validación doble** — campos obligatorios validados en el formulario y en la API; la API tiene la última palabra.
- **Columnas obligatorias fuera del formulario** las rellena el servidor (ruta, sesión, derivación, fecha/hora) — ver tabla arriba.

## Risks / Trade-offs

- [Regla ambigua implementada mal] → cada NEEDS REVIEW lleva `// TODO(review): RK-…`; QA la comprueba por el MCP.
- [Columna inventada para un campo a confirmar] → sin origen confirmado, el campo no se convierte en columna.

## Open Questions

- **CONFIRMAR** `RK-d7e39dcc3424` — `User.generate_username(email)` escribe `username`; el efecto no está en la UIR. Leer la función en el fuente legado antes de implementar.
