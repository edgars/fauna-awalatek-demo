# Design

## Context

Campos de la pantalla legada, en el orden en que deben renderizarse. La columna *Componente* usa
los nombres genéricos mapeados a shadcn/ui en el diseño de la fundación.

| Campo | Etiqueta | Componente | Máscara | Comportamiento | Obligatorio | Columna de lista |
|---|---|---|---|---|---|---|
| description | Description | textarea | — | — | sí | no |
| fullname | Fullname | input | — | — | no | sí |
| caseNumber | Case Number | input | — | — | no | sí |
| unCode | Un Code | input | — | — | no | sí |
| casNumber | Cas Number | input | — | — | no | sí |
| locationDescription | Location Description | textarea | — | — | no | no |
| locationName | Location Name | input | — | — | no | sí |
| actionsDescription | Actions Description | textarea | — | — | no | no |
| emergencyTypeId | Emergency Type Id | lookup | — | — | sí | no |
| extraCategory | Extra Category | lookup | — | — | no | no |
| controlPointId | Control Point Id | lookup | — | — | no | no |
| companyId | Company Id | lookup | — | — | sí | no |
| userCreatedId | User Created Id | lookup | — | — | sí | no |
| phone | Phone | input | — | — | no | no |
| avatarUrl | Avatar Url | input | — | — | no | no |
| sourceGenerator | Source Generator | input | — | — | no | no |
| environmentalAuthority | Environmental Authority | input | — | — | no | no |
| causeOfIncident | Cause Of Incident | input | — | — | no | no |
| substanceInvolved | Substance Involved | input | — | — | no | no |
| substanceCharacterization | Substance Characterization | input | — | — | no | no |
| measurementUnit | Measurement Unit | input | — | — | no | no |
| companyZoneId | Company Zone Id | lookup | — | — | no | no |
| cityId | City Id | lookup | — | — | no | no |
| roadId | Road Id | lookup | — | — | no | no |
| village | Village | input | — | — | no | no |
| coordinateType | Coordinate Type | input | — | — | no | no |
| coordinateOrigin | Coordinate Origin | input | — | — | sí | no |
| geometryType | Geometry Type | input | — | — | no | no |
| magneticPlanAttachment | Magnetic Plan Attachment | input | — | — | no | no |
| locationDetailsCache | Location Details Cache | input | — | — | no | no |
| naturalResourcesAffected | Natural Resources Affected | input | — | — | no | no |
| waterBodyAffected | Water Body Affected | input | — | — | no | no |
| mainWaterBodyAffected | Main Water Body Affected | input | — | — | no | no |
| groundwaterAffected | Groundwater Affected | input | — | — | no | no |
| aquiferType | Aquifer Type | input | — | — | no | no |
| floraAffected | Flora Affected | input | — | — | no | no |
| faunaAffected | Fauna Affected | input | — | — | no | no |
| communityAffectedType | Community Affected Type | input | — | — | no | no |
| ethnicCommunitiesAffected | Ethnic Communities Affected | input | — | — | no | no |
| actionsTaken | Actions Taken | input | — | — | no | no |
| externalSupportRequired | External Support Required | input | — | — | no | no |
| supportingEntitiesList | Supporting Entities List | input | — | — | no | no |
| limitationForContingencyAttention | Limitation For Contingency Attention | input | — | — | no | no |
| projectId | Project Id | lookup | — | — | no | no |
| clientId | Client Id | lookup | — | — | no | no |
| projectActivityId | Project Activity Id | lookup | — | — | no | no |
| finishTime | Finish Time | date | — | — | no | no |
| planActivationDate | Plan Activation Date | date | — | — | no | no |
| planActivationTime | Plan Activation Time | date | — | — | no | no |
| lastNotificationSent | Last Notification Sent | date | — | — | no | no |
| spilledAmount | Spilled Amount | input | — | — | sí | no |
| northCoordinate | North Coordinate | input | — | — | no | no |
| eastCoordinate | East Coordinate | input | — | — | no | no |
| emergencyLevel | Emergency Level | select | — | — | sí | no |
| status | Status | select | — | — | sí | no |
| source | Source | select | — | — | no | no |
| contingencyControlled | Contingency Controlled | toggle | — | — | no | no |
| hasCommunityAffected | Has Community Affected | toggle | — | — | no | no |
| latitude | Latitude | read-only | — | — | no | no |
| longitude | Longitude | read-only | — | — | no | no |
| startTime | Start Time | read-only | — | — | no | no |
| registerDate | Register Date | read-only | — | — | no | no |
| dateModified | Date Modified | read-only | — | — | no | no |
| categoryType | Category Type | input | — | — | no | no |

## Goals / Non-Goals

**Goals:**
- Reproducir el registro del legado sin inventar campo, pantalla ni regla.
- Cada `RK-…` aplicada en un punto único y comentado del código.

**Non-Goals:**
- Migrar datos del legado.
- Funcionalidades que el legado no tenía.

## Decisions

- **Dónde rige cada regla** — `RK-04bf061c2527`: por definir — leer la regla antes de elegir la capa
- **Dónde rige cada regla** — `RK-8b3dd1d75dd7`: por definir — leer la regla antes de elegir la capa
- **Dónde rige cada regla** — `RK-d04b67ef7764`: por definir — leer la regla antes de elegir la capa
- **Dónde rige cada regla** — `RK-fd54dfa4286d`: por definir — leer la regla antes de elegir la capa
- **Dónde rige cada regla** — `RK-9436ff29d1cb`, `RK-f4a9b8365670`: por definir — leer la regla antes de elegir la capa
- **`emergencyTypeId` es un lookup de MainEmergencytypes** — select cargado desde `/api/main_emergencytypes`; guarda el id del registro elegido.
- **`companyZoneId` es un lookup de MapsZonemap** — select cargado desde `/api/maps_zonemaps`; guarda el id del registro elegido.
- **`roadId` es un lookup de MapsRoad** — select cargado desde `/api/maps_roads`; guarda el id del registro elegido.
- **`extraCategory` es un lookup de CompaniesCategory** — select cargado desde `/api/companies_category`; guarda el id del registro elegido.
- **`controlPointId` es un lookup de MapsPointmap** — select cargado desde `/api/maps_pointmaps`; guarda el id del registro elegido.
- **`companyId` es un lookup de CompaniesCompany** — select cargado desde `/api/companies_companies`; guarda el id del registro elegido.
- **`userCreatedId` es un lookup de UsersUser** — select cargado desde `/api/users_users`; guarda el id del registro elegido.
- **`cityId` es un lookup de MainCity** — select cargado desde `/api/main_cities`; guarda el id del registro elegido.
- **`projectId` es un lookup de ActivitiesProject** — select cargado desde `/api/activities_projects`; guarda el id del registro elegido.
- **`clientId` es un lookup de ActivitiesClient** — select cargado desde `/api/activities_clients`; guarda el id del registro elegido.
- **`projectActivityId` es un lookup de ActivitiesActivity** — select cargado desde `/api/activities_activities`; guarda el id del registro elegido.
- **Validación doble** — campos obligatorios validados en el formulario y en la API; la API tiene la última palabra.

## Evidencia del legado

Condiciones que el generador no pudo expresar en lenguaje de dominio. Son evidencia para quien implementa, no comportamiento a reproducir; el escenario usa el disparador genérico.

- `RK-fd54dfa4286d` — origen (origen: `models.py:593`); condición legada: `BEFORE SAVE emergencies_emergency`
- `RK-9436ff29d1cb`, `RK-f4a9b8365670` — origen (origen: `models.py:607`); condición legada: `AFTER SAVE emergencies_emergency`

## Risks / Trade-offs

- [Regla ambigua implementada mal] → cada NEEDS REVIEW lleva `// TODO(review): RK-…`; QA la comprueba por el MCP.
- [Columna inventada para un campo a confirmar] → sin origen confirmado, el campo no se convierte en columna.

## Open Questions

- **NEEDS REVIEW** `RK-fd54dfa4286d` — Check field changes (before save of Emergencia)
- **NEEDS REVIEW** `RK-9436ff29d1cb`, `RK-f4a9b8365670` — Send notifications all company user (after save of Emergencia)
- **CONFIRMAR** `RK-04bf061c2527` — `datetime.now()` escribe `finishTime`; el efecto no está en la UIR. Leer la función en el fuente legado antes de implementar.
- **CONFIRMAR** `RK-8b3dd1d75dd7` — `location_details['display_name']` escribe `locationName`; el efecto no está en la UIR. Leer la función en el fuente legado antes de implementar.
