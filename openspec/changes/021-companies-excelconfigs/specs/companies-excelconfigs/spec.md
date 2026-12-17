# Spec Delta

## Purpose

Registro de CompaniesExcelconfigs: la aplicación SHALL mantener los registros de `companies_excelconfig` como lo hacía el sistema legado — listar, crear, editar y eliminar — aplicando las reglas de negocio extraídas del legado.

## ADDED Requirements

### Requirement: Listar CompaniesExcelconfigs
El sistema SHALL mostrar en `/companies_excelconfigs` una lista paginada de CompaniesExcelconfigs con búsqueda y las columnas: `reportName`, `companyId`.

#### Scenario: Abrir la lista
- **WHEN** el operador abre `/companies_excelconfigs`
- **THEN** ve la tabla con las columnas `reportName`, `companyId`, paginada
- **AND** puede filtrar con la búsqueda

### Requirement: Crear CompaniesExcelconfigs
El sistema SHALL permitir crear un registro de CompaniesExcelconfigs en `/companies_excelconfigs/new` con los campos, en este orden: `reportName`, `companyId`.

#### Scenario: Guardar un registro válido
- **WHEN** el operador rellena el formulario y guarda
- **THEN** el registro se graba en `companies_excelconfig` y la lista lo muestra

### Requirement: Editar CompaniesExcelconfigs
El sistema SHALL permitir editar un registro existente de CompaniesExcelconfigs en `/companies_excelconfigs/[id]/edit`, con el formulario prellenado.

#### Scenario: Modificar un registro
- **WHEN** el operador abre un registro de la lista, cambia un campo y guarda
- **THEN** el registro se actualiza y la lista refleja el cambio

### Requirement: Eliminar CompaniesExcelconfigs
El sistema SHALL permitir eliminar un registro de CompaniesExcelconfigs tras una confirmación explícita.

#### Scenario: Eliminar con confirmación
- **GIVEN** un registro abierto para edición
- **WHEN** el operador pulsa *Eliminar* y confirma
- **THEN** el registro se borra de `companies_excelconfig` y la lista deja de mostrarlo
- **AND** cancelar la confirmación no cambia nada

### Requirement: Campos obligatorios de CompaniesExcelconfigs
El sistema SHALL rechazar guardar CompaniesExcelconfigs sin los campos obligatorios: `reportName`, `companyId`.

#### Scenario: Guardar sin un campo obligatorio
- **WHEN** el operador guarda con `reportName` vacío
- **THEN** el formulario muestra un error inline en el campo y nada se graba
- **AND** la API responde `400` con el mensaje del campo

### Requirement: `companyId` referencia CompaniesCompany
El campo `companyId` de CompaniesExcelconfigs SHALL elegirse entre los registros de CompaniesCompany (lista de `/api/companies_companies`) y guardar el id del registro elegido.

#### Scenario: Elegir un registro relacionado
- **WHEN** el operador abre el campo `companyId`
- **THEN** ve los registros de CompaniesCompany y, al elegir uno, su id se guarda en `companyId`

