# Spec Delta

## Purpose

Registro de ZonesContacts: la aplicación SHALL mantener los registros de `zones_contact` como lo hacía el sistema legado — listar, crear, editar y eliminar — aplicando las reglas de negocio extraídas del legado.

## ADDED Requirements

### Requirement: Listar ZonesContacts
El sistema SHALL mostrar en `/zones_contacts` una lista paginada de ZonesContacts con búsqueda y las columnas: `firstName`, `lastName`, `email`, `companyId`, `phone`.

#### Scenario: Abrir la lista
- **WHEN** el operador abre `/zones_contacts`
- **THEN** ve la tabla con las columnas `firstName`, `lastName`, `email`, `companyId`, `phone`, paginada
- **AND** puede filtrar con la búsqueda

### Requirement: Crear ZonesContacts
El sistema SHALL permitir crear un registro de ZonesContacts en `/zones_contacts/new` con los campos, en este orden: `firstName`, `lastName`, `description`, `email`, `companyId`, `phone`, `address`, `userCreatedId`, `isActive`.

#### Scenario: Guardar un registro válido
- **WHEN** el operador rellena el formulario y guarda
- **THEN** el registro se graba en `zones_contact` y la lista lo muestra

### Requirement: Editar ZonesContacts
El sistema SHALL permitir editar un registro existente de ZonesContacts en `/zones_contacts/[id]/edit`, con el formulario prellenado.

#### Scenario: Modificar un registro
- **WHEN** el operador abre un registro de la lista, cambia un campo y guarda
- **THEN** el registro se actualiza y la lista refleja el cambio

### Requirement: Eliminar ZonesContacts
El sistema SHALL permitir eliminar un registro de ZonesContacts tras una confirmación explícita.

#### Scenario: Eliminar con confirmación
- **GIVEN** un registro abierto para edición
- **WHEN** el operador pulsa *Eliminar* y confirma
- **THEN** el registro se borra de `zones_contact` y la lista deja de mostrarlo
- **AND** cancelar la confirmación no cambia nada

### Requirement: Campos obligatorios de ZonesContacts
El sistema SHALL rechazar guardar ZonesContacts sin los campos obligatorios: `companyId`, `userCreatedId`.

#### Scenario: Guardar sin un campo obligatorio
- **WHEN** el operador guarda con `companyId` vacío
- **THEN** el formulario muestra un error inline en el campo y nada se graba
- **AND** la API responde `400` con el mensaje del campo

### Requirement: `companyId` referencia CompaniesCompany
El campo `companyId` de ZonesContacts SHALL elegirse entre los registros de CompaniesCompany (lista de `/api/companies_companies`) y guardar el id del registro elegido.

#### Scenario: Elegir un registro relacionado
- **WHEN** el operador abre el campo `companyId`
- **THEN** ve los registros de CompaniesCompany y, al elegir uno, su id se guarda en `companyId`

### Requirement: `userCreatedId` referencia UsersUser
El campo `userCreatedId` de ZonesContacts SHALL elegirse entre los registros de UsersUser (lista de `/api/users_users`) y guardar el id del registro elegido.

#### Scenario: Elegir un registro relacionado
- **WHEN** el operador abre el campo `userCreatedId`
- **THEN** ve los registros de UsersUser y, al elegir uno, su id se guarda en `userCreatedId`

