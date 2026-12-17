# Spec Delta

## Purpose

Registro de MainCountries: la aplicación SHALL mantener los registros de `main_country` como lo hacía el sistema legado — listar, crear, editar y eliminar — aplicando las reglas de negocio extraídas del legado.

## ADDED Requirements

### Requirement: Listar MainCountries
El sistema SHALL mostrar en `/main_countries` una lista paginada de MainCountries con búsqueda y las columnas: `name`, `isoCode`, `slug`.

#### Scenario: Abrir la lista
- **WHEN** el operador abre `/main_countries`
- **THEN** ve la tabla con las columnas `name`, `isoCode`, `slug`, paginada
- **AND** puede filtrar con la búsqueda

### Requirement: Crear MainCountries
El sistema SHALL permitir crear un registro de MainCountries en `/main_countries/new` con los campos, en este orden: `name`, `isoCode`, `slug`.

#### Scenario: Guardar un registro válido
- **WHEN** el operador rellena el formulario y guarda
- **THEN** el registro se graba en `main_country` y la lista lo muestra

### Requirement: Editar MainCountries
El sistema SHALL permitir editar un registro existente de MainCountries en `/main_countries/[id]/edit`, con el formulario prellenado.

#### Scenario: Modificar un registro
- **WHEN** el operador abre un registro de la lista, cambia un campo y guarda
- **THEN** el registro se actualiza y la lista refleja el cambio

### Requirement: Eliminar MainCountries
El sistema SHALL permitir eliminar un registro de MainCountries tras una confirmación explícita.

#### Scenario: Eliminar con confirmación
- **GIVEN** un registro abierto para edición
- **WHEN** el operador pulsa *Eliminar* y confirma
- **THEN** el registro se borra de `main_country` y la lista deja de mostrarlo
- **AND** cancelar la confirmación no cambia nada

### Requirement: ISO Code must be unique
El sistema SHALL aplicar la regla `RK-ca4b6f59deb9`: ISO Code must be unique (origen: `models.py:102`)

#### Scenario: Regla aplicada
- **GIVEN** los campos `iso_code`
- **WHEN** se ejecuta la operación que el legado controla con esta regla
- **THEN** el formulario muestra "ISO Code must be unique" en el campo, la API responde `400` y nada se guarda

### Requirement: Campos obligatorios de MainCountries
El sistema SHALL rechazar guardar MainCountries sin los campos obligatorios: `name`, `isoCode`, `slug`.

#### Scenario: Guardar sin un campo obligatorio
- **WHEN** el operador guarda con `name` vacío
- **THEN** el formulario muestra un error inline en el campo y nada se graba
- **AND** la API responde `400` con el mensaje del campo

