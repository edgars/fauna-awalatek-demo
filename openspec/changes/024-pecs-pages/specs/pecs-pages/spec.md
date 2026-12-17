# Spec Delta

## Purpose

Registro de PecsPages: la aplicación SHALL mantener los registros de `pecs_page` como lo hacía el sistema legado — listar, crear, editar y eliminar — aplicando las reglas de negocio extraídas del legado.

## ADDED Requirements

### Requirement: Listar PecsPages
El sistema SHALL mostrar en `/pecs_pages` una lista paginada de PecsPages con búsqueda y las columnas: `title`, `subtitle`, `companyId`, `content`, `moreInformation`.

#### Scenario: Abrir la lista
- **WHEN** el operador abre `/pecs_pages`
- **THEN** ve la tabla con las columnas `title`, `subtitle`, `companyId`, `content`, `moreInformation`, paginada
- **AND** puede filtrar con la búsqueda

### Requirement: Crear PecsPages
El sistema SHALL permitir crear un registro de PecsPages en `/pecs_pages/new` con los campos, en este orden: `title`, `subtitle`, `descriptionName`, `description`, `companyId`, `content`, `moreInformation`, `links`, `contacts`, `video`, `shakeForms`, `keywords`, `template`, `published`.

#### Scenario: Guardar un registro válido
- **WHEN** el operador rellena el formulario y guarda
- **THEN** el registro se graba en `pecs_page` y la lista lo muestra

### Requirement: Editar PecsPages
El sistema SHALL permitir editar un registro existente de PecsPages en `/pecs_pages/[id]/edit`, con el formulario prellenado.

#### Scenario: Modificar un registro
- **WHEN** el operador abre un registro de la lista, cambia un campo y guarda
- **THEN** el registro se actualiza y la lista refleja el cambio

### Requirement: Eliminar PecsPages
El sistema SHALL permitir eliminar un registro de PecsPages tras una confirmación explícita.

#### Scenario: Eliminar con confirmación
- **GIVEN** un registro abierto para edición
- **WHEN** el operador pulsa *Eliminar* y confirma
- **THEN** el registro se borra de `pecs_page` y la lista deja de mostrarlo
- **AND** cancelar la confirmación no cambia nada

### Requirement: Campos obligatorios de PecsPages
El sistema SHALL rechazar guardar PecsPages sin los campos obligatorios: `title`, `companyId`, `template`.

#### Scenario: Guardar sin un campo obligatorio
- **WHEN** el operador guarda con `title` vacío
- **THEN** el formulario muestra un error inline en el campo y nada se graba
- **AND** la API responde `400` con el mensaje del campo

### Requirement: `companyId` referencia CompaniesCompany
El campo `companyId` de PecsPages SHALL elegirse entre los registros de CompaniesCompany (lista de `/api/companies_companies`) y guardar el id del registro elegido.

#### Scenario: Elegir un registro relacionado
- **WHEN** el operador abre el campo `companyId`
- **THEN** ve los registros de CompaniesCompany y, al elegir uno, su id se guarda en `companyId`

### Requirement: Columnas obligatorias de PecsPages fuera del formulario
Al guardar PecsPages, el servidor SHALL rellenar las columnas obligatorias que el formulario no lleva — `created` — desde la ruta, la sesión o una derivación; nunca se piden al cliente.

#### Scenario: Origen de `created`
- **WHEN** el operador guarda el registro
- **THEN** `created` se guarda como el id del usuario autenticado

