# Spec Delta

## Purpose

Registro de PecsMenus: la aplicación SHALL mantener los registros de `pecs_menu` como lo hacía el sistema legado — listar, crear, editar y eliminar — aplicando las reglas de negocio extraídas del legado.

## ADDED Requirements

### Requirement: Listar PecsMenus
El sistema SHALL mostrar en `/pecs_menus` una lista paginada de PecsMenus con búsqueda y las columnas: `name`, `companyId`.

#### Scenario: Abrir la lista
- **WHEN** el operador abre `/pecs_menus`
- **THEN** ve la tabla con las columnas `name`, `companyId`, paginada
- **AND** puede filtrar con la búsqueda

### Requirement: Crear PecsMenus
El sistema SHALL permitir crear un registro de PecsMenus en `/pecs_menus/new` con los campos, en este orden: `name`, `companyId`.

#### Scenario: Guardar un registro válido
- **WHEN** el operador rellena el formulario y guarda
- **THEN** el registro se graba en `pecs_menu` y la lista lo muestra

### Requirement: Editar PecsMenus
El sistema SHALL permitir editar un registro existente de PecsMenus en `/pecs_menus/[id]/edit`, con el formulario prellenado.

#### Scenario: Modificar un registro
- **WHEN** el operador abre un registro de la lista, cambia un campo y guarda
- **THEN** el registro se actualiza y la lista refleja el cambio

### Requirement: Eliminar PecsMenus
El sistema SHALL permitir eliminar un registro de PecsMenus tras una confirmación explícita.

#### Scenario: Eliminar con confirmación
- **GIVEN** un registro abierto para edición
- **WHEN** el operador pulsa *Eliminar* y confirma
- **THEN** el registro se borra de `pecs_menu` y la lista deja de mostrarlo
- **AND** cancelar la confirmación no cambia nada

### Requirement: Campos obligatorios de PecsMenus
El sistema SHALL rechazar guardar PecsMenus sin los campos obligatorios: `name`, `companyId`.

#### Scenario: Guardar sin un campo obligatorio
- **WHEN** el operador guarda con `name` vacío
- **THEN** el formulario muestra un error inline en el campo y nada se graba
- **AND** la API responde `400` con el mensaje del campo

### Requirement: `companyId` referencia CompaniesCompany
El campo `companyId` de PecsMenus SHALL elegirse entre los registros de CompaniesCompany (lista de `/api/companies_companies`) y guardar el id del registro elegido.

#### Scenario: Elegir un registro relacionado
- **WHEN** el operador abre el campo `companyId`
- **THEN** ve los registros de CompaniesCompany y, al elegir uno, su id se guarda en `companyId`

