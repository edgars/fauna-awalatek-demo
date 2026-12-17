# Spec Delta

## Purpose

Esqueleto de la aplicación Fauna 2.0: navegación, convenciones de API, configuración por entorno y datos de referencia que toda entidad reutiliza.

## ADDED Requirements

### Requirement: Navegación principal
El sistema SHALL ofrecer una navegación principal con un ítem por entidad gestionada: MainConfigurations, MainEmergencytypes, MainCountries, MainStates, MainCities, MapsZonemaps, MapsPointmaps, MapsLinemaps, MapsRoads, FilesVideos, ActivitiesClients, ActivitiesProjects, ActivitiesActivitylists, ActivitiesActivities, ActivitiesChangelogs, CompaniesCompanies, CompaniesCategorytypes, CompaniesCategories, CompaniesIncidents, CompaniesExcelconfigs, NotificationsNotificationlogs,…

#### Scenario: Abrir la app
- **WHEN** el operador abre la aplicación
- **THEN** ve la navegación con MainConfigurations, MainEmergencytypes, MainCountries, MainStates, MainCities, MapsZonemaps, MapsPointmaps, MapsLinemaps, MapsRoads, FilesVideos, ActivitiesClients, ActivitiesProjects, ActivitiesActivitylists, ActivitiesActivities, ActivitiesChangelogs, CompaniesCompanies, CompaniesCategorytypes, CompaniesCategories, CompaniesIncidents, CompaniesExcelconfigs, NotificationsNotificationlogs, NotificationsNotifications, PecsPages, PecsMenus, PecsMenuitems, Notifications2Devices, UsersUsers, UsersNotes, ZonesZones, ZonesContacts, EmergenciesImages, EmergenciesEmergencies y cada ítem abre la lista de la entidad

### Requirement: Convenciones de la API
Toda entidad SHALL exponerse en `/api/<entidad>` con lista paginada (`page`, `size`, `q`), `POST`, `GET /:id`, `PUT /:id` y `DELETE /:id`; los errores de validación SHALL responder `400` con mensaje por campo.

#### Scenario: Cuerpo inválido
- **WHEN** llega un `POST` con un campo obligatorio vacío
- **THEN** la respuesta es `400` y nombra el campo y el mensaje

### Requirement: Configuración por entorno
El sistema SHALL leer toda la configuración (base de datos, URLs, secretos) de variables de entorno documentadas en `.env.example`; ningún secreto SHALL existir en el código.

#### Scenario: Arrancar con `.env`
- **WHEN** el operador copia `.env.example` a `.env`, lo rellena y arranca la app
- **THEN** la app conecta a la base de datos y responde en el puerto configurado

### Requirement: Datos de referencia de solo lectura
Las tablas de referencia (`activities_activitylist_assigned_to`, `activities_activity_assigned_to`, `activities_task`, `companies_company_emergencies_allowed`, `companies_company_extra_zones`, `companies_company_extra_points`, `companies_company_extra_lines`, `companies_category_zones`, `companies_incident_emergency_types`, `companies_excelcolumnconfig`, `notifications_notification_recipients`, `notifications2_notificationlog`, `notifications2_notification`,…

#### Scenario: Cargar un dropdown
- **WHEN** se abre un formulario con un campo que referencia `activities_activitylist_assigned_to`
- **THEN** las opciones vienen de `GET /api/activities_activitylist_assigned_tos` y no existe ruta de edición para `activities_activitylist_assigned_to`

