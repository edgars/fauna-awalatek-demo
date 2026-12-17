# Spec Delta

## Purpose

Registro de MainConfigurations: la aplicación SHALL mantener los registros de `main_configuration` como lo hacía el sistema legado — listar, crear, editar y eliminar — aplicando las reglas de negocio extraídas del legado.

## ADDED Requirements

### Requirement: Listar MainConfigurations
El sistema SHALL mostrar en `/main_configurations` una lista paginada de MainConfigurations con búsqueda y las columnas: `key`, `value`.

#### Scenario: Abrir la lista
- **WHEN** el operador abre `/main_configurations`
- **THEN** ve la tabla con las columnas `key`, `value`, paginada
- **AND** puede filtrar con la búsqueda

### Requirement: Crear MainConfigurations
El sistema SHALL permitir crear un registro de MainConfigurations en `/main_configurations/new` con los campos, en este orden: `key`, `value`.

#### Scenario: Guardar un registro válido
- **WHEN** el operador rellena el formulario y guarda
- **THEN** el registro se graba en `main_configuration` y la lista lo muestra

### Requirement: Editar MainConfigurations
El sistema SHALL permitir editar un registro existente de MainConfigurations en `/main_configurations/[id]/edit`, con el formulario prellenado.

#### Scenario: Modificar un registro
- **WHEN** el operador abre un registro de la lista, cambia un campo y guarda
- **THEN** el registro se actualiza y la lista refleja el cambio

### Requirement: Eliminar MainConfigurations
El sistema SHALL permitir eliminar un registro de MainConfigurations tras una confirmación explícita.

#### Scenario: Eliminar con confirmación
- **GIVEN** un registro abierto para edición
- **WHEN** el operador pulsa *Eliminar* y confirma
- **THEN** el registro se borra de `main_configuration` y la lista deja de mostrarlo
- **AND** cancelar la confirmación no cambia nada

### Requirement: Campos obligatorios de MainConfigurations
El sistema SHALL rechazar guardar MainConfigurations sin los campos obligatorios: `key`, `value`.

#### Scenario: Guardar sin un campo obligatorio
- **WHEN** el operador guarda con `key` vacío
- **THEN** el formulario muestra un error inline en el campo y nada se graba
- **AND** la API responde `400` con el mensaje del campo

