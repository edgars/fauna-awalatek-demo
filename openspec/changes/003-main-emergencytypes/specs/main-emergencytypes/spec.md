# Spec Delta

## Purpose

Registro de MainEmergencytypes: la aplicación SHALL mantener los registros de `main_emergencytypes` como lo hacía el sistema legado — listar, crear, editar y eliminar — aplicando las reglas de negocio extraídas del legado.

## ADDED Requirements

### Requirement: Listar MainEmergencytypes
El sistema SHALL mostrar en `/main_emergencytypes` una lista paginada de MainEmergencytypes con búsqueda y las columnas: `name`, `icon`, `market`, `area1`, `area2`.

#### Scenario: Abrir la lista
- **WHEN** el operador abre `/main_emergencytypes`
- **THEN** ve la tabla con las columnas `name`, `icon`, `market`, `area1`, `area2`, paginada
- **AND** puede filtrar con la búsqueda

### Requirement: Crear MainEmergencytypes
El sistema SHALL permitir crear un registro de MainEmergencytypes en `/main_emergencytypes/new` con los campos, en este orden: `name`, `icon`, `market`, `area1`, `area2`, `area3`, `markerColor`.

#### Scenario: Guardar un registro válido
- **WHEN** el operador rellena el formulario y guarda
- **THEN** el registro se graba en `main_emergencytypes` y la lista lo muestra

### Requirement: Editar MainEmergencytypes
El sistema SHALL permitir editar un registro existente de MainEmergencytypes en `/main_emergencytypes/[id]/edit`, con el formulario prellenado.

#### Scenario: Modificar un registro
- **WHEN** el operador abre un registro de la lista, cambia un campo y guarda
- **THEN** el registro se actualiza y la lista refleja el cambio

### Requirement: Eliminar MainEmergencytypes
El sistema SHALL permitir eliminar un registro de MainEmergencytypes tras una confirmación explícita.

#### Scenario: Eliminar con confirmación
- **GIVEN** un registro abierto para edición
- **WHEN** el operador pulsa *Eliminar* y confirma
- **THEN** el registro se borra de `main_emergencytypes` y la lista deja de mostrarlo
- **AND** cancelar la confirmación no cambia nada

### Requirement: Campos obligatorios de MainEmergencytypes
El sistema SHALL rechazar guardar MainEmergencytypes sin los campos obligatorios: `name`, `icon`, `market`, `area1`, `area2`, `area3`, `markerColor`.

#### Scenario: Guardar sin un campo obligatorio
- **WHEN** el operador guarda con `name` vacío
- **THEN** el formulario muestra un error inline en el campo y nada se graba
- **AND** la API responde `400` con el mensaje del campo

