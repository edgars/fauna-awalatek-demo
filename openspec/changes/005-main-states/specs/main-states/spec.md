# Spec Delta

## Purpose

Registro de MainStates: la aplicación SHALL mantener los registros de `main_state` como lo hacía el sistema legado — listar, crear, editar y eliminar — aplicando las reglas de negocio extraídas del legado.

## ADDED Requirements

### Requirement: Listar MainStates
El sistema SHALL mostrar en `/main_states` una lista paginada de MainStates con búsqueda y las columnas: `name`, `daneCode`, `geonamesCode`, `countryId`, `slug`.

#### Scenario: Abrir la lista
- **WHEN** el operador abre `/main_states`
- **THEN** ve la tabla con las columnas `name`, `daneCode`, `geonamesCode`, `countryId`, `slug`, paginada
- **AND** puede filtrar con la búsqueda

### Requirement: Crear MainStates
El sistema SHALL permitir crear un registro de MainStates en `/main_states/new` con los campos, en este orden: `name`, `daneCode`, `geonamesCode`, `countryId`, `slug`.

#### Scenario: Guardar un registro válido
- **WHEN** el operador rellena el formulario y guarda
- **THEN** el registro se graba en `main_state` y la lista lo muestra

### Requirement: Editar MainStates
El sistema SHALL permitir editar un registro existente de MainStates en `/main_states/[id]/edit`, con el formulario prellenado.

#### Scenario: Modificar un registro
- **WHEN** el operador abre un registro de la lista, cambia un campo y guarda
- **THEN** el registro se actualiza y la lista refleja el cambio

### Requirement: Eliminar MainStates
El sistema SHALL permitir eliminar un registro de MainStates tras una confirmación explícita.

#### Scenario: Eliminar con confirmación
- **GIVEN** un registro abierto para edición
- **WHEN** el operador pulsa *Eliminar* y confirma
- **THEN** el registro se borra de `main_state` y la lista deja de mostrarlo
- **AND** cancelar la confirmación no cambia nada

### Requirement: Campos obligatorios de MainStates
El sistema SHALL rechazar guardar MainStates sin los campos obligatorios: `name`, `daneCode`, `countryId`, `slug`.

#### Scenario: Guardar sin un campo obligatorio
- **WHEN** el operador guarda con `name` vacío
- **THEN** el formulario muestra un error inline en el campo y nada se graba
- **AND** la API responde `400` con el mensaje del campo

### Requirement: `countryId` referencia MainCountry
El campo `countryId` de MainStates SHALL elegirse entre los registros de MainCountry (lista de `/api/main_countries`) y guardar el id del registro elegido.

#### Scenario: Elegir un registro relacionado
- **WHEN** el operador abre el campo `countryId`
- **THEN** ve los registros de MainCountry y, al elegir uno, su id se guarda en `countryId`

