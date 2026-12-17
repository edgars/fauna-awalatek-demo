# Design

## Context

Campos de la pantalla legada, en el orden en que deben renderizarse. La columna *Componente* usa
los nombres genéricos mapeados a shadcn/ui en el diseño de la fundación.

| Campo | Etiqueta | Componente | Máscara | Comportamiento | Obligatorio | Columna de lista |
|---|---|---|---|---|---|---|
| title | Title | input | — | — | sí | sí |
| subtitle | Subtitle | input | — | — | no | sí |
| descriptionName | Description Name | textarea | — | — | no | no |
| description | Description | textarea | — | — | no | no |
| companyId | Company Id | lookup | — | — | sí | sí |
| content | Content | input | — | — | no | sí |
| moreInformation | More Information | input | — | — | no | sí |
| links | Links | input | — | — | no | no |
| contacts | Contacts | input | — | — | no | no |
| video | Video | input | — | — | no | no |
| shakeForms | Shake Forms | input | — | — | no | no |
| keywords | Keywords | input | — | — | no | no |
| template | Template | select | — | — | sí | no |
| published | Published | toggle | — | — | no | no |

## Columnas obligatorias fuera del formulario

Columnas que la tabla exige y el formulario de alta/edición no lleva. Cada una tiene origen; la desconocida es una pregunta abierta, nunca una suposición.

| Columna | Origen | Detalle |
|---|---|---|
| lastModified | desconocida — ver Open Questions | — |
| created | usuario autenticado | — |

## Goals / Non-Goals

**Goals:**
- Reproducir el registro del legado sin inventar campo, pantalla ni regla.
- Cada `RK-…` aplicada en un punto único y comentado del código.

**Non-Goals:**
- Migrar datos del legado.
- Funcionalidades que el legado no tenía.

## Decisions

- **`companyId` es un lookup de CompaniesCompany** — select cargado desde `/api/companies_companies`; guarda el id del registro elegido.
- **Validación doble** — campos obligatorios validados en el formulario y en la API; la API tiene la última palabra.
- **Columnas obligatorias fuera del formulario** las rellena el servidor (ruta, sesión, derivación, fecha/hora) — ver tabla arriba.

## Risks / Trade-offs

- [Regla ambigua implementada mal] → cada NEEDS REVIEW lleva `// TODO(review): RK-…`; QA la comprueba por el MCP.
- [Columna inventada para un campo a confirmar] → sin origen confirmado, el campo no se convierte en columna.

## Open Questions

- **Columna obligatoria sin origen** `lastModified` — la tabla la exige, el formulario no la lleva y nada en la UIR dice de dónde viene.
