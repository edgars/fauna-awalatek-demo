# Spec Delta

## Purpose

Registro de MapsZonemaps: la aplicación SHALL mantener los registros de `maps_zonemap` como lo hacía el sistema legado — listar, crear, editar y eliminar — aplicando las reglas de negocio extraídas del legado.

## ADDED Requirements

### Requirement: Listar MapsZonemaps
El sistema SHALL mostrar en `/maps_zonemaps` una lista paginada de MapsZonemaps con búsqueda y las columnas: `name`, `filename`, `altitudeMode`, `icon`, `snippet`.

#### Scenario: Abrir la lista
- **WHEN** el operador abre `/maps_zonemaps`
- **THEN** ve la tabla con las columnas `name`, `filename`, `altitudeMode`, `icon`, `snippet`, paginada
- **AND** puede filtrar con la búsqueda

### Requirement: Crear MapsZonemaps
El sistema SHALL permitir crear un registro de MapsZonemaps en `/maps_zonemaps/new` con los campos, en este orden: `name`, `description`, `filename`, `altitudeMode`, `icon`, `snippet`, `tag`, `mpoly`, `ownerId`, `borderColor`, `timestamp`, `begin`, `end`, `tessellate`, `extrude`, `visibility`, `drawOrder`, `opacity`, `displayInMap`, `isBlock`.

#### Scenario: Guardar un registro válido
- **WHEN** el operador rellena el formulario y guarda
- **THEN** el registro se graba en `maps_zonemap` y la lista lo muestra

### Requirement: Editar MapsZonemaps
El sistema SHALL permitir editar un registro existente de MapsZonemaps en `/maps_zonemaps/[id]/edit`, con el formulario prellenado.

#### Scenario: Modificar un registro
- **WHEN** el operador abre un registro de la lista, cambia un campo y guarda
- **THEN** el registro se actualiza y la lista refleja el cambio

### Requirement: Eliminar MapsZonemaps
El sistema SHALL permitir eliminar un registro de MapsZonemaps tras una confirmación explícita.

#### Scenario: Eliminar con confirmación
- **GIVEN** un registro abierto para edición
- **WHEN** el operador pulsa *Eliminar* y confirma
- **THEN** el registro se borra de `maps_zonemap` y la lista deja de mostrarlo
- **AND** cancelar la confirmación no cambia nada

### Requirement: Opacity must be at least 0.0
El sistema SHALL aplicar la regla `RK-834514cda0c0`: Opacity must be at least 0.0 (origen: `models.py:53`)

#### Scenario: Regla aplicada
- **WHEN** el operador guarda mientras `opacity` como mínimo `0.0`
- **THEN** el formulario muestra "Opacity must be at least 0.0" en el campo, la API responde `400` y nada se guarda

### Requirement: Opacity must be at most 1.0
El sistema SHALL aplicar la regla `RK-4cf67e927d9b`: Opacity must be at most 1.0 (origen: `models.py:53`)

#### Scenario: Regla aplicada
- **WHEN** el operador guarda mientras `opacity` como máximo `1.0`
- **THEN** el formulario muestra "Opacity must be at most 1.0" en el campo, la API responde `400` y nada se guarda

### Requirement: Campos obligatorios de MapsZonemaps
El sistema SHALL rechazar guardar MapsZonemaps sin los campos obligatorios: `mpoly`, `borderColor`, `opacity`.

#### Scenario: Guardar sin un campo obligatorio
- **WHEN** el operador guarda con `mpoly` vacío
- **THEN** el formulario muestra un error inline en el campo y nada se graba
- **AND** la API responde `400` con el mensaje del campo

### Requirement: `ownerId` referencia CompaniesCompany
El campo `ownerId` de MapsZonemaps SHALL elegirse entre los registros de CompaniesCompany (lista de `/api/companies_companies`) y guardar el id del registro elegido.

#### Scenario: Elegir un registro relacionado
- **WHEN** el operador abre el campo `ownerId`
- **THEN** ve los registros de CompaniesCompany y, al elegir uno, su id se guarda en `ownerId`

