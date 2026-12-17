# Design

## Context

Campos de la pantalla legada, en el orden en que deben renderizarse. La columna *Componente* usa
los nombres genéricos mapeados a shadcn/ui en el diseño de la fundación.

| Campo | Etiqueta | Componente | Máscara | Comportamiento | Obligatorio | Columna de lista |
|---|---|---|---|---|---|---|
| name | Name | input | — | — | sí | sí |
| clientId | Client Id | lookup | — | — | no | sí |
| companyId | Company Id | lookup | — | — | no | sí |

## Goals / Non-Goals

**Goals:**
- Reproducir el registro del legado sin inventar campo, pantalla ni regla.
- Cada `RK-…` aplicada en un punto único y comentado del código.

**Non-Goals:**
- Migrar datos del legado.
- Funcionalidades que el legado no tenía.

## Decisions

- **Dónde rige cada regla** — `RK-591b7248704b`: por definir — leer la regla antes de elegir la capa
- **Dónde rige cada regla** — `RK-a5e36e1c2e7a`: por definir — leer la regla antes de elegir la capa
- **`clientId` es un lookup de ActivitiesClient** — select cargado desde `/api/activities_clients`; guarda el id del registro elegido.
- **`companyId` es un lookup de CompaniesCompany** — select cargado desde `/api/companies_companies`; guarda el id del registro elegido.
- **Validación doble** — campos obligatorios validados en el formulario y en la API; la API tiene la última palabra.

## Evidencia del legado

Condiciones que el generador no pudo expresar en lenguaje de dominio. Son evidencia para quien implementa, no comportamiento a reproducir; el escenario usa el disparador genérico.

- `RK-591b7248704b` — origen (origen: `models.py:310`); condición legada: `BEFORE SAVE activities_project`
- `RK-a5e36e1c2e7a` — origen (origen: `models.py:329`); condición legada: `AFTER SAVE activities_project`

## Risks / Trade-offs

- [Regla ambigua implementada mal] → cada NEEDS REVIEW lleva `// TODO(review): RK-…`; QA la comprueba por el MCP.
- [Columna inventada para un campo a confirmar] → sin origen confirmado, el campo no se convierte en columna.

## Open Questions

- **NEEDS REVIEW** `RK-591b7248704b` — Store old values (before save of Proyecto)
- **NEEDS REVIEW** `RK-a5e36e1c2e7a` — Log changes (after save of Proyecto)
