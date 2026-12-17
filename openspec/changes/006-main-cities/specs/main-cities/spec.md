# Spec Delta

## Purpose

Registro de MainCities: la aplicación SHALL mantener los registros de `main_city` como lo hacía el sistema legado — listar, crear, editar y eliminar — aplicando las reglas de negocio extraídas del legado.

## ADDED Requirements

### Requirement: Listar MainCities
El sistema SHALL mostrar en `/main_cities` una lista paginada de MainCities con búsqueda y las columnas: `name`, `daneCode`, `stateId`, `slug`, `geoLocation`.

#### Scenario: Abrir la lista
- **WHEN** el operador abre `/main_cities`
- **THEN** ve la tabla con las columnas `name`, `daneCode`, `stateId`, `slug`, `geoLocation`, paginada
- **AND** puede filtrar con la búsqueda

### Requirement: Crear MainCities
El sistema SHALL permitir crear un registro de MainCities en `/main_cities/new` con los campos, en este orden: `name`, `daneCode`, `stateId`, `slug`, `geoLocation`, `coordsLat`, `coordsLong`.

#### Scenario: Guardar un registro válido
- **WHEN** el operador rellena el formulario y guarda
- **THEN** el registro se graba en `main_city` y la lista lo muestra

### Requirement: Editar MainCities
El sistema SHALL permitir editar un registro existente de MainCities en `/main_cities/[id]/edit`, con el formulario prellenado.

#### Scenario: Modificar un registro
- **WHEN** el operador abre un registro de la lista, cambia un campo y guarda
- **THEN** el registro se actualiza y la lista refleja el cambio

### Requirement: Eliminar MainCities
El sistema SHALL permitir eliminar un registro de MainCities tras una confirmación explícita.

#### Scenario: Eliminar con confirmación
- **GIVEN** un registro abierto para edición
- **WHEN** el operador pulsa *Eliminar* y confirma
- **THEN** el registro se borra de `main_city` y la lista deja de mostrarlo
- **AND** cancelar la confirmación no cambia nada

### Requirement: Campos obligatorios de MainCities
El sistema SHALL rechazar guardar MainCities sin los campos obligatorios: `name`, `daneCode`, `stateId`, `slug`.

#### Scenario: Guardar sin un campo obligatorio
- **WHEN** el operador guarda con `name` vacío
- **THEN** el formulario muestra un error inline en el campo y nada se graba
- **AND** la API responde `400` con el mensaje del campo

### Requirement: `stateId` referencia MainState
El campo `stateId` de MainCities SHALL elegirse entre los registros de MainState (lista de `/api/main_states`) y guardar el id del registro elegido.

#### Scenario: Elegir un registro relacionado
- **WHEN** el operador abre el campo `stateId`
- **THEN** ve los registros de MainState y, al elegir uno, su id se guarda en `stateId`

