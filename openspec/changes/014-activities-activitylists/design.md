# Design

## Context

Campos de la pantalla legada, en el orden en que deben renderizarse. La columna *Componente* usa
los nombres genéricos mapeados a shadcn/ui en el diseño de la fundación.

| Campo | Etiqueta | Componente | Máscara | Comportamiento | Obligatorio | Columna de lista |
|---|---|---|---|---|---|---|
| name | Name | input | — | — | sí | sí |
| assignedTo | Assigned To | input | — | — | sí | sí |
| companyId | Company Id | lookup | — | — | sí | sí |
| projectId | Project Id | lookup | — | — | no | sí |
| clientId | Client Id | lookup | — | — | no | sí |
| userCreatedId | User Created Id | lookup | — | — | sí | no |

## Goals / Non-Goals

**Goals:**
- Reproducir el registro del legado sin inventar campo, pantalla ni regla.
- Cada `RK-…` aplicada en un punto único y comentado del código.

**Non-Goals:**
- Migrar datos del legado.
- Funcionalidades que el legado no tenía.

## Decisions

- **`companyId` es un lookup de CompaniesCompany** — select cargado desde `/api/companies_companies`; guarda el id del registro elegido.
- **`projectId` es un lookup de ActivitiesProject** — select cargado desde `/api/activities_projects`; guarda el id del registro elegido.
- **`clientId` es un lookup de ActivitiesClient** — select cargado desde `/api/activities_clients`; guarda el id del registro elegido.
- **`userCreatedId` es un lookup de UsersUser** — select cargado desde `/api/users_users`; guarda el id del registro elegido.
- **Validación doble** — campos obligatorios validados en el formulario y en la API; la API tiene la última palabra.

## Risks / Trade-offs

- [Regla ambigua implementada mal] → cada NEEDS REVIEW lleva `// TODO(review): RK-…`; QA la comprueba por el MCP.
- [Columna inventada para un campo a confirmar] → sin origen confirmado, el campo no se convierte en columna.
