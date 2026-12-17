# Tasks

## 1. Scaffold

- [ ] 1.1 Crear el frontend nextjs + shadcn/ui y el backend nextjs con prisma según `design.md`; la app arranca vacía con `docker compose up --build`.
- [ ] 1.2 Instalar y configurar la biblioteca de UI shadcn/ui: npx shadcn@latest init && npx shadcn@latest add button input textarea select command popover calendar switch table pagination alert-dialog sonner form sidebar breadcrumb dropdown-menu. Layout base con navegación.
- [ ] 1.3 Base de datos sqlite con migraciones versionadas; migración inicial vacía aplicada al arrancar.

## 2. Convenciones

- [ ] 2.1 Contrato REST: `/api/<entidad>` con `GET` paginado (`page`, `size`, `q`), `POST`, `GET /:id`, `PUT /:id`, `DELETE /:id`; error de validación `400` con mensaje por campo.
- [ ] 2.2 Navegación principal con un ítem por entidad gestionada (MainConfigurations, MainEmergencytypes, MainCountries, MainStates, MainCities, MapsZonemaps, MapsPointmaps, MapsLinemaps, MapsRoads, FilesVideos, ActivitiesClients, ActivitiesProjects, ActivitiesActivitylists, ActivitiesActivities, ActivitiesChangelogs, CompaniesCompanies, CompaniesCategorytypes, CompaniesCategories, CompaniesIncidents, CompaniesExcelconfigs, NotificationsNotificationlogs, NotificationsNotifications, PecsPages, PecsMenus, PecsMenuitems, Notifications2Devices, UsersUsers, UsersNotes, ZonesZones, ZonesContacts, EmergenciesImages, EmergenciesEmergencies); test de que cada ítem abre la ruta.
- [ ] 2.3 `.env.example` con toda variable leída por la app; CORS solo para el origen del frontend.

## 3. Datos de referencia

- [ ] 3.1 Tabla `activities_activitylist_assigned_to` (ActivitiesActivitylistAssignedTos) con migración y API `GET /api/activities_activitylist_assigned_tos` de solo lectura; test listando la tabla.
- [ ] 3.2 Tabla `activities_activity_assigned_to` (ActivitiesActivityAssignedTos) con migración y API `GET /api/activities_activity_assigned_tos` de solo lectura; test listando la tabla.
- [ ] 3.3 Tabla `activities_task` (ActivitiesTasks) con migración y API `GET /api/activities_tasks` de solo lectura; test listando la tabla.
- [ ] 3.4 Tabla `companies_company_emergencies_allowed` (CompaniesCompanyEmergenciesAlloweds) con migración y API `GET /api/companies_company_emergencies_alloweds` de solo lectura; test listando la tabla.
- [ ] 3.5 Tabla `companies_company_extra_zones` (CompaniesCompanyExtraZones) con migración y API `GET /api/companies_company_extra_zones` de solo lectura; test listando la tabla.
- [ ] 3.6 Tabla `companies_company_extra_points` (CompaniesCompanyExtraPoints) con migración y API `GET /api/companies_company_extra_points` de solo lectura; test listando la tabla.
- [ ] 3.7 Tabla `companies_company_extra_lines` (CompaniesCompanyExtraLines) con migración y API `GET /api/companies_company_extra_lines` de solo lectura; test listando la tabla.
- [ ] 3.8 Tabla `companies_category_zones` (CompaniesCategoryZones) con migración y API `GET /api/companies_category_zones` de solo lectura; test listando la tabla.
- [ ] 3.9 Tabla `companies_incident_emergency_types` (CompaniesIncidentEmergencyTypes) con migración y API `GET /api/companies_incident_emergency_types` de solo lectura; test listando la tabla.
- [ ] 3.10 Tabla `companies_excelcolumnconfig` (CompaniesExcelcolumnconfigs) con migración y API `GET /api/companies_excelcolumnconfigs` de solo lectura; test listando la tabla.
- [ ] 3.11 Tabla `notifications_notification_recipients` (NotificationsNotificationRecipients) con migración y API `GET /api/notifications_notification_recipients` de solo lectura; test listando la tabla.
- [ ] 3.12 Tabla `notifications2_notificationlog` (Notifications2Notificationlogs) con migración y API `GET /api/notifications2_notificationlogs` de solo lectura; test listando la tabla.
- [ ] 3.13 Tabla `notifications2_notification` (Notifications2Notifications) con migración y API `GET /api/notifications2_notifications` de solo lectura; test listando la tabla.
- [ ] 3.14 Tabla `notifications2_notification_recipients` (Notifications2NotificationRecipients) con migración y API `GET /api/notifications2_notification_recipients` de solo lectura; test listando la tabla.
- [ ] 3.15 Tabla `users_user_companies` (UsersUserCompanies) con migración y API `GET /api/users_user_companies` de solo lectura; test listando la tabla.
- [ ] 3.16 Tabla `emergencies_multiimage` (EmergenciesMultiimages) con migración y API `GET /api/emergencies_multiimages` de solo lectura; test listando la tabla.

## 4. Locale, formatos y máscaras

- [ ] 4.1 Locale `es-MX`: un formateador de fecha (`DD/MM/YYYY`) y uno de moneda (`COL`) compartidos por toda lista y formulario; probar una fecha y un importe.

## 5. Verificación

- [ ] 5.1 `openspec validate 001-project-foundation --strict` pasa; smoke test arranca la app y abre cada ítem de la navegación.
