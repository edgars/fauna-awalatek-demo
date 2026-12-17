# Spec Delta

## Purpose

Registro de EmergenciesImages: la aplicación SHALL mantener los registros de `emergencies_image` como lo hacía el sistema legado — listar, crear, editar y eliminar — aplicando las reglas de negocio extraídas del legado.

## ADDED Requirements

### Requirement: Listar EmergenciesImages
El sistema SHALL mostrar en `/emergencies_images` una lista paginada de EmergenciesImages con búsqueda y las columnas: `name`, `modelId`, `thumbnail`, `userCreatedId`, `width`.

#### Scenario: Abrir la lista
- **WHEN** el operador abre `/emergencies_images`
- **THEN** ve la tabla con las columnas `name`, `modelId`, `thumbnail`, `userCreatedId`, `width`, paginada
- **AND** puede filtrar con la búsqueda

### Requirement: Crear EmergenciesImages
El sistema SHALL permitir crear un registro de EmergenciesImages en `/emergencies_images/new` con los campos, en este orden: `name`, `modelId`, `thumbnail`, `userCreatedId`, `width`, `height`, `default`.

#### Scenario: Guardar un registro válido
- **WHEN** el operador rellena el formulario y guarda
- **THEN** el registro se graba en `emergencies_image` y la lista lo muestra

### Requirement: Editar EmergenciesImages
El sistema SHALL permitir editar un registro existente de EmergenciesImages en `/emergencies_images/[id]/edit`, con el formulario prellenado.

#### Scenario: Modificar un registro
- **WHEN** el operador abre un registro de la lista, cambia un campo y guarda
- **THEN** el registro se actualiza y la lista refleja el cambio

### Requirement: Eliminar EmergenciesImages
El sistema SHALL permitir eliminar un registro de EmergenciesImages tras una confirmación explícita.

#### Scenario: Eliminar con confirmación
- **GIVEN** un registro abierto para edición
- **WHEN** el operador pulsa *Eliminar* y confirma
- **THEN** el registro se borra de `emergencies_image` y la lista deja de mostrarlo
- **AND** cancelar la confirmación no cambia nada

### Requirement: Send update emergency images (after save of Imagen)
El sistema SHALL aplicar la regla `RK-339f49ce3eaf`: Send update emergency images (after save of Imagen) (origen: `models.py:628`)

#### Scenario: Regla aplicada
- **WHEN** se ejecuta la operación que el legado controla con esta regla
- **THEN** Send update emergency images (after save of Imagen)
- **AND** **NEEDS REVIEW** — regla ambigua en el fuente; ver `design.md` § Open Questions

### Requirement: Campos obligatorios de EmergenciesImages
El sistema SHALL rechazar guardar EmergenciesImages sin los campos obligatorios: `modelId`, `userCreatedId`, `width`, `height`.

#### Scenario: Guardar sin un campo obligatorio
- **WHEN** el operador guarda con `modelId` vacío
- **THEN** el formulario muestra un error inline en el campo y nada se graba
- **AND** la API responde `400` con el mensaje del campo

### Requirement: `modelId` referencia EmergenciesMultiimage
El campo `modelId` de EmergenciesImages SHALL elegirse entre los registros de EmergenciesMultiimage (lista de `/api/emergencies_multiimages`) y guardar el id del registro elegido.

#### Scenario: Elegir un registro relacionado
- **WHEN** el operador abre el campo `modelId`
- **THEN** ve los registros de EmergenciesMultiimage y, al elegir uno, su id se guarda en `modelId`

### Requirement: `userCreatedId` referencia UsersUser
El campo `userCreatedId` de EmergenciesImages SHALL elegirse entre los registros de UsersUser (lista de `/api/users_users`) y guardar el id del registro elegido.

#### Scenario: Elegir un registro relacionado
- **WHEN** el operador abre el campo `userCreatedId`
- **THEN** ve los registros de UsersUser y, al elegir uno, su id se guarda en `userCreatedId`

