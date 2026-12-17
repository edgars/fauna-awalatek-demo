# Design

## Context

Stack decidido en el Architecture Canvas de RNC. Modelo de datos completo abajo; cada change de
entidad repite solo su tabla.

## Goals / Non-Goals

**Goals:**
- Un esqueleto que arranca vacío (`docker compose up --build`) antes de la primera entidad.
- Convenciones únicas que las changes de entidad solo reutilizan.

**Non-Goals:**
- Ninguna pantalla de dominio: llegan con las changes de entidad.
- Ninguna migración de datos del legado.

## Decisions

- **Stack** — frontend nextjs, backend nextjs + prisma, base de datos sqlite. Elegido en el canvas de RNC como sustituto soportado del legado.
- **Biblioteca de UI — shadcn/ui** (https://ui.shadcn.com). Toda pantalla usa sus componentes; nunca una segunda biblioteca. Setup:
  - `npx shadcn@latest init`
  - `npx shadcn@latest add button input textarea select command popover calendar switch table pagination alert-dialog sonner form sidebar breadcrumb dropdown-menu`
  Tema: CSS variables on `:root` and `.dark` (`--background`, `--foreground`, `--primary`, `--destructive`, `--border`, `--ring`…); dark mode toggles the `.dark` class on `<html>`.
- **Locale y formatos** — locale es-MX, fechas `DD/MM/YYYY`, moneda `COL` (Configuración de la aplicación en RNC). Un formateador compartido por toda lista y formulario; nunca formatear inline.
- **Un módulo por entidad gestionada** — ruta, API, validación y páginas propias; refleja la estructura pantalla-por-entidad del legado.
- **Las tablas de referencia son lookups, no pantallas** — API de solo lectura; la FK guarda el id del registro relacionado. Reproduce el comportamiento del legado sin inventar CRUD.
- **Configuración por entorno** — todo en `.env` con `.env.example` versionado; secretos nunca en el código.

## Modelo de datos

### MainConfiguration (`main_configuration`)

| Columna | Tipo | Nulo |
|---|---|---|
| id | Int (PK, auto) | no |
| key | String | no |
| value | String | no |

### MainEmergencytypes (`main_emergencytypes`)

| Columna | Tipo | Nulo |
|---|---|---|
| id | Int (PK, auto) | no |
| name | String | no |
| icon | String | no |
| market | String | no |
| markerColor | String | no |
| area1 | Int | no |
| area2 | Int | no |
| area3 | Int | no |

**Relaciones:**
- tiene muchos `CompaniesIncident`
- tiene muchos `EmergenciesEmergency`

### MainCountry (`main_country`)

| Columna | Tipo | Nulo |
|---|---|---|
| id | Int (PK, auto) | no |
| name | String | no |
| isoCode | String | no |
| slug | String | no |

**Relaciones:**
- tiene muchos `MainState`

### MainState (`main_state`)

| Columna | Tipo | Nulo |
|---|---|---|
| id | Int (PK, auto) | no |
| countryId | Int? | sí |
| name | String | no |
| daneCode | String | no |
| geonamesCode | String? | sí |
| slug | String | no |

**Relaciones:**
- pertenece a `MainCountry` vía `countryId`
- tiene muchos `MainCity`

### MainCity (`main_city`)

| Columna | Tipo | Nulo |
|---|---|---|
| id | Int (PK, auto) | no |
| stateId | Int | no |
| name | String | no |
| daneCode | String | no |
| slug | String | no |
| coordsLat | Float? | sí |
| coordsLong | Float? | sí |
| geoLocation | String? | sí |

**Relaciones:**
- pertenece a `MainState` vía `stateId`
- tiene muchos `EmergenciesEmergency`

### MapsZonemap (`maps_zonemap`)

| Columna | Tipo | Nulo |
|---|---|---|
| id | Int (PK, auto) | no |
| name | String? | sí |
| description | String? | sí |
| timestamp | DateTime? | sí |
| begin | DateTime? | sí |
| end | DateTime? | sí |
| altitudeMode | String? | sí |
| tessellate | Int? | sí |
| extrude | Int? | sí |
| visibility | Int? | sí |
| drawOrder | Int? | sí |
| icon | String? | sí |
| snippet | String? | sí |
| tag | String? | sí |
| displayInMap | Boolean | no |
| filename | String? | sí |
| mpoly | String | no |
| ownerId | Int? | sí |
| borderColor | String | no |
| backgroundColor | String | no |
| opacity | Float | no |
| isBlock | Boolean | no |

**Relaciones:**
- pertenece a `CompaniesCompany` vía `ownerId`
- tiene muchos `MapsLinemap`
- tiene muchos `MapsRoad`
- tiene muchos `CompaniesCompany`
- tiene muchos `EmergenciesEmergency`

### MapsPointmap (`maps_pointmap`)

| Columna | Tipo | Nulo |
|---|---|---|
| id | Int (PK, auto) | no |
| name | String? | sí |
| description | String? | sí |
| timestamp | DateTime? | sí |
| begin | DateTime? | sí |
| end | DateTime? | sí |
| altitudeMode | String? | sí |
| tessellate | Int? | sí |
| extrude | Int? | sí |
| visibility | Int? | sí |
| drawOrder | Int? | sí |
| icon | String? | sí |
| snippet | String? | sí |
| tag | String? | sí |
| displayInMap | Boolean | no |
| filename | String? | sí |
| point | String | no |
| ownerId | Int? | sí |

**Relaciones:**
- pertenece a `CompaniesCompany` vía `ownerId`
- tiene muchos `EmergenciesEmergency`

### MapsLinemap (`maps_linemap`)

| Columna | Tipo | Nulo |
|---|---|---|
| id | Int (PK, auto) | no |
| name | String? | sí |
| description | String? | sí |
| timestamp | DateTime? | sí |
| begin | DateTime? | sí |
| end | DateTime? | sí |
| altitudeMode | String? | sí |
| tessellate | Int? | sí |
| extrude | Int? | sí |
| visibility | Int? | sí |
| drawOrder | Int? | sí |
| icon | String? | sí |
| snippet | String? | sí |
| tag | String? | sí |
| displayInMap | Boolean | no |
| filename | String? | sí |
| line | String | no |
| objectId | Int? | sí |
| shapeLength | Float? | sí |
| ownerId | Int? | sí |
| color | String | no |
| zoneId | Int? | sí |

**Relaciones:**
- pertenece a `CompaniesCompany` vía `ownerId`
- pertenece a `MapsZonemap` vía `zoneId`
- tiene muchos `MapsRoad`

### MapsRoad (`maps_road`)

| Columna | Tipo | Nulo |
|---|---|---|
| id | Int (PK, auto) | no |
| name | String | no |
| lineMapId | Int? | sí |
| ownerId | Int? | sí |
| zoneId | Int? | sí |

**Relaciones:**
- pertenece a `MapsLinemap` vía `lineMapId`
- pertenece a `CompaniesCompany` vía `ownerId`
- pertenece a `MapsZonemap` vía `zoneId`
- tiene muchos `EmergenciesEmergency`

### FilesVideo (`files_video`)

| Columna | Tipo | Nulo |
|---|---|---|
| id | Int (PK, auto) | no |
| file | String | no |
| thumbnails | String? | sí |
| fileType | String? | sí |
| size | BigInt | no |
| title | String? | sí |
| tags | String? | sí |
| companyId | Int | no |
| created | DateTime | no |
| updated | DateTime | no |
| userCreatedId | BigInt | no |

**Relaciones:**
- pertenece a `CompaniesCompany` vía `companyId`

### ActivitiesClient (`activities_client`)

| Columna | Tipo | Nulo |
|---|---|---|
| id | Int (PK, auto) | no |
| name | String | no |
| companyId | Int | no |

**Relaciones:**
- pertenece a `CompaniesCompany` vía `companyId`
- tiene muchos `ActivitiesActivitylist`
- tiene muchos `ActivitiesProject`
- tiene muchos `EmergenciesEmergency`

### ActivitiesProject (`activities_project`)

| Columna | Tipo | Nulo |
|---|---|---|
| id | Int (PK, auto) | no |
| name | String | no |
| clientId | Int? | sí |
| companyId | Int? | sí |

**Relaciones:**
- pertenece a `ActivitiesClient` vía `clientId`
- pertenece a `CompaniesCompany` vía `companyId`
- tiene muchos `ActivitiesActivitylist`
- tiene muchos `EmergenciesEmergency`

### ActivitiesActivitylist (`activities_activitylist`)

| Columna | Tipo | Nulo |
|---|---|---|
| id | Int (PK, auto) | no |
| name | String | no |
| companyId | Int | no |
| projectId | Int? | sí |
| clientId | Int? | sí |
| userCreatedId | Int | no |

**Relaciones:**
- pertenece a `CompaniesCompany` vía `companyId`
- pertenece a `ActivitiesProject` vía `projectId`
- pertenece a `ActivitiesClient` vía `clientId`
- pertenece a `UsersUser` vía `userCreatedId`
- tiene muchos `ActivitiesActivity`

### ActivitiesActivity (`activities_activity`)

| Columna | Tipo | Nulo |
|---|---|---|
| id | Int (PK, auto) | no |
| activityListId | Int | no |
| name | String | no |
| description | String? | sí |
| startDate | DateTime? | sí |
| endDate | DateTime? | sí |
| wikiUrl | String? | sí |
| progress | Int | no |
| priority | String | no |
| registerDate | DateTime | no |
| dateModified | DateTime | no |
| userCreatedId | Int | no |

**Relaciones:**
- pertenece a `ActivitiesActivitylist` vía `activityListId`
- pertenece a `UsersUser` vía `userCreatedId`
- tiene muchos `EmergenciesEmergency`

### ActivitiesChangelog (`activities_changelog`)

| Columna | Tipo | Nulo |
|---|---|---|
| id | Int (PK, auto) | no |
| userId | Int | no |
| modelType | String | no |
| objectId | Int | no |
| fieldName | String | no |
| oldValue | String? | sí |
| newValue | String? | sí |
| timestamp | DateTime | no |

**Relaciones:**
- pertenece a `UsersUser` vía `userId`

### CompaniesCompany (`companies_company`)

| Columna | Tipo | Nulo |
|---|---|---|
| id | Int (PK, auto) | no |
| name | String | no |
| projectName | String? | sí |
| alias | String? | sí |
| fullName | String | no |
| slug | String | no |
| nit | String | no |
| tag | String | no |
| website | String? | sí |
| street | String? | sí |
| city | String? | sí |
| email | String? | sí |
| phone | String? | sí |
| active | Boolean | no |
| logo | String? | sí |
| publicBackground | String? | sí |
| sidebarBackground | String? | sí |
| background | String? | sí |
| wikiIcon | String? | sí |
| wikiTitle | String? | sí |
| formType | String | no |
| companyRegistration | String | no |
| hash | String? | sí |
| textColor | String? | sí |
| displayPublicDetail | Boolean | no |
| reportSentText | String? | sí |
| publicTitleForm | String? | sí |
| eventName | String? | sí |
| categoryLabel | String? | sí |
| requiredEmergencyControlPoint | Boolean | no |
| allowCreateEmergenciesByWeb | Boolean | no |
| extraEmergencyCategories | String? | sí |
| zoneId | Int? | sí |

**Relaciones:**
- pertenece a `MapsZonemap` vía `zoneId`
- tiene muchos `MapsZonemap`
- tiene muchos `MapsPointmap`
- tiene muchos `MapsLinemap`
- tiene muchos `MapsRoad`
- tiene muchos `FilesVideo`
- tiene muchos `ActivitiesActivitylist`
- tiene muchos `ActivitiesProject`
- tiene muchos `ActivitiesClient`
- tiene muchos `CompaniesCategory`
- tiene muchos `CompaniesIncident`
- tiene muchos `CompaniesExcelconfig`
- tiene muchos `PecsMenu`
- tiene muchos `PecsPage`
- tiene muchos `ZonesContact`
- tiene muchos `EmergenciesEmergency`

### CompaniesCategorytype (`companies_categorytype`)

| Columna | Tipo | Nulo |
|---|---|---|
| id | Int (PK, auto) | no |
| name | String | no |

**Relaciones:**
- tiene muchos `CompaniesCategory`

### CompaniesCategory (`companies_category`)

| Columna | Tipo | Nulo |
|---|---|---|
| id | Int (PK, auto) | no |
| typeId | Int? | sí |
| companyId | Int? | sí |
| name | String | no |
| icon | String? | sí |

**Relaciones:**
- pertenece a `CompaniesCategorytype` vía `typeId`
- pertenece a `CompaniesCompany` vía `companyId`
- tiene muchos `EmergenciesEmergency`

### CompaniesIncident (`companies_incident`)

| Columna | Tipo | Nulo |
|---|---|---|
| id | Int (PK, auto) | no |
| companyId | Int | no |
| title | String | no |
| image | String? | sí |
| description | String? | sí |
| order | Int | no |
| link | String? | sí |
| mainEmergencyId | Int? | sí |

**Relaciones:**
- pertenece a `CompaniesCompany` vía `companyId`
- pertenece a `MainEmergencytypes` vía `mainEmergencyId`

### CompaniesExcelconfig (`companies_excelconfig`)

| Columna | Tipo | Nulo |
|---|---|---|
| id | Int (PK, auto) | no |
| companyId | Int | no |
| reportName | String | no |

**Relaciones:**
- pertenece a `CompaniesCompany` vía `companyId`

### NotificationsNotificationlog (`notifications_notificationlog`)

| Columna | Tipo | Nulo |
|---|---|---|
| id | Int (PK, auto) | no |
| timestamp | DateTime | no |
| success | Boolean | no |
| isTest | Boolean | no |
| service | String | no |
| parameters | String | no |
| message | String | no |
| notificationId | Int | no |
| error | String | no |

### NotificationsNotification (`notifications_notification`)

| Columna | Tipo | Nulo |
|---|---|---|
| id | Int (PK, auto) | no |
| title | String | no |
| description | String | no |
| extra | String? | sí |
| sendToAll | Boolean | no |

### PecsPage (`pecs_page`)

| Columna | Tipo | Nulo |
|---|---|---|
| id | Int (PK, auto) | no |
| title | String | no |
| companyId | Int | no |
| subtitle | String | no |
| content | String? | sí |
| moreInformation | String? | sí |
| links | String? | sí |
| contacts | String? | sí |
| descriptionName | String | no |
| description | String | no |
| video | String? | sí |
| image | String? | sí |
| keywords | String | no |
| lastModified | DateTime | no |
| created | DateTime | no |
| published | Boolean | no |
| template | String | no |
| headerImage | String? | sí |
| mainImage | String? | sí |
| shakeForms | String? | sí |
| footerImage | String? | sí |

**Relaciones:**
- pertenece a `CompaniesCompany` vía `companyId`
- tiene muchos `PecsMenuitem`

### PecsMenu (`pecs_menu`)

| Columna | Tipo | Nulo |
|---|---|---|
| id | Int (PK, auto) | no |
| name | String | no |
| companyId | Int | no |

**Relaciones:**
- pertenece a `CompaniesCompany` vía `companyId`
- tiene muchos `PecsMenuitem`

### PecsMenuitem (`pecs_menuitem`)

| Columna | Tipo | Nulo |
|---|---|---|
| id | Int (PK, auto) | no |
| lft | Int | no |
| rght | Int | no |
| treeId | Int | no |
| level | Int | no |
| title | String | no |
| link | String | no |
| description | String | no |
| published | Boolean | no |
| video | String? | sí |
| pageId | Int? | sí |
| menuId | Int? | sí |
| parentId | BigInt? | sí |

**Relaciones:**
- pertenece a `PecsPage` vía `pageId`
- pertenece a `PecsMenu` vía `menuId`

### Notifications2Device (`notifications2_device`)

| Columna | Tipo | Nulo |
|---|---|---|
| id | Int (PK, auto) | no |
| userCreatedId | Int | no |
| deviceToken | String | no |
| deviceType | String | no |

**Relaciones:**
- pertenece a `UsersUser` vía `userCreatedId`

### UsersUser (`users_user`)

| Columna | Tipo | Nulo |
|---|---|---|
| id | Int (PK, auto) | no |
| password | String | no |
| lastLogin | DateTime? | sí |
| isSuperuser | Boolean | no |
| username | String | no |
| firstName | String | no |
| lastName | String | no |
| isStaff | Boolean | no |
| isActive | Boolean | no |
| dateJoined | DateTime | no |
| email | String | no |
| created | DateTime | no |
| modified | DateTime | no |
| avatar | String? | sí |
| sendNotifications | Boolean | no |

**Relaciones:**
- tiene muchos `ActivitiesActivity`
- tiene muchos `ActivitiesActivitylist`
- tiene muchos `ActivitiesChangelog`
- tiene muchos `Notifications2Device`
- tiene muchos `UsersNote`
- tiene muchos `ZonesContact`
- tiene muchos `EmergenciesEmergency`
- tiene muchos `EmergenciesImage`

### UsersNote (`users_note`)

| Columna | Tipo | Nulo |
|---|---|---|
| id | Int (PK, auto) | no |
| title | String | no |
| body | String | no |
| registerDate | DateTime | no |
| userCreatedId | Int | no |

**Relaciones:**
- pertenece a `UsersUser` vía `userCreatedId`

### ZonesZone (`zones_zone`)

| Columna | Tipo | Nulo |
|---|---|---|
| id | Int (PK, auto) | no |
| name | String? | sí |

### ZonesContact (`zones_contact`)

| Columna | Tipo | Nulo |
|---|---|---|
| id | Int (PK, auto) | no |
| firstName | String? | sí |
| lastName | String? | sí |
| email | String? | sí |
| companyId | Int | no |
| phone | String? | sí |
| address | String? | sí |
| description | String? | sí |
| userCreatedId | Int | no |
| isActive | Boolean | no |

**Relaciones:**
- pertenece a `CompaniesCompany` vía `companyId`
- pertenece a `UsersUser` vía `userCreatedId`

### EmergenciesImage (`emergencies_image`)

| Columna | Tipo | Nulo |
|---|---|---|
| id | Int (PK, auto) | no |
| name | String? | sí |
| modelId | Int | no |
| image | String | no |
| thumbnail | String? | sí |
| default | Boolean | no |
| width | Float | no |
| height | Float | no |
| registerDate | DateTime | no |
| userCreatedId | Int | no |

**Relaciones:**
- pertenece a `EmergenciesMultiimage` vía `modelId`
- pertenece a `UsersUser` vía `userCreatedId`

### EmergenciesEmergency (`emergencies_emergency`)

| Columna | Tipo | Nulo |
|---|---|---|
| id | Int (PK, auto) | no |
| description | String | no |
| latitude | String? | sí |
| longitude | String? | sí |
| startTime | DateTime? | sí |
| finishTime | DateTime? | sí |
| registerDate | DateTime | no |
| dateModified | DateTime | no |
| emergencyTypeId | Int | no |
| emergencyLevel | String | no |
| status | String | no |
| extraCategory | Int? | sí |
| controlPointId | Int? | sí |
| companyId | Int | no |
| userCreatedId | Int | no |
| source | String? | sí |
| fullname | String? | sí |
| phone | String? | sí |
| avatarUrl | String? | sí |
| caseNumber | String? | sí |
| contingencyControlled | Boolean | no |
| sourceGenerator | String? | sí |
| environmentalAuthority | String? | sí |
| causeOfIncident | String? | sí |
| substanceInvolved | String? | sí |
| unCode | String? | sí |
| casNumber | String? | sí |
| substanceCharacterization | String? | sí |
| spilledAmount | Decimal | no |
| measurementUnit | String? | sí |
| planActivationDate | DateTime? | sí |
| planActivationTime | DateTime? | sí |
| companyZoneId | Int? | sí |
| cityId | Int? | sí |
| roadId | Int? | sí |
| village | String? | sí |
| locationDescription | String? | sí |
| coordinateType | String? | sí |
| coordinateOrigin | String | no |
| northCoordinate | Float? | sí |
| eastCoordinate | Float? | sí |
| geometryType | String? | sí |
| magneticPlanAttachment | String? | sí |
| locationDetailsCache | String? | sí |
| locationName | String? | sí |
| naturalResourcesAffected | String? | sí |
| waterBodyAffected | String? | sí |
| mainWaterBodyAffected | String? | sí |
| groundwaterAffected | String? | sí |
| aquiferType | String? | sí |
| floraAffected | String? | sí |
| faunaAffected | String? | sí |
| hasCommunityAffected | Boolean | no |
| communityAffectedType | String? | sí |
| ethnicCommunitiesAffected | String? | sí |
| actionsTaken | String? | sí |
| actionsDescription | String? | sí |
| externalSupportRequired | String? | sí |
| supportingEntitiesList | String? | sí |
| limitationForContingencyAttention | String? | sí |
| lastNotificationSent | DateTime? | sí |
| projectId | Int? | sí |
| clientId | Int? | sí |
| projectActivityId | Int? | sí |
| images | String? | sí |

**Relaciones:**
- pertenece a `MainEmergencytypes` vía `emergencyTypeId`
- pertenece a `MapsZonemap` vía `companyZoneId`
- pertenece a `MapsRoad` vía `roadId`
- pertenece a `CompaniesCategory` vía `extraCategory`
- pertenece a `MapsPointmap` vía `controlPointId`
- pertenece a `CompaniesCompany` vía `companyId`
- pertenece a `UsersUser` vía `userCreatedId`
- pertenece a `MainCity` vía `cityId`
- pertenece a `ActivitiesProject` vía `projectId`
- pertenece a `ActivitiesClient` vía `clientId`
- pertenece a `ActivitiesActivity` vía `projectActivityId`

### ActivitiesActivitylistAssignedTo (`activities_activitylist_assigned_to`)  _— tabla de referencia_

| Columna | Tipo | Nulo |
|---|---|---|
| id | Int (PK, auto) | no |
| activitylistId | BigInt | no |
| userId | BigInt | no |

### ActivitiesActivityAssignedTo (`activities_activity_assigned_to`)  _— tabla de referencia_

| Columna | Tipo | Nulo |
|---|---|---|
| id | Int (PK, auto) | no |
| activityId | BigInt | no |
| userId | BigInt | no |

### ActivitiesTask (`activities_task`)  _— tabla de referencia_

| Columna | Tipo | Nulo |
|---|---|---|
| id | Int (PK, auto) | no |
| activityId | BigInt | no |
| description | String | no |
| isCompleted | Boolean | no |
| taskOrder | Int | no |
| userCreatedId | BigInt | no |

### CompaniesCompanyEmergenciesAllowed (`companies_company_emergencies_allowed`)  _— tabla de referencia_

| Columna | Tipo | Nulo |
|---|---|---|
| id | Int (PK, auto) | no |
| companyId | BigInt | no |
| emergencytypesId | BigInt | no |

### CompaniesCompanyExtraZones (`companies_company_extra_zones`)  _— tabla de referencia_

| Columna | Tipo | Nulo |
|---|---|---|
| id | Int (PK, auto) | no |
| companyId | BigInt | no |
| zonemapId | BigInt | no |

### CompaniesCompanyExtraPoints (`companies_company_extra_points`)  _— tabla de referencia_

| Columna | Tipo | Nulo |
|---|---|---|
| id | Int (PK, auto) | no |
| companyId | BigInt | no |
| pointmapId | BigInt | no |

### CompaniesCompanyExtraLines (`companies_company_extra_lines`)  _— tabla de referencia_

| Columna | Tipo | Nulo |
|---|---|---|
| id | Int (PK, auto) | no |
| companyId | BigInt | no |
| linemapId | BigInt | no |

### CompaniesCategoryZones (`companies_category_zones`)  _— tabla de referencia_

| Columna | Tipo | Nulo |
|---|---|---|
| id | Int (PK, auto) | no |
| categoryId | BigInt | no |
| zonemapId | BigInt | no |

### CompaniesIncidentEmergencyTypes (`companies_incident_emergency_types`)  _— tabla de referencia_

| Columna | Tipo | Nulo |
|---|---|---|
| id | Int (PK, auto) | no |
| incidentId | BigInt | no |
| emergencytypesId | BigInt | no |

### CompaniesExcelcolumnconfig (`companies_excelcolumnconfig`)  _— tabla de referencia_

| Columna | Tipo | Nulo |
|---|---|---|
| id | Int (PK, auto) | no |
| excelConfigId | BigInt | no |
| position | Int | no |
| headerTitle | String | no |
| columnName | String | no |
| processingMethod | String? | sí |

### NotificationsNotificationRecipients (`notifications_notification_recipients`)  _— tabla de referencia_

| Columna | Tipo | Nulo |
|---|---|---|
| id | Int (PK, auto) | no |
| notificationId | BigInt | no |
| userId | BigInt | no |

### Notifications2Notificationlog (`notifications2_notificationlog`)  _— tabla de referencia_

| Columna | Tipo | Nulo |
|---|---|---|
| id | Int (PK, auto) | no |
| timestamp | DateTime | no |
| data | String? | sí |
| message | String | no |
| notificationId | Int | no |

### Notifications2Notification (`notifications2_notification`)  _— tabla de referencia_

| Columna | Tipo | Nulo |
|---|---|---|
| id | Int (PK, auto) | no |
| title | String | no |
| body | String | no |
| data | String? | sí |
| sendToAll | Boolean | no |

### Notifications2NotificationRecipients (`notifications2_notification_recipients`)  _— tabla de referencia_

| Columna | Tipo | Nulo |
|---|---|---|
| id | Int (PK, auto) | no |
| notificationId | BigInt | no |
| userId | BigInt | no |

### UsersUserCompanies (`users_user_companies`)  _— tabla de referencia_

| Columna | Tipo | Nulo |
|---|---|---|
| id | Int (PK, auto) | no |
| userId | BigInt | no |
| companyId | BigInt | no |

### EmergenciesMultiimage (`emergencies_multiimage`)  _— tabla de referencia_

| Columna | Tipo | Nulo |
|---|---|---|
| id | Int (PK, auto) | no |
| name | String? | sí |

**Relaciones:**
- tiene muchos `EmergenciesImage`

## Relaciones probables (derivadas — confirmar antes de imponer)

El legado no declara claves foráneas. Estas coincidencias de nombre sugieren joins; confirma contra
el código legado (o por el MCP de RNC) antes de crear constraints. El schema no las incluye.

- **MainEmergencytypes** ↔ **MapsZonemap** comparten `icon` — probablemente unidas por ello en el legado.
- **MainEmergencytypes** ↔ **MapsPointmap** comparten `icon` — probablemente unidas por ello en el legado.
- **MainEmergencytypes** ↔ **MapsLinemap** comparten `icon` — probablemente unidas por ello en el legado.
- **MainEmergencytypes** ↔ **CompaniesCategory** comparten `icon` — probablemente unidas por ello en el legado.
- **MainCountry** ↔ **MainState** comparten `slug` — probablemente unidas por ello en el legado.
- **MainCountry** ↔ **MainCity** comparten `slug` — probablemente unidas por ello en el legado.
- **MainCountry** ↔ **CompaniesCompany** comparten `slug` — probablemente unidas por ello en el legado.
- **MainState** ↔ **MainCity** comparten `daneCode`, `slug` — probablemente unidas por ello en el legado.
- **MainState** ↔ **CompaniesCompany** comparten `slug` — probablemente unidas por ello en el legado.
- **MainCity** ↔ **CompaniesCompany** comparten `slug` — probablemente unidas por ello en el legado.
- **MapsZonemap** ↔ **MapsPointmap** comparten `timestamp`, `begin`, `end`, `altitudeMode`, `tessellate`, `extrude`, `visibility`, `drawOrder`, `icon`, `snippet`, `tag`, `displayInMap`, `filename`, `ownerId` — probablemente unidas por ello en el legado.
- **MapsZonemap** ↔ **MapsLinemap** comparten `timestamp`, `begin`, `end`, `altitudeMode`, `tessellate`, `extrude`, `visibility`, `drawOrder`, `icon`, `snippet`, `tag`, `displayInMap`, `filename`, `ownerId` — probablemente unidas por ello en el legado.
- **MapsZonemap** ↔ **MapsRoad** comparten `ownerId` — probablemente unidas por ello en el legado.
- **MapsZonemap** ↔ **ActivitiesChangelog** comparten `timestamp` — probablemente unidas por ello en el legado.
- **MapsZonemap** ↔ **CompaniesCompany** comparten `tag` — probablemente unidas por ello en el legado.
- **MapsZonemap** ↔ **CompaniesCategory** comparten `icon` — probablemente unidas por ello en el legado.
- **MapsZonemap** ↔ **NotificationsNotificationlog** comparten `timestamp` — probablemente unidas por ello en el legado.
- **MapsZonemap** ↔ **Notifications2Notificationlog** comparten `timestamp` — probablemente unidas por ello en el legado.
- **MapsPointmap** ↔ **MapsLinemap** comparten `timestamp`, `begin`, `end`, `altitudeMode`, `tessellate`, `extrude`, `visibility`, `drawOrder`, `icon`, `snippet`, `tag`, `displayInMap`, `filename`, `ownerId` — probablemente unidas por ello en el legado.
- **MapsPointmap** ↔ **MapsRoad** comparten `ownerId` — probablemente unidas por ello en el legado.
- **MapsPointmap** ↔ **ActivitiesChangelog** comparten `timestamp` — probablemente unidas por ello en el legado.
- **MapsPointmap** ↔ **CompaniesCompany** comparten `tag` — probablemente unidas por ello en el legado.
- **MapsPointmap** ↔ **CompaniesCategory** comparten `icon` — probablemente unidas por ello en el legado.
- **MapsPointmap** ↔ **NotificationsNotificationlog** comparten `timestamp` — probablemente unidas por ello en el legado.
- **MapsPointmap** ↔ **Notifications2Notificationlog** comparten `timestamp` — probablemente unidas por ello en el legado.
- **MapsLinemap** ↔ **MapsRoad** comparten `ownerId`, `zoneId` — probablemente unidas por ello en el legado.
- **MapsLinemap** ↔ **ActivitiesChangelog** comparten `objectId`, `timestamp` — probablemente unidas por ello en el legado.
- **MapsLinemap** ↔ **CompaniesCompany** comparten `tag`, `zoneId` — probablemente unidas por ello en el legado.
- **MapsLinemap** ↔ **CompaniesCategory** comparten `icon` — probablemente unidas por ello en el legado.
- **MapsLinemap** ↔ **NotificationsNotificationlog** comparten `timestamp` — probablemente unidas por ello en el legado.
- **MapsLinemap** ↔ **Notifications2Notificationlog** comparten `timestamp` — probablemente unidas por ello en el legado.
- **MapsRoad** ↔ **CompaniesCompany** comparten `zoneId` — probablemente unidas por ello en el legado.
- **MapsRoad** ↔ **CompaniesCompanyExtraLines** comparten `linemapId` — probablemente unidas por ello en el legado.
- **FilesVideo** ↔ **ActivitiesClient** comparten `companyId` — probablemente unidas por ello en el legado.
- **FilesVideo** ↔ **ActivitiesProject** comparten `companyId` — probablemente unidas por ello en el legado.
- **FilesVideo** ↔ **ActivitiesActivitylist** comparten `companyId`, `userCreatedId` — probablemente unidas por ello en el legado.
- **FilesVideo** ↔ **ActivitiesActivity** comparten `userCreatedId` — probablemente unidas por ello en el legado.
- **FilesVideo** ↔ **CompaniesCategory** comparten `companyId` — probablemente unidas por ello en el legado.
- **FilesVideo** ↔ **CompaniesIncident** comparten `companyId`, `title` — probablemente unidas por ello en el legado.
- **FilesVideo** ↔ **CompaniesExcelconfig** comparten `companyId` — probablemente unidas por ello en el legado.
- **FilesVideo** ↔ **NotificationsNotification** comparten `title` — probablemente unidas por ello en el legado.
- **FilesVideo** ↔ **PecsPage** comparten `title`, `companyId`, `created` — probablemente unidas por ello en el legado.
- **FilesVideo** ↔ **PecsMenu** comparten `companyId` — probablemente unidas por ello en el legado.
- **FilesVideo** ↔ **PecsMenuitem** comparten `title` — probablemente unidas por ello en el legado.
- **FilesVideo** ↔ **Notifications2Device** comparten `userCreatedId` — probablemente unidas por ello en el legado.
- **FilesVideo** ↔ **UsersUser** comparten `created` — probablemente unidas por ello en el legado.
- **FilesVideo** ↔ **UsersNote** comparten `title`, `userCreatedId` — probablemente unidas por ello en el legado.
- **FilesVideo** ↔ **ZonesContact** comparten `companyId`, `userCreatedId` — probablemente unidas por ello en el legado.
- **FilesVideo** ↔ **EmergenciesImage** comparten `userCreatedId` — probablemente unidas por ello en el legado.
- **FilesVideo** ↔ **EmergenciesEmergency** comparten `companyId`, `userCreatedId` — probablemente unidas por ello en el legado.
- **FilesVideo** ↔ **ActivitiesTask** comparten `userCreatedId` — probablemente unidas por ello en el legado.
- **FilesVideo** ↔ **CompaniesCompanyEmergenciesAllowed** comparten `companyId` — probablemente unidas por ello en el legado.
- **FilesVideo** ↔ **CompaniesCompanyExtraZones** comparten `companyId` — probablemente unidas por ello en el legado.
- **FilesVideo** ↔ **CompaniesCompanyExtraPoints** comparten `companyId` — probablemente unidas por ello en el legado.
- **FilesVideo** ↔ **CompaniesCompanyExtraLines** comparten `companyId` — probablemente unidas por ello en el legado.
- **FilesVideo** ↔ **Notifications2Notification** comparten `title` — probablemente unidas por ello en el legado.
- **FilesVideo** ↔ **UsersUserCompanies** comparten `companyId` — probablemente unidas por ello en el legado.
- **ActivitiesClient** ↔ **ActivitiesProject** comparten `companyId` — probablemente unidas por ello en el legado.
- **ActivitiesClient** ↔ **ActivitiesActivitylist** comparten `companyId` — probablemente unidas por ello en el legado.
- **ActivitiesClient** ↔ **CompaniesCategory** comparten `companyId` — probablemente unidas por ello en el legado.
- **ActivitiesClient** ↔ **CompaniesIncident** comparten `companyId` — probablemente unidas por ello en el legado.
- **ActivitiesClient** ↔ **CompaniesExcelconfig** comparten `companyId` — probablemente unidas por ello en el legado.
- **ActivitiesClient** ↔ **PecsPage** comparten `companyId` — probablemente unidas por ello en el legado.
- **ActivitiesClient** ↔ **PecsMenu** comparten `companyId` — probablemente unidas por ello en el legado.
- **ActivitiesClient** ↔ **ZonesContact** comparten `companyId` — probablemente unidas por ello en el legado.
- **ActivitiesClient** ↔ **EmergenciesEmergency** comparten `companyId` — probablemente unidas por ello en el legado.
- **ActivitiesClient** ↔ **CompaniesCompanyEmergenciesAllowed** comparten `companyId` — probablemente unidas por ello en el legado.
- **ActivitiesClient** ↔ **CompaniesCompanyExtraZones** comparten `companyId` — probablemente unidas por ello en el legado.
- **ActivitiesClient** ↔ **CompaniesCompanyExtraPoints** comparten `companyId` — probablemente unidas por ello en el legado.
- **ActivitiesClient** ↔ **CompaniesCompanyExtraLines** comparten `companyId` — probablemente unidas por ello en el legado.
- **ActivitiesClient** ↔ **UsersUserCompanies** comparten `companyId` — probablemente unidas por ello en el legado.
- **ActivitiesProject** ↔ **ActivitiesActivitylist** comparten `companyId`, `clientId` — probablemente unidas por ello en el legado.
- **ActivitiesProject** ↔ **CompaniesCategory** comparten `companyId` — probablemente unidas por ello en el legado.
- **ActivitiesProject** ↔ **CompaniesIncident** comparten `companyId` — probablemente unidas por ello en el legado.
- **ActivitiesProject** ↔ **CompaniesExcelconfig** comparten `companyId` — probablemente unidas por ello en el legado.
- **ActivitiesProject** ↔ **PecsPage** comparten `companyId` — probablemente unidas por ello en el legado.
- **ActivitiesProject** ↔ **PecsMenu** comparten `companyId` — probablemente unidas por ello en el legado.
- **ActivitiesProject** ↔ **ZonesContact** comparten `companyId` — probablemente unidas por ello en el legado.
- **ActivitiesProject** ↔ **EmergenciesEmergency** comparten `companyId`, `clientId` — probablemente unidas por ello en el legado.
- **ActivitiesProject** ↔ **CompaniesCompanyEmergenciesAllowed** comparten `companyId` — probablemente unidas por ello en el legado.
- **ActivitiesProject** ↔ **CompaniesCompanyExtraZones** comparten `companyId` — probablemente unidas por ello en el legado.
- **ActivitiesProject** ↔ **CompaniesCompanyExtraPoints** comparten `companyId` — probablemente unidas por ello en el legado.
- **ActivitiesProject** ↔ **CompaniesCompanyExtraLines** comparten `companyId` — probablemente unidas por ello en el legado.
- **ActivitiesProject** ↔ **UsersUserCompanies** comparten `companyId` — probablemente unidas por ello en el legado.
- **ActivitiesActivitylist** ↔ **ActivitiesActivity** comparten `userCreatedId` — probablemente unidas por ello en el legado.
- **ActivitiesActivitylist** ↔ **CompaniesCategory** comparten `companyId` — probablemente unidas por ello en el legado.
- **ActivitiesActivitylist** ↔ **CompaniesIncident** comparten `companyId` — probablemente unidas por ello en el legado.
- **ActivitiesActivitylist** ↔ **CompaniesExcelconfig** comparten `companyId` — probablemente unidas por ello en el legado.
- **ActivitiesActivitylist** ↔ **PecsPage** comparten `companyId` — probablemente unidas por ello en el legado.
- **ActivitiesActivitylist** ↔ **PecsMenu** comparten `companyId` — probablemente unidas por ello en el legado.
- **ActivitiesActivitylist** ↔ **Notifications2Device** comparten `userCreatedId` — probablemente unidas por ello en el legado.
- **ActivitiesActivitylist** ↔ **UsersNote** comparten `userCreatedId` — probablemente unidas por ello en el legado.
- **ActivitiesActivitylist** ↔ **ZonesContact** comparten `companyId`, `userCreatedId` — probablemente unidas por ello en el legado.
- **ActivitiesActivitylist** ↔ **EmergenciesImage** comparten `userCreatedId` — probablemente unidas por ello en el legado.
- **ActivitiesActivitylist** ↔ **EmergenciesEmergency** comparten `companyId`, `userCreatedId`, `projectId`, `clientId` — probablemente unidas por ello en el legado.
- **ActivitiesActivitylist** ↔ **ActivitiesTask** comparten `userCreatedId` — probablemente unidas por ello en el legado.
- **ActivitiesActivitylist** ↔ **CompaniesCompanyEmergenciesAllowed** comparten `companyId` — probablemente unidas por ello en el legado.
- **ActivitiesActivitylist** ↔ **CompaniesCompanyExtraZones** comparten `companyId` — probablemente unidas por ello en el legado.
- **ActivitiesActivitylist** ↔ **CompaniesCompanyExtraPoints** comparten `companyId` — probablemente unidas por ello en el legado.
- **ActivitiesActivitylist** ↔ **CompaniesCompanyExtraLines** comparten `companyId` — probablemente unidas por ello en el legado.
- **ActivitiesActivitylist** ↔ **UsersUserCompanies** comparten `companyId` — probablemente unidas por ello en el legado.
- **ActivitiesActivity** ↔ **Notifications2Device** comparten `userCreatedId` — probablemente unidas por ello en el legado.
- **ActivitiesActivity** ↔ **UsersNote** comparten `registerDate`, `userCreatedId` — probablemente unidas por ello en el legado.
- **ActivitiesActivity** ↔ **ZonesContact** comparten `userCreatedId` — probablemente unidas por ello en el legado.
- **ActivitiesActivity** ↔ **EmergenciesImage** comparten `registerDate`, `userCreatedId` — probablemente unidas por ello en el legado.
- **ActivitiesActivity** ↔ **EmergenciesEmergency** comparten `registerDate`, `dateModified`, `userCreatedId` — probablemente unidas por ello en el legado.
- **ActivitiesActivity** ↔ **ActivitiesActivitylistAssignedTo** comparten `activitylistId` — probablemente unidas por ello en el legado.
- **ActivitiesActivity** ↔ **ActivitiesTask** comparten `userCreatedId` — probablemente unidas por ello en el legado.
- **ActivitiesChangelog** ↔ **NotificationsNotificationlog** comparten `timestamp` — probablemente unidas por ello en el legado.
- **ActivitiesChangelog** ↔ **ActivitiesActivitylistAssignedTo** comparten `userId` — probablemente unidas por ello en el legado.
- **ActivitiesChangelog** ↔ **ActivitiesActivityAssignedTo** comparten `userId` — probablemente unidas por ello en el legado.
- **ActivitiesChangelog** ↔ **NotificationsNotificationRecipients** comparten `userId` — probablemente unidas por ello en el legado.
- **ActivitiesChangelog** ↔ **Notifications2Notificationlog** comparten `timestamp` — probablemente unidas por ello en el legado.
- **ActivitiesChangelog** ↔ **Notifications2NotificationRecipients** comparten `userId` — probablemente unidas por ello en el legado.
- **ActivitiesChangelog** ↔ **UsersUserCompanies** comparten `userId` — probablemente unidas por ello en el legado.
- **CompaniesCompany** ↔ **UsersUser** comparten `email` — probablemente unidas por ello en el legado.
- **CompaniesCompany** ↔ **ZonesContact** comparten `email`, `phone` — probablemente unidas por ello en el legado.
- **CompaniesCompany** ↔ **EmergenciesEmergency** comparten `fullname`, `phone` — probablemente unidas por ello en el legado.
- **CompaniesCategory** ↔ **CompaniesIncident** comparten `companyId` — probablemente unidas por ello en el legado.
- **CompaniesCategory** ↔ **CompaniesExcelconfig** comparten `companyId` — probablemente unidas por ello en el legado.
- **CompaniesCategory** ↔ **PecsPage** comparten `companyId` — probablemente unidas por ello en el legado.
- **CompaniesCategory** ↔ **PecsMenu** comparten `companyId` — probablemente unidas por ello en el legado.
- **CompaniesCategory** ↔ **ZonesContact** comparten `companyId` — probablemente unidas por ello en el legado.
- **CompaniesCategory** ↔ **EmergenciesEmergency** comparten `companyId` — probablemente unidas por ello en el legado.
- **CompaniesCategory** ↔ **CompaniesCompanyEmergenciesAllowed** comparten `companyId` — probablemente unidas por ello en el legado.
- **CompaniesCategory** ↔ **CompaniesCompanyExtraZones** comparten `companyId` — probablemente unidas por ello en el legado.
- **CompaniesCategory** ↔ **CompaniesCompanyExtraPoints** comparten `companyId` — probablemente unidas por ello en el legado.
- **CompaniesCategory** ↔ **CompaniesCompanyExtraLines** comparten `companyId` — probablemente unidas por ello en el legado.
- **CompaniesCategory** ↔ **UsersUserCompanies** comparten `companyId` — probablemente unidas por ello en el legado.
- **CompaniesIncident** ↔ **CompaniesExcelconfig** comparten `companyId` — probablemente unidas por ello en el legado.
- **CompaniesIncident** ↔ **NotificationsNotification** comparten `title` — probablemente unidas por ello en el legado.
- **CompaniesIncident** ↔ **PecsPage** comparten `title`, `companyId`, `image` — probablemente unidas por ello en el legado.
- **CompaniesIncident** ↔ **PecsMenu** comparten `companyId` — probablemente unidas por ello en el legado.
- **CompaniesIncident** ↔ **PecsMenuitem** comparten `title`, `link` — probablemente unidas por ello en el legado.
- **CompaniesIncident** ↔ **UsersNote** comparten `title` — probablemente unidas por ello en el legado.
- **CompaniesIncident** ↔ **ZonesContact** comparten `companyId` — probablemente unidas por ello en el legado.
- **CompaniesIncident** ↔ **EmergenciesImage** comparten `image` — probablemente unidas por ello en el legado.
- **CompaniesIncident** ↔ **EmergenciesEmergency** comparten `companyId` — probablemente unidas por ello en el legado.
- **CompaniesIncident** ↔ **CompaniesCompanyEmergenciesAllowed** comparten `companyId` — probablemente unidas por ello en el legado.
- **CompaniesIncident** ↔ **CompaniesCompanyExtraZones** comparten `companyId` — probablemente unidas por ello en el legado.
- **CompaniesIncident** ↔ **CompaniesCompanyExtraPoints** comparten `companyId` — probablemente unidas por ello en el legado.
- **CompaniesIncident** ↔ **CompaniesCompanyExtraLines** comparten `companyId` — probablemente unidas por ello en el legado.
- **CompaniesIncident** ↔ **Notifications2Notification** comparten `title` — probablemente unidas por ello en el legado.
- **CompaniesIncident** ↔ **UsersUserCompanies** comparten `companyId` — probablemente unidas por ello en el legado.
- **CompaniesExcelconfig** ↔ **PecsPage** comparten `companyId` — probablemente unidas por ello en el legado.
- **CompaniesExcelconfig** ↔ **PecsMenu** comparten `companyId` — probablemente unidas por ello en el legado.
- **CompaniesExcelconfig** ↔ **ZonesContact** comparten `companyId` — probablemente unidas por ello en el legado.
- **CompaniesExcelconfig** ↔ **EmergenciesEmergency** comparten `companyId` — probablemente unidas por ello en el legado.
- **CompaniesExcelconfig** ↔ **CompaniesCompanyEmergenciesAllowed** comparten `companyId` — probablemente unidas por ello en el legado.
- **CompaniesExcelconfig** ↔ **CompaniesCompanyExtraZones** comparten `companyId` — probablemente unidas por ello en el legado.
- **CompaniesExcelconfig** ↔ **CompaniesCompanyExtraPoints** comparten `companyId` — probablemente unidas por ello en el legado.
- **CompaniesExcelconfig** ↔ **CompaniesCompanyExtraLines** comparten `companyId` — probablemente unidas por ello en el legado.
- **CompaniesExcelconfig** ↔ **UsersUserCompanies** comparten `companyId` — probablemente unidas por ello en el legado.
- **NotificationsNotificationlog** ↔ **NotificationsNotificationRecipients** comparten `notificationId` — probablemente unidas por ello en el legado.
- **NotificationsNotificationlog** ↔ **Notifications2Notificationlog** comparten `timestamp`, `message`, `notificationId` — probablemente unidas por ello en el legado.
- **NotificationsNotificationlog** ↔ **Notifications2NotificationRecipients** comparten `notificationId` — probablemente unidas por ello en el legado.
- **NotificationsNotification** ↔ **PecsPage** comparten `title` — probablemente unidas por ello en el legado.
- **NotificationsNotification** ↔ **PecsMenuitem** comparten `title` — probablemente unidas por ello en el legado.
- **NotificationsNotification** ↔ **UsersNote** comparten `title` — probablemente unidas por ello en el legado.
- **NotificationsNotification** ↔ **Notifications2Notification** comparten `title`, `sendToAll` — probablemente unidas por ello en el legado.
- **PecsPage** ↔ **PecsMenu** comparten `companyId` — probablemente unidas por ello en el legado.
- **PecsPage** ↔ **PecsMenuitem** comparten `title`, `published`, `video` — probablemente unidas por ello en el legado.
- **PecsPage** ↔ **UsersUser** comparten `created` — probablemente unidas por ello en el legado.
- **PecsPage** ↔ **UsersNote** comparten `title` — probablemente unidas por ello en el legado.
- **PecsPage** ↔ **ZonesContact** comparten `companyId` — probablemente unidas por ello en el legado.
- **PecsPage** ↔ **EmergenciesImage** comparten `image` — probablemente unidas por ello en el legado.
- **PecsPage** ↔ **EmergenciesEmergency** comparten `companyId` — probablemente unidas por ello en el legado.
- **PecsPage** ↔ **CompaniesCompanyEmergenciesAllowed** comparten `companyId` — probablemente unidas por ello en el legado.
- **PecsPage** ↔ **CompaniesCompanyExtraZones** comparten `companyId` — probablemente unidas por ello en el legado.
- **PecsPage** ↔ **CompaniesCompanyExtraPoints** comparten `companyId` — probablemente unidas por ello en el legado.
- **PecsPage** ↔ **CompaniesCompanyExtraLines** comparten `companyId` — probablemente unidas por ello en el legado.
- **PecsPage** ↔ **Notifications2Notification** comparten `title` — probablemente unidas por ello en el legado.
- **PecsPage** ↔ **UsersUserCompanies** comparten `companyId` — probablemente unidas por ello en el legado.
- **PecsMenu** ↔ **ZonesContact** comparten `companyId` — probablemente unidas por ello en el legado.
- **PecsMenu** ↔ **EmergenciesEmergency** comparten `companyId` — probablemente unidas por ello en el legado.
- **PecsMenu** ↔ **CompaniesCompanyEmergenciesAllowed** comparten `companyId` — probablemente unidas por ello en el legado.
- **PecsMenu** ↔ **CompaniesCompanyExtraZones** comparten `companyId` — probablemente unidas por ello en el legado.
- **PecsMenu** ↔ **CompaniesCompanyExtraPoints** comparten `companyId` — probablemente unidas por ello en el legado.
- **PecsMenu** ↔ **CompaniesCompanyExtraLines** comparten `companyId` — probablemente unidas por ello en el legado.
- **PecsMenu** ↔ **UsersUserCompanies** comparten `companyId` — probablemente unidas por ello en el legado.
- **PecsMenuitem** ↔ **UsersNote** comparten `title` — probablemente unidas por ello en el legado.
- **PecsMenuitem** ↔ **Notifications2Notification** comparten `title` — probablemente unidas por ello en el legado.
- **Notifications2Device** ↔ **UsersNote** comparten `userCreatedId` — probablemente unidas por ello en el legado.
- **Notifications2Device** ↔ **ZonesContact** comparten `userCreatedId` — probablemente unidas por ello en el legado.
- **Notifications2Device** ↔ **EmergenciesImage** comparten `userCreatedId` — probablemente unidas por ello en el legado.
- **Notifications2Device** ↔ **EmergenciesEmergency** comparten `userCreatedId` — probablemente unidas por ello en el legado.
- **Notifications2Device** ↔ **ActivitiesTask** comparten `userCreatedId` — probablemente unidas por ello en el legado.
- **UsersUser** ↔ **ZonesContact** comparten `firstName`, `lastName`, `email`, `isActive` — probablemente unidas por ello en el legado.
- **UsersNote** ↔ **ZonesContact** comparten `userCreatedId` — probablemente unidas por ello en el legado.
- **UsersNote** ↔ **EmergenciesImage** comparten `registerDate`, `userCreatedId` — probablemente unidas por ello en el legado.
- **UsersNote** ↔ **EmergenciesEmergency** comparten `registerDate`, `userCreatedId` — probablemente unidas por ello en el legado.
- **UsersNote** ↔ **ActivitiesTask** comparten `userCreatedId` — probablemente unidas por ello en el legado.
- **UsersNote** ↔ **Notifications2Notification** comparten `title`, `body` — probablemente unidas por ello en el legado.
- **ZonesContact** ↔ **EmergenciesImage** comparten `userCreatedId` — probablemente unidas por ello en el legado.
- **ZonesContact** ↔ **EmergenciesEmergency** comparten `companyId`, `userCreatedId`, `phone` — probablemente unidas por ello en el legado.
- **ZonesContact** ↔ **ActivitiesTask** comparten `userCreatedId` — probablemente unidas por ello en el legado.
- **ZonesContact** ↔ **CompaniesCompanyEmergenciesAllowed** comparten `companyId` — probablemente unidas por ello en el legado.
- **ZonesContact** ↔ **CompaniesCompanyExtraZones** comparten `companyId` — probablemente unidas por ello en el legado.
- **ZonesContact** ↔ **CompaniesCompanyExtraPoints** comparten `companyId` — probablemente unidas por ello en el legado.
- **ZonesContact** ↔ **CompaniesCompanyExtraLines** comparten `companyId` — probablemente unidas por ello en el legado.
- **ZonesContact** ↔ **UsersUserCompanies** comparten `companyId` — probablemente unidas por ello en el legado.
- **EmergenciesImage** ↔ **EmergenciesEmergency** comparten `registerDate`, `userCreatedId` — probablemente unidas por ello en el legado.
- **EmergenciesImage** ↔ **ActivitiesTask** comparten `userCreatedId` — probablemente unidas por ello en el legado.
- **EmergenciesEmergency** ↔ **ActivitiesTask** comparten `userCreatedId` — probablemente unidas por ello en el legado.
- **EmergenciesEmergency** ↔ **CompaniesCompanyEmergenciesAllowed** comparten `companyId` — probablemente unidas por ello en el legado.
- **EmergenciesEmergency** ↔ **CompaniesCompanyExtraZones** comparten `companyId` — probablemente unidas por ello en el legado.
- **EmergenciesEmergency** ↔ **CompaniesCompanyExtraPoints** comparten `companyId` — probablemente unidas por ello en el legado.
- **EmergenciesEmergency** ↔ **CompaniesCompanyExtraLines** comparten `companyId` — probablemente unidas por ello en el legado.
- **EmergenciesEmergency** ↔ **UsersUserCompanies** comparten `companyId` — probablemente unidas por ello en el legado.
- **ActivitiesActivitylistAssignedTo** ↔ **ActivitiesActivityAssignedTo** comparten `userId` — probablemente unidas por ello en el legado.
- **ActivitiesActivitylistAssignedTo** ↔ **NotificationsNotificationRecipients** comparten `userId` — probablemente unidas por ello en el legado.
- **ActivitiesActivitylistAssignedTo** ↔ **Notifications2NotificationRecipients** comparten `userId` — probablemente unidas por ello en el legado.
- **ActivitiesActivitylistAssignedTo** ↔ **UsersUserCompanies** comparten `userId` — probablemente unidas por ello en el legado.
- **ActivitiesActivityAssignedTo** ↔ **ActivitiesTask** comparten `activityId` — probablemente unidas por ello en el legado.
- **ActivitiesActivityAssignedTo** ↔ **NotificationsNotificationRecipients** comparten `userId` — probablemente unidas por ello en el legado.
- **ActivitiesActivityAssignedTo** ↔ **Notifications2NotificationRecipients** comparten `userId` — probablemente unidas por ello en el legado.
- **ActivitiesActivityAssignedTo** ↔ **UsersUserCompanies** comparten `userId` — probablemente unidas por ello en el legado.
- **CompaniesCompanyEmergenciesAllowed** ↔ **CompaniesCompanyExtraZones** comparten `companyId` — probablemente unidas por ello en el legado.
- **CompaniesCompanyEmergenciesAllowed** ↔ **CompaniesCompanyExtraPoints** comparten `companyId` — probablemente unidas por ello en el legado.
- **CompaniesCompanyEmergenciesAllowed** ↔ **CompaniesCompanyExtraLines** comparten `companyId` — probablemente unidas por ello en el legado.
- **CompaniesCompanyEmergenciesAllowed** ↔ **CompaniesIncidentEmergencyTypes** comparten `emergencytypesId` — probablemente unidas por ello en el legado.
- **CompaniesCompanyEmergenciesAllowed** ↔ **UsersUserCompanies** comparten `companyId` — probablemente unidas por ello en el legado.
- **CompaniesCompanyExtraZones** ↔ **CompaniesCompanyExtraPoints** comparten `companyId` — probablemente unidas por ello en el legado.
- **CompaniesCompanyExtraZones** ↔ **CompaniesCompanyExtraLines** comparten `companyId` — probablemente unidas por ello en el legado.
- **CompaniesCompanyExtraZones** ↔ **CompaniesCategoryZones** comparten `zonemapId` — probablemente unidas por ello en el legado.
- **CompaniesCompanyExtraZones** ↔ **UsersUserCompanies** comparten `companyId` — probablemente unidas por ello en el legado.
- **CompaniesCompanyExtraPoints** ↔ **CompaniesCompanyExtraLines** comparten `companyId` — probablemente unidas por ello en el legado.
- **CompaniesCompanyExtraPoints** ↔ **UsersUserCompanies** comparten `companyId` — probablemente unidas por ello en el legado.
- **CompaniesCompanyExtraLines** ↔ **UsersUserCompanies** comparten `companyId` — probablemente unidas por ello en el legado.
- **NotificationsNotificationRecipients** ↔ **Notifications2Notificationlog** comparten `notificationId` — probablemente unidas por ello en el legado.
- **NotificationsNotificationRecipients** ↔ **Notifications2NotificationRecipients** comparten `notificationId`, `userId` — probablemente unidas por ello en el legado.
- **NotificationsNotificationRecipients** ↔ **UsersUserCompanies** comparten `userId` — probablemente unidas por ello en el legado.
- **Notifications2Notificationlog** ↔ **Notifications2NotificationRecipients** comparten `notificationId` — probablemente unidas por ello en el legado.
- **Notifications2NotificationRecipients** ↔ **UsersUserCompanies** comparten `userId` — probablemente unidas por ello en el legado.

## Risks / Trade-offs

- [Stack distinto del elegido] → `design.md` y `config.yaml` son la referencia; el agente no cambia el stack.
- [Schema inventado para un campo a confirmar] → cada change lista sus campos a confirmar; sin columna confirmada, sin columna.
