# Spec Delta

## Purpose

Registro de MapsPointmaps: la aplicación SHALL mantener los registros de `maps_pointmap` como lo hacía el sistema legado — listar, crear, editar y eliminar — aplicando las reglas de negocio extraídas del legado.

## ADDED Requirements

### Requirement: Listar MapsPointmaps
El sistema SHALL mostrar en `/maps_pointmaps` una lista paginada de MapsPointmaps con búsqueda y las columnas: `name`, `filename`, `altitudeMode`, `icon`, `snippet`.

#### Scenario: Abrir la lista
- **WHEN** el operador abre `/maps_pointmaps`
- **THEN** ve la tabla con las columnas `name`, `filename`, `altitudeMode`, `icon`, `snippet`, paginada
- **AND** puede filtrar con la búsqueda

### Requirement: Crear MapsPointmaps
El sistema SHALL permitir crear un registro de MapsPointmaps en `/maps_pointmaps/new` con los campos, en este orden: `name`, `description`, `filename`, `altitudeMode`, `icon`, `snippet`, `tag`, `point`, `ownerId`, `timestamp`, `begin`, `end`, `tessellate`, `extrude`, `visibility`, `drawOrder`, `displayInMap`.

#### Scenario: Guardar un registro válido
- **WHEN** el operador rellena el formulario y guarda
- **THEN** el registro se graba en `maps_pointmap` y la lista lo muestra

### Requirement: Editar MapsPointmaps
El sistema SHALL permitir editar un registro existente de MapsPointmaps en `/maps_pointmaps/[id]/edit`, con el formulario prellenado.

#### Scenario: Modificar un registro
- **WHEN** el operador abre un registro de la lista, cambia un campo y guarda
- **THEN** el registro se actualiza y la lista refleja el cambio

### Requirement: Eliminar MapsPointmaps
El sistema SHALL permitir eliminar un registro de MapsPointmaps tras una confirmación explícita.

#### Scenario: Eliminar con confirmación
- **GIVEN** un registro abierto para edición
- **WHEN** el operador pulsa *Eliminar* y confirma
- **THEN** el registro se borra de `maps_pointmap` y la lista deja de mostrarlo
- **AND** cancelar la confirmación no cambia nada

### Requirement: Campos obligatorios de MapsPointmaps
El sistema SHALL rechazar guardar MapsPointmaps sin los campos obligatorios: `point`.

#### Scenario: Guardar sin un campo obligatorio
- **WHEN** el operador guarda con `point` vacío
- **THEN** el formulario muestra un error inline en el campo y nada se graba
- **AND** la API responde `400` con el mensaje del campo

### Requirement: `ownerId` referencia CompaniesCompany
El campo `ownerId` de MapsPointmaps SHALL elegirse entre los registros de CompaniesCompany (lista de `/api/companies_companies`) y guardar el id del registro elegido.

#### Scenario: Elegir un registro relacionado
- **WHEN** el operador abre el campo `ownerId`
- **THEN** ve los registros de CompaniesCompany y, al elegir uno, su id se guarda en `ownerId`

