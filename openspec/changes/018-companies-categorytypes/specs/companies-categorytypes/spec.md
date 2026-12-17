# Spec Delta

## Purpose

Registro de CompaniesCategorytypes: la aplicación SHALL mantener los registros de `companies_categorytype` como lo hacía el sistema legado — listar, crear, editar y eliminar — aplicando las reglas de negocio extraídas del legado.

## ADDED Requirements

### Requirement: Listar CompaniesCategorytypes
El sistema SHALL mostrar en `/companies_categorytypes` una lista paginada de CompaniesCategorytypes con búsqueda y las columnas: `name`.

#### Scenario: Abrir la lista
- **WHEN** el operador abre `/companies_categorytypes`
- **THEN** ve la tabla con las columnas `name`, paginada
- **AND** puede filtrar con la búsqueda

### Requirement: Crear CompaniesCategorytypes
El sistema SHALL permitir crear un registro de CompaniesCategorytypes en `/companies_categorytypes/new` con los campos, en este orden: `name`.

#### Scenario: Guardar un registro válido
- **WHEN** el operador rellena el formulario y guarda
- **THEN** el registro se graba en `companies_categorytype` y la lista lo muestra

### Requirement: Editar CompaniesCategorytypes
El sistema SHALL permitir editar un registro existente de CompaniesCategorytypes en `/companies_categorytypes/[id]/edit`, con el formulario prellenado.

#### Scenario: Modificar un registro
- **WHEN** el operador abre un registro de la lista, cambia un campo y guarda
- **THEN** el registro se actualiza y la lista refleja el cambio

### Requirement: Eliminar CompaniesCategorytypes
El sistema SHALL permitir eliminar un registro de CompaniesCategorytypes tras una confirmación explícita.

#### Scenario: Eliminar con confirmación
- **GIVEN** un registro abierto para edición
- **WHEN** el operador pulsa *Eliminar* y confirma
- **THEN** el registro se borra de `companies_categorytype` y la lista deja de mostrarlo
- **AND** cancelar la confirmación no cambia nada

### Requirement: Campos obligatorios de CompaniesCategorytypes
El sistema SHALL rechazar guardar CompaniesCategorytypes sin los campos obligatorios: `name`.

#### Scenario: Guardar sin un campo obligatorio
- **WHEN** el operador guarda con `name` vacío
- **THEN** el formulario muestra un error inline en el campo y nada se graba
- **AND** la API responde `400` con el mensaje del campo

