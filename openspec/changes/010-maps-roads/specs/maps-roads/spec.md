# Spec Delta

## Purpose

Registro de MapsRoads: la aplicación SHALL mantener los registros de `maps_road` como lo hacía el sistema legado — listar, crear, editar y eliminar — aplicando las reglas de negocio extraídas del legado.

## ADDED Requirements

### Requirement: Listar MapsRoads
El sistema SHALL mostrar en `/maps_roads` una lista paginada de MapsRoads con búsqueda y las columnas: `name`, `lineMapId`, `ownerId`, `zoneId`.

#### Scenario: Abrir la lista
- **WHEN** el operador abre `/maps_roads`
- **THEN** ve la tabla con las columnas `name`, `lineMapId`, `ownerId`, `zoneId`, paginada
- **AND** puede filtrar con la búsqueda

### Requirement: Crear MapsRoads
El sistema SHALL permitir crear un registro de MapsRoads en `/maps_roads/new` con los campos, en este orden: `name`, `lineMapId`, `ownerId`, `zoneId`.

#### Scenario: Guardar un registro válido
- **WHEN** el operador rellena el formulario y guarda
- **THEN** el registro se graba en `maps_road` y la lista lo muestra

### Requirement: Editar MapsRoads
El sistema SHALL permitir editar un registro existente de MapsRoads en `/maps_roads/[id]/edit`, con el formulario prellenado.

#### Scenario: Modificar un registro
- **WHEN** el operador abre un registro de la lista, cambia un campo y guarda
- **THEN** el registro se actualiza y la lista refleja el cambio

### Requirement: Eliminar MapsRoads
El sistema SHALL permitir eliminar un registro de MapsRoads tras una confirmación explícita.

#### Scenario: Eliminar con confirmación
- **GIVEN** un registro abierto para edición
- **WHEN** el operador pulsa *Eliminar* y confirma
- **THEN** el registro se borra de `maps_road` y la lista deja de mostrarlo
- **AND** cancelar la confirmación no cambia nada

### Requirement: Campos obligatorios de MapsRoads
El sistema SHALL rechazar guardar MapsRoads sin los campos obligatorios: `name`.

#### Scenario: Guardar sin un campo obligatorio
- **WHEN** el operador guarda con `name` vacío
- **THEN** el formulario muestra un error inline en el campo y nada se graba
- **AND** la API responde `400` con el mensaje del campo

### Requirement: `lineMapId` referencia MapsLinemap
El campo `lineMapId` de MapsRoads SHALL elegirse entre los registros de MapsLinemap (lista de `/api/maps_linemaps`) y guardar el id del registro elegido.

#### Scenario: Elegir un registro relacionado
- **WHEN** el operador abre el campo `lineMapId`
- **THEN** ve los registros de MapsLinemap y, al elegir uno, su id se guarda en `lineMapId`

### Requirement: `ownerId` referencia CompaniesCompany
El campo `ownerId` de MapsRoads SHALL elegirse entre los registros de CompaniesCompany (lista de `/api/companies_companies`) y guardar el id del registro elegido.

#### Scenario: Elegir un registro relacionado
- **WHEN** el operador abre el campo `ownerId`
- **THEN** ve los registros de CompaniesCompany y, al elegir uno, su id se guarda en `ownerId`

### Requirement: `zoneId` referencia MapsZonemap
El campo `zoneId` de MapsRoads SHALL elegirse entre los registros de MapsZonemap (lista de `/api/maps_zonemaps`) y guardar el id del registro elegido.

#### Scenario: Elegir un registro relacionado
- **WHEN** el operador abre el campo `zoneId`
- **THEN** ve los registros de MapsZonemap y, al elegir uno, su id se guarda en `zoneId`

