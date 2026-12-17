# Spec Delta

## Purpose

Registro de UsersUsers: la aplicación SHALL mantener los registros de `users_user` como lo hacía el sistema legado — listar, crear, editar y eliminar — aplicando las reglas de negocio extraídas del legado.

## ADDED Requirements

### Requirement: Listar UsersUsers
El sistema SHALL mostrar en `/users_users` una lista paginada de UsersUsers con búsqueda y las columnas: `username`, `firstName`, `lastName`, `email`.

#### Scenario: Abrir la lista
- **WHEN** el operador abre `/users_users`
- **THEN** ve la tabla con las columnas `username`, `firstName`, `lastName`, `email`, paginada
- **AND** puede filtrar con la búsqueda

### Requirement: Crear UsersUsers
El sistema SHALL permitir crear un registro de UsersUsers en `/users_users/new` con los campos, en este orden: `username`, `firstName`, `lastName`, `email`, `companies`, `lastLogin`, `dateJoined`, `sendNotifications`, `isActive`, `isStaff`, `isSuperuser`, `created`, `modified`.

#### Scenario: Guardar un registro válido
- **WHEN** el operador rellena el formulario y guarda
- **THEN** el registro se graba en `users_user` y la lista lo muestra

### Requirement: Editar UsersUsers
El sistema SHALL permitir editar un registro existente de UsersUsers en `/users_users/[id]/edit`, con el formulario prellenado.

#### Scenario: Modificar un registro
- **WHEN** el operador abre un registro de la lista, cambia un campo y guarda
- **THEN** el registro se actualiza y la lista refleja el cambio

### Requirement: Eliminar UsersUsers
El sistema SHALL permitir eliminar un registro de UsersUsers tras una confirmación explícita.

#### Scenario: Eliminar con confirmación
- **GIVEN** un registro abierto para edición
- **WHEN** el operador pulsa *Eliminar* y confirma
- **THEN** el registro se borra de `users_user` y la lista deja de mostrarlo
- **AND** cancelar la confirmación no cambia nada

### Requirement: username derivado al guardar
El sistema SHALL aplicar la regla `RK-d7e39dcc3424`: antes de guardar, fijar `username` en el resultado de `User.generate_username(email)` aplicado a `User.generate_username(email)` (efecto a confirmar en el fuente legado) (origen: `models.py:55`)

#### Scenario: Valor derivado al guardar
- **WHEN** el operador guarda el registro y no `id`
- **THEN** `username` se guarda como un valor derivado cuyo efecto está por confirmar (ver `design.md`)
- **AND** **CONFIRMAR** — el efecto de esta derivación no está en la UIR; leer la función legada citada en `design.md` § Open Questions (MCP `getSourceFile`) antes de implementar

### Requirement: Campos obligatorios de UsersUsers
El sistema SHALL rechazar guardar UsersUsers sin los campos obligatorios: `username`, `email`, `companies`, `dateJoined`.

#### Scenario: Guardar sin un campo obligatorio
- **WHEN** el operador guarda con `username` vacío
- **THEN** el formulario muestra un error inline en el campo y nada se graba
- **AND** la API responde `400` con el mensaje del campo

### Requirement: Columnas obligatorias de UsersUsers fuera del formulario
Al guardar UsersUsers, el servidor SHALL rellenar las columnas obligatorias que el formulario no lleva — `password` — desde la ruta, la sesión o una derivación; nunca se piden al cliente.

#### Scenario: Origen de `password`
- **WHEN** el operador guarda el registro
- **THEN** `password` se guarda como un hash fuerte definido por el flujo de contraseña; nunca campo de formulario, nunca en log

