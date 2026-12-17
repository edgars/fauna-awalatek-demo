# Spec Delta

## Purpose

Registro de UsersNotes: la aplicación SHALL mantener los registros de `users_note` como lo hacía el sistema legado — listar, crear, editar y eliminar — aplicando las reglas de negocio extraídas del legado.

## ADDED Requirements

### Requirement: Listar UsersNotes
El sistema SHALL mostrar en `/users_notes` una lista paginada de UsersNotes con búsqueda y las columnas: `title`, `body`, `userCreatedId`.

#### Scenario: Abrir la lista
- **WHEN** el operador abre `/users_notes`
- **THEN** ve la tabla con las columnas `title`, `body`, `userCreatedId`, paginada
- **AND** puede filtrar con la búsqueda

### Requirement: Crear UsersNotes
El sistema SHALL permitir crear un registro de UsersNotes en `/users_notes/new` con los campos, en este orden: `title`, `body`, `userCreatedId`.

#### Scenario: Guardar un registro válido
- **WHEN** el operador rellena el formulario y guarda
- **THEN** el registro se graba en `users_note` y la lista lo muestra

### Requirement: Editar UsersNotes
El sistema SHALL permitir editar un registro existente de UsersNotes en `/users_notes/[id]/edit`, con el formulario prellenado.

#### Scenario: Modificar un registro
- **WHEN** el operador abre un registro de la lista, cambia un campo y guarda
- **THEN** el registro se actualiza y la lista refleja el cambio

### Requirement: Eliminar UsersNotes
El sistema SHALL permitir eliminar un registro de UsersNotes tras una confirmación explícita.

#### Scenario: Eliminar con confirmación
- **GIVEN** un registro abierto para edición
- **WHEN** el operador pulsa *Eliminar* y confirma
- **THEN** el registro se borra de `users_note` y la lista deja de mostrarlo
- **AND** cancelar la confirmación no cambia nada

### Requirement: Campos obligatorios de UsersNotes
El sistema SHALL rechazar guardar UsersNotes sin los campos obligatorios: `title`, `body`, `userCreatedId`.

#### Scenario: Guardar sin un campo obligatorio
- **WHEN** el operador guarda con `title` vacío
- **THEN** el formulario muestra un error inline en el campo y nada se graba
- **AND** la API responde `400` con el mensaje del campo

### Requirement: `userCreatedId` referencia UsersUser
El campo `userCreatedId` de UsersNotes SHALL elegirse entre los registros de UsersUser (lista de `/api/users_users`) y guardar el id del registro elegido.

#### Scenario: Elegir un registro relacionado
- **WHEN** el operador abre el campo `userCreatedId`
- **THEN** ve los registros de UsersUser y, al elegir uno, su id se guarda en `userCreatedId`

