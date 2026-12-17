# Design

## Context

Campos de la pantalla legada, en el orden en que deben renderizarse. La columna *Componente* usa
los nombres genéricos mapeados a shadcn/ui en el diseño de la fundación.

| Campo | Etiqueta | Componente | Máscara | Comportamiento | Obligatorio | Columna de lista |
|---|---|---|---|---|---|---|
| name | Name | input | — | — | sí | sí |
| projectName | Project Name | input | — | — | no | sí |
| fullName | Full Name | input | — | — | sí | sí |
| wikiTitle | Wiki Title | input | — | — | no | sí |
| publicTitleForm | Public Title Form | input | — | — | no | sí |
| eventName | Event Name | input | — | — | no | no |
| slug | Slug | input | — | — | sí | no |
| alias | Alias | input | — | — | no | no |
| nit | Nit | input | — | — | sí | no |
| tag | Tag | input | — | — | sí | no |
| website | Website | input | — | — | no | no |
| email | Email | input | — | — | no | no |
| phone | Phone | input | — | — | no | no |
| street | Street | input | — | — | no | no |
| city | City | input | — | — | no | no |
| wikiIcon | Wiki Icon | input | — | — | no | no |
| publicBackground | Public Background | input | — | — | no | no |
| sidebarBackground | Sidebar Background | input | — | — | no | no |
| textColor | Text Color | input | — | — | no | no |
| zoneId | Zone Id | lookup | — | — | no | no |
| extraZones | Extra Zones | input | — | — | no | no |
| extraPoints | Extra Points | input | — | — | no | no |
| extraLines | Extra Lines | input | — | — | no | no |
| emergenciesAllowed | Emergencies Allowed | input | — | — | no | no |
| extraEmergencyCategories | Extra Emergency Categories | input | — | — | no | no |
| reportSentText | Report Sent | input | — | — | no | no |
| companyRegistration | Company Registration | select | — | — | sí | no |
| formType | Form Type | select | — | — | sí | no |
| active | Active | toggle | — | — | no | no |
| requiredEmergencyControlPoint | Required Emergency Control Point | toggle | — | — | no | no |
| allowCreateEmergenciesByWeb | Allow Create Emergencies By Web | toggle | — | — | no | no |
| displayPublicDetail | Display Public Detail | toggle | — | — | no | no |

## Goals / Non-Goals

**Goals:**
- Reproducir el registro del legado sin inventar campo, pantalla ni regla.
- Cada `RK-…` aplicada en un punto único y comentado del código.

**Non-Goals:**
- Migrar datos del legado.
- Funcionalidades que el legado no tenía.

## Decisions

- **`zoneId` es un lookup de MapsZonemap** — select cargado desde `/api/maps_zonemaps`; guarda el id del registro elegido.
- **Validación doble** — campos obligatorios validados en el formulario y en la API; la API tiene la última palabra.

## Risks / Trade-offs

- [Regla ambigua implementada mal] → cada NEEDS REVIEW lleva `// TODO(review): RK-…`; QA la comprueba por el MCP.
- [Columna inventada para un campo a confirmar] → sin origen confirmado, el campo no se convierte en columna.
