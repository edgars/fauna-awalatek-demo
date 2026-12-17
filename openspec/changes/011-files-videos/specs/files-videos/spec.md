# Spec Delta

## Purpose

Registro de FilesVideos: la aplicación SHALL mantener los registros de `files_video` como lo hacía el sistema legado — listar, crear, editar y eliminar — aplicando las reglas de negocio extraídas del legado.

## ADDED Requirements

### Requirement: Listar FilesVideos
El sistema SHALL mostrar en `/files_videos` una lista paginada de FilesVideos con búsqueda y las columnas: `title`, `companyId`, `file`, `thumbnails`, `tags`.

#### Scenario: Abrir la lista
- **WHEN** el operador abre `/files_videos`
- **THEN** ve la tabla con las columnas `title`, `companyId`, `file`, `thumbnails`, `tags`, paginada
- **AND** puede filtrar con la búsqueda

### Requirement: Crear FilesVideos
El sistema SHALL permitir crear un registro de FilesVideos en `/files_videos/new` con los campos, en este orden: `title`, `companyId`, `file`, `thumbnails`, `tags`, `size`, `fileType`.

#### Scenario: Guardar un registro válido
- **WHEN** el operador rellena el formulario y guarda
- **THEN** el registro se graba en `files_video` y la lista lo muestra

### Requirement: Editar FilesVideos
El sistema SHALL permitir editar un registro existente de FilesVideos en `/files_videos/[id]/edit`, con el formulario prellenado.

#### Scenario: Modificar un registro
- **WHEN** el operador abre un registro de la lista, cambia un campo y guarda
- **THEN** el registro se actualiza y la lista refleja el cambio

### Requirement: Eliminar FilesVideos
El sistema SHALL permitir eliminar un registro de FilesVideos tras una confirmación explícita.

#### Scenario: Eliminar con confirmación
- **GIVEN** un registro abierto para edición
- **WHEN** el operador pulsa *Eliminar* y confirma
- **THEN** el registro se borra de `files_video` y la lista deja de mostrarlo
- **AND** cancelar la confirmación no cambia nada

### Requirement: Deletes files on post_delete (after delete of Video)
El sistema SHALL aplicar la regla `RK-d8888fc0481c`: Deletes files on `post_delete` (after delete of Video) (origen: `models.py:66`)

#### Scenario: Regla aplicada
- **WHEN** se ejecuta la operación que el legado controla con esta regla
- **THEN** Deletes files on `post_delete` (after delete of Video)

### Requirement: Campos obligatorios de FilesVideos
El sistema SHALL rechazar guardar FilesVideos sin los campos obligatorios: `companyId`, `file`.

#### Scenario: Guardar sin un campo obligatorio
- **WHEN** el operador guarda con `companyId` vacío
- **THEN** el formulario muestra un error inline en el campo y nada se graba
- **AND** la API responde `400` con el mensaje del campo

### Requirement: `companyId` referencia CompaniesCompany
El campo `companyId` de FilesVideos SHALL elegirse entre los registros de CompaniesCompany (lista de `/api/companies_companies`) y guardar el id del registro elegido.

#### Scenario: Elegir un registro relacionado
- **WHEN** el operador abre el campo `companyId`
- **THEN** ve los registros de CompaniesCompany y, al elegir uno, su id se guarda en `companyId`

### Requirement: Columnas obligatorias de FilesVideos fuera del formulario
Al guardar FilesVideos, el servidor SHALL rellenar las columnas obligatorias que el formulario no lleva — `created`, `updated` — desde la ruta, la sesión o una derivación; nunca se piden al cliente.

#### Scenario: Origen de `created`
- **WHEN** el operador guarda el registro
- **THEN** `created` se guarda como el id del usuario autenticado

#### Scenario: Origen de `updated`
- **WHEN** el operador guarda el registro
- **THEN** `updated` se guarda como el id del usuario autenticado

