# Spec Delta

## Purpose

Registro de EmergenciesEmergencies: la aplicación SHALL mantener los registros de `emergencies_emergency` como lo hacía el sistema legado — listar, crear, editar y eliminar — aplicando las reglas de negocio extraídas del legado.

## ADDED Requirements

### Requirement: Listar EmergenciesEmergencies
El sistema SHALL mostrar en `/emergencies_emergencies` una lista paginada de EmergenciesEmergencies con búsqueda y las columnas: `fullname`, `caseNumber`, `unCode`, `casNumber`, `locationName`.

#### Scenario: Abrir la lista
- **WHEN** el operador abre `/emergencies_emergencies`
- **THEN** ve la tabla con las columnas `fullname`, `caseNumber`, `unCode`, `casNumber`, `locationName`, paginada
- **AND** puede filtrar con la búsqueda

### Requirement: Crear EmergenciesEmergencies
El sistema SHALL permitir crear un registro de EmergenciesEmergencies en `/emergencies_emergencies/new` con los campos, en este orden: `description`, `fullname`, `caseNumber`, `unCode`, `casNumber`, `locationDescription`, `locationName`, `actionsDescription`, `emergencyTypeId`, `extraCategory`, `controlPointId`, `companyId`, `userCreatedId`, `phone`, `avatarUrl`, `sourceGenerator`, `environmentalAuthority`, `causeOfIncident`, `substanceInvolved`, `substanceCharacterization`,…

#### Scenario: Guardar un registro válido
- **WHEN** el operador rellena el formulario y guarda
- **THEN** el registro se graba en `emergencies_emergency` y la lista lo muestra

### Requirement: Editar EmergenciesEmergencies
El sistema SHALL permitir editar un registro existente de EmergenciesEmergencies en `/emergencies_emergencies/[id]/edit`, con el formulario prellenado.

#### Scenario: Modificar un registro
- **WHEN** el operador abre un registro de la lista, cambia un campo y guarda
- **THEN** el registro se actualiza y la lista refleja el cambio

### Requirement: Eliminar EmergenciesEmergencies
El sistema SHALL permitir eliminar un registro de EmergenciesEmergencies tras una confirmación explícita.

#### Scenario: Eliminar con confirmación
- **GIVEN** un registro abierto para edición
- **WHEN** el operador pulsa *Eliminar* y confirma
- **THEN** el registro se borra de `emergencies_emergency` y la lista deja de mostrarlo
- **AND** cancelar la confirmación no cambia nada

### Requirement: finishTime derivado al guardar
El sistema SHALL aplicar la regla `RK-04bf061c2527`: antes de guardar, fijar `finishTime` en el resultado de `datetime.now()` aplicado a `datetime.now()` (efecto a confirmar en el fuente legado) (origen: `models.py:441`)

#### Scenario: Valor derivado al guardar
- **WHEN** el operador guarda el registro bajo la condición legada anotada en `design.md`
- **THEN** `finishTime` se guarda como un valor derivado cuyo efecto está por confirmar (ver `design.md`)
- **AND** **CONFIRMAR** — el efecto de esta derivación no está en la UIR; leer la función legada citada en `design.md` § Open Questions (MCP `getSourceFile`) antes de implementar

### Requirement: locationName derivado al guardar
El sistema SHALL aplicar la regla `RK-8b3dd1d75dd7`: antes de guardar, fijar `locationName` en el resultado de `location_details['display_name']` aplicado a `location_details['display_name']` (efecto a confirmar en el fuente legado) (origen: `models.py:445`)

#### Scenario: Valor derivado al guardar
- **WHEN** el operador guarda el registro y `locationName` vacío y `locationDetails` está definido
- **THEN** `locationName` se guarda como un valor derivado cuyo efecto está por confirmar (ver `design.md`)
- **AND** **CONFIRMAR** — el efecto de esta derivación no está en la UIR; leer la función legada citada en `design.md` § Open Questions (MCP `getSourceFile`) antes de implementar

### Requirement: locationName derivado al guardar — design.md
El sistema SHALL aplicar la regla `RK-d04b67ef7764`: antes de guardar, fijar `locationName` en el valor "" (origen: `models.py:447`)

#### Scenario: Valor derivado al guardar
- **WHEN** el operador guarda el registro bajo la condición legada anotada en `design.md`
- **THEN** `locationName` se guarda como el valor ""

### Requirement: Check field changes (before save of Emergencia)
El sistema SHALL aplicar la regla `RK-fd54dfa4286d`: Check field changes (before save of Emergencia) (origen: `models.py:593`)

#### Scenario: Regla aplicada
- **WHEN** se ejecuta la operación que el legado controla con esta regla
- **THEN** Check field changes (before save of Emergencia)
- **AND** **NEEDS REVIEW** — regla ambigua en el fuente; ver `design.md` § Open Questions

### Requirement: Send notifications all company user (after save of Emergencia)
El sistema SHALL aplicar las reglas `RK-9436ff29d1cb`, `RK-f4a9b8365670`: Send notifications all company user (after save of Emergencia) (origen: `models.py:607`)

#### Scenario: Regla aplicada
- **WHEN** se ejecuta la operación que el legado controla con esta regla
- **THEN** Send notifications all company user (after save of Emergencia)
- **AND** **NEEDS REVIEW** — regla ambigua en el fuente; ver `design.md` § Open Questions

### Requirement: Campos obligatorios de EmergenciesEmergencies
El sistema SHALL rechazar guardar EmergenciesEmergencies sin los campos obligatorios: `description`, `emergencyTypeId`, `companyId`, `userCreatedId`, `coordinateOrigin`, `spilledAmount`, `emergencyLevel`, `status`.

#### Scenario: Guardar sin un campo obligatorio
- **WHEN** el operador guarda con `description` vacío
- **THEN** el formulario muestra un error inline en el campo y nada se graba
- **AND** la API responde `400` con el mensaje del campo

### Requirement: `emergencyTypeId` referencia MainEmergencytypes
El campo `emergencyTypeId` de EmergenciesEmergencies SHALL elegirse entre los registros de MainEmergencytypes (lista de `/api/main_emergencytypes`) y guardar el id del registro elegido.

#### Scenario: Elegir un registro relacionado
- **WHEN** el operador abre el campo `emergencyTypeId`
- **THEN** ve los registros de MainEmergencytypes y, al elegir uno, su id se guarda en `emergencyTypeId`

### Requirement: `companyZoneId` referencia MapsZonemap
El campo `companyZoneId` de EmergenciesEmergencies SHALL elegirse entre los registros de MapsZonemap (lista de `/api/maps_zonemaps`) y guardar el id del registro elegido.

#### Scenario: Elegir un registro relacionado
- **WHEN** el operador abre el campo `companyZoneId`
- **THEN** ve los registros de MapsZonemap y, al elegir uno, su id se guarda en `companyZoneId`

### Requirement: `roadId` referencia MapsRoad
El campo `roadId` de EmergenciesEmergencies SHALL elegirse entre los registros de MapsRoad (lista de `/api/maps_roads`) y guardar el id del registro elegido.

#### Scenario: Elegir un registro relacionado
- **WHEN** el operador abre el campo `roadId`
- **THEN** ve los registros de MapsRoad y, al elegir uno, su id se guarda en `roadId`

### Requirement: `extraCategory` referencia CompaniesCategory
El campo `extraCategory` de EmergenciesEmergencies SHALL elegirse entre los registros de CompaniesCategory (lista de `/api/companies_category`) y guardar el id del registro elegido.

#### Scenario: Elegir un registro relacionado
- **WHEN** el operador abre el campo `extraCategory`
- **THEN** ve los registros de CompaniesCategory y, al elegir uno, su id se guarda en `extraCategory`

### Requirement: `controlPointId` referencia MapsPointmap
El campo `controlPointId` de EmergenciesEmergencies SHALL elegirse entre los registros de MapsPointmap (lista de `/api/maps_pointmaps`) y guardar el id del registro elegido.

#### Scenario: Elegir un registro relacionado
- **WHEN** el operador abre el campo `controlPointId`
- **THEN** ve los registros de MapsPointmap y, al elegir uno, su id se guarda en `controlPointId`

### Requirement: `companyId` referencia CompaniesCompany
El campo `companyId` de EmergenciesEmergencies SHALL elegirse entre los registros de CompaniesCompany (lista de `/api/companies_companies`) y guardar el id del registro elegido.

#### Scenario: Elegir un registro relacionado
- **WHEN** el operador abre el campo `companyId`
- **THEN** ve los registros de CompaniesCompany y, al elegir uno, su id se guarda en `companyId`

### Requirement: `userCreatedId` referencia UsersUser
El campo `userCreatedId` de EmergenciesEmergencies SHALL elegirse entre los registros de UsersUser (lista de `/api/users_users`) y guardar el id del registro elegido.

#### Scenario: Elegir un registro relacionado
- **WHEN** el operador abre el campo `userCreatedId`
- **THEN** ve los registros de UsersUser y, al elegir uno, su id se guarda en `userCreatedId`

### Requirement: `cityId` referencia MainCity
El campo `cityId` de EmergenciesEmergencies SHALL elegirse entre los registros de MainCity (lista de `/api/main_cities`) y guardar el id del registro elegido.

#### Scenario: Elegir un registro relacionado
- **WHEN** el operador abre el campo `cityId`
- **THEN** ve los registros de MainCity y, al elegir uno, su id se guarda en `cityId`

### Requirement: `projectId` referencia ActivitiesProject
El campo `projectId` de EmergenciesEmergencies SHALL elegirse entre los registros de ActivitiesProject (lista de `/api/activities_projects`) y guardar el id del registro elegido.

#### Scenario: Elegir un registro relacionado
- **WHEN** el operador abre el campo `projectId`
- **THEN** ve los registros de ActivitiesProject y, al elegir uno, su id se guarda en `projectId`

### Requirement: `clientId` referencia ActivitiesClient
El campo `clientId` de EmergenciesEmergencies SHALL elegirse entre los registros de ActivitiesClient (lista de `/api/activities_clients`) y guardar el id del registro elegido.

#### Scenario: Elegir un registro relacionado
- **WHEN** el operador abre el campo `clientId`
- **THEN** ve los registros de ActivitiesClient y, al elegir uno, su id se guarda en `clientId`

### Requirement: `projectActivityId` referencia ActivitiesActivity
El campo `projectActivityId` de EmergenciesEmergencies SHALL elegirse entre los registros de ActivitiesActivity (lista de `/api/activities_activities`) y guardar el id del registro elegido.

#### Scenario: Elegir un registro relacionado
- **WHEN** el operador abre el campo `projectActivityId`
- **THEN** ve los registros de ActivitiesActivity y, al elegir uno, su id se guarda en `projectActivityId`

