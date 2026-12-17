# Design

## Context

Campos de la pantalla legada, en el orden en que deben renderizarse. La columna *Componente* usa
los nombres genéricos mapeados a shadcn/ui en el diseño de la fundación.

| Campo | Etiqueta | Componente | Máscara | Comportamiento | Obligatorio | Columna de lista |
|---|---|---|---|---|---|---|
| name | Name | input | — | — | no | sí |
| modelId | Model Id | lookup | — | — | sí | sí |
| thumbnail | Thumbnail | input | — | — | no | sí |
| userCreatedId | User Created Id | lookup | — | — | sí | sí |
| width | Width | input | — | — | sí | sí |
| height | Height | input | — | — | sí | no |
| default | Default | toggle | — | — | no | no |

## Columnas obligatorias fuera del formulario

Columnas que la tabla exige y el formulario de alta/edición no lleva. Cada una tiene origen; la desconocida es una pregunta abierta, nunca una suposición.

| Columna | Origen | Detalle |
|---|---|---|
| image | desconocida — ver Open Questions | — |
| registerDate | desconocida — ver Open Questions | — |

## Goals / Non-Goals

**Goals:**
- Reproducir el registro del legado sin inventar campo, pantalla ni regla.
- Cada `RK-…` aplicada en un punto único y comentado del código.

**Non-Goals:**
- Migrar datos del legado.
- Funcionalidades que el legado no tenía.

## Decisions

- **Dónde rige cada regla** — `RK-339f49ce3eaf`: por definir — leer la regla antes de elegir la capa
- **`modelId` es un lookup de EmergenciesMultiimage** — select cargado desde `/api/emergencies_multiimages`; guarda el id del registro elegido.
- **`userCreatedId` es un lookup de UsersUser** — select cargado desde `/api/users_users`; guarda el id del registro elegido.
- **Validación doble** — campos obligatorios validados en el formulario y en la API; la API tiene la última palabra.

## Evidencia del legado

Condiciones que el generador no pudo expresar en lenguaje de dominio. Son evidencia para quien implementa, no comportamiento a reproducir; el escenario usa el disparador genérico.

- `RK-339f49ce3eaf` — origen (origen: `models.py:628`); condición legada: `AFTER SAVE emergencies_image`

## Risks / Trade-offs

- [Regla ambigua implementada mal] → cada NEEDS REVIEW lleva `// TODO(review): RK-…`; QA la comprueba por el MCP.
- [Columna inventada para un campo a confirmar] → sin origen confirmado, el campo no se convierte en columna.

## Open Questions

- **NEEDS REVIEW** `RK-339f49ce3eaf` — Send update emergency images (after save of Imagen)
- **Columna obligatoria sin origen** `image` — la tabla la exige, el formulario no la lleva y nada en la UIR dice de dónde viene.
- **Columna obligatoria sin origen** `registerDate` — la tabla la exige, el formulario no la lleva y nada en la UIR dice de dónde viene.
