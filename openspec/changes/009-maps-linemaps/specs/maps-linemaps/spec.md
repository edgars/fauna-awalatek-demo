# Spec Delta

## Purpose

Registro de MapsLinemaps: la aplicación SHALL mantener los registros de `maps_linemap` como lo hacía el sistema legado — listar, crear, editar y eliminar — aplicando las reglas de negocio extraídas del legado.

## ADDED Requirements

### Requirement: Listar MapsLinemaps
El sistema SHALL mostrar en `/maps_linemaps` una lista paginada de MapsLinemaps con búsqueda y las columnas: `name`, `filename`, `altitudeMode`, `icon`, `snippet`.

#### Scenario: Abrir la lista
- **WHEN** el operador abre `/maps_linemaps`
- **THEN** ve la tabla con las columnas `name`, `filename`, `altitudeMode`, `icon`, `snippet`, paginada
- **AND** puede filtrar con la búsqueda

### Requirement: Crear MapsLinemaps
El sistema SHALL permitir crear un registro de MapsLinemaps en `/maps_linemaps/new` con los campos, en este orden: `name`, `description`, `filename`, `altitudeMode`, `icon`, `snippet`, `tag`, `line`, `ownerId`, `color`, `zoneId`, `timestamp`, `begin`, `end`, `tessellate`, `extrude`, `visibility`, `drawOrder`, `objectId`, `shapeLength`, `displayInMap`.

#### Scenario: Guardar un registro válido
- **WHEN** el operador rellena el formulario y guarda
- **THEN** el registro se graba en `maps_linemap` y la lista lo muestra

### Requirement: Editar MapsLinemaps
El sistema SHALL permitir editar un registro existente de MapsLinemaps en `/maps_linemaps/[id]/edit`, con el formulario prellenado.

#### Scenario: Modificar un registro
- **WHEN** el operador abre un registro de la lista, cambia un campo y guarda
- **THEN** el registro se actualiza y la lista refleja el cambio

### Requirement: Eliminar MapsLinemaps
El sistema SHALL permitir eliminar un registro de MapsLinemaps tras una confirmación explícita.

#### Scenario: Eliminar con confirmación
- **GIVEN** un registro abierto para edición
- **WHEN** el operador pulsa *Eliminar* y confirma
- **THEN** el registro se borra de `maps_linemap` y la lista deja de mostrarlo
- **AND** cancelar la confirmación no cambia nada

### Requirement: Campos obligatorios de MapsLinemaps
El sistema SHALL rechazar guardar MapsLinemaps sin los campos obligatorios: `line`, `color`.

#### Scenario: Guardar sin un campo obligatorio
- **WHEN** el operador guarda con `line` vacío
- **THEN** el formulario muestra un error inline en el campo y nada se graba
- **AND** la API responde `400` con el mensaje del campo

### Requirement: `ownerId` referencia CompaniesCompany
El campo `ownerId` de MapsLinemaps SHALL elegirse entre los registros de CompaniesCompany (lista de `/api/companies_companies`) y guardar el id del registro elegido.

#### Scenario: Elegir un registro relacionado
- **WHEN** el operador abre el campo `ownerId`
- **THEN** ve los registros de CompaniesCompany y, al elegir uno, su id se guarda en `ownerId`

### Requirement: `zoneId` referencia MapsZonemap
El campo `zoneId` de MapsLinemaps SHALL elegirse entre los registros de MapsZonemap (lista de `/api/maps_zonemaps`) y guardar el id del registro elegido.

#### Scenario: Elegir un registro relacionado
- **WHEN** el operador abre el campo `zoneId`
- **THEN** ve los registros de MapsZonemap y, al elegir uno, su id se guarda en `zoneId`

