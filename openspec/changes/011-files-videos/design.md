# Design

## Context

Campos de la pantalla legada, en el orden en que deben renderizarse. La columna *Componente* usa
los nombres genéricos mapeados a shadcn/ui en el diseño de la fundación.

| Campo | Etiqueta | Componente | Máscara | Comportamiento | Obligatorio | Columna de lista |
|---|---|---|---|---|---|---|
| title | Title | input | — | — | no | sí |
| companyId | Company Id | lookup | — | — | sí | sí |
| file | File | file | — | — | sí | sí |
| thumbnails | Thumbnails | input | — | — | no | sí |
| tags | Tags | input | — | — | no | sí |
| size | Size | read-only | — | — | no | no |
| fileType | File Type | read-only | — | — | no | no |

## Columnas obligatorias fuera del formulario

Columnas que la tabla exige y el formulario de alta/edición no lleva. Cada una tiene origen; la desconocida es una pregunta abierta, nunca una suposición.

| Columna | Origen | Detalle |
|---|---|---|
| created | usuario autenticado | — |
| updated | usuario autenticado | — |
| userCreatedId | desconocida — ver Open Questions | — |

## Goals / Non-Goals

**Goals:**
- Reproducir el registro del legado sin inventar campo, pantalla ni regla.
- Cada `RK-…` aplicada en un punto único y comentado del código.

**Non-Goals:**
- Migrar datos del legado.
- Funcionalidades que el legado no tenía.

## Decisions

- **Dónde rige cada regla** — `RK-d8888fc0481c`: por definir — leer la regla antes de elegir la capa
- **`companyId` es un lookup de CompaniesCompany** — select cargado desde `/api/companies_companies`; guarda el id del registro elegido.
- **Validación doble** — campos obligatorios validados en el formulario y en la API; la API tiene la última palabra.
- **Columnas obligatorias fuera del formulario** las rellena el servidor (ruta, sesión, derivación, fecha/hora) — ver tabla arriba.

## Evidencia del legado

Condiciones que el generador no pudo expresar en lenguaje de dominio. Son evidencia para quien implementa, no comportamiento a reproducir; el escenario usa el disparador genérico.

- `RK-d8888fc0481c` — origen (origen: `models.py:66`); condición legada: `AFTER DELETE files_video`

## Risks / Trade-offs

- [Regla ambigua implementada mal] → cada NEEDS REVIEW lleva `// TODO(review): RK-…`; QA la comprueba por el MCP.
- [Columna inventada para un campo a confirmar] → sin origen confirmado, el campo no se convierte en columna.

## Open Questions

- **Columna obligatoria sin origen** `userCreatedId` — la tabla la exige, el formulario no la lleva y nada en la UIR dice de dónde viene.
