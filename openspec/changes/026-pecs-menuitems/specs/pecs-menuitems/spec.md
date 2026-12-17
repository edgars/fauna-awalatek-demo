# Spec Delta

## Purpose

Registro de PecsMenuitems: la aplicación SHALL mantener los registros de `pecs_menuitem` como lo hacía el sistema legado — listar, crear, editar y eliminar — aplicando las reglas de negocio extraídas del legado.

## ADDED Requirements

### Requirement: Listar PecsMenuitems
El sistema SHALL mostrar en `/pecs_menuitems` una lista paginada de PecsMenuitems con búsqueda y las columnas: `title`, `video`, `pageId`, `menuId`, `parentId`.

#### Scenario: Abrir la lista
- **WHEN** el operador abre `/pecs_menuitems`
- **THEN** ve la tabla con las columnas `title`, `video`, `pageId`, `menuId`, `parentId`, paginada
- **AND** puede filtrar con la búsqueda

### Requirement: Crear PecsMenuitems
El sistema SHALL permitir crear un registro de PecsMenuitems en `/pecs_menuitems/new` con los campos, en este orden: `title`, `description`, `video`, `pageId`, `menuId`, `parentId`, `published`.

#### Scenario: Guardar un registro válido
- **WHEN** el operador rellena el formulario y guarda
- **THEN** el registro se graba en `pecs_menuitem` y la lista lo muestra

### Requirement: Editar PecsMenuitems
El sistema SHALL permitir editar un registro existente de PecsMenuitems en `/pecs_menuitems/[id]/edit`, con el formulario prellenado.

#### Scenario: Modificar un registro
- **WHEN** el operador abre un registro de la lista, cambia un campo y guarda
- **THEN** el registro se actualiza y la lista refleja el cambio

### Requirement: Eliminar PecsMenuitems
El sistema SHALL permitir eliminar un registro de PecsMenuitems tras una confirmación explícita.

#### Scenario: Eliminar con confirmación
- **GIVEN** un registro abierto para edición
- **WHEN** el operador pulsa *Eliminar* y confirma
- **THEN** el registro se borra de `pecs_menuitem` y la lista deja de mostrarlo
- **AND** cancelar la confirmación no cambia nada

### Requirement: Deletes files on post_delete (after delete of Menu item)
El sistema SHALL aplicar la regla `RK-00b805cd0929`: Deletes files on `post_delete` (after delete of Menu item) (origen: `models.py:117`)

#### Scenario: Regla aplicada
- **WHEN** se ejecuta la operación que el legado controla con esta regla
- **THEN** Deletes files on `post_delete` (after delete of Menu item)

### Requirement: Campos obligatorios de PecsMenuitems
El sistema SHALL rechazar guardar PecsMenuitems sin los campos obligatorios: `title`.

#### Scenario: Guardar sin un campo obligatorio
- **WHEN** el operador guarda con `title` vacío
- **THEN** el formulario muestra un error inline en el campo y nada se graba
- **AND** la API responde `400` con el mensaje del campo

### Requirement: `pageId` referencia PecsPage
El campo `pageId` de PecsMenuitems SHALL elegirse entre los registros de PecsPage (lista de `/api/pecs_pages`) y guardar el id del registro elegido.

#### Scenario: Elegir un registro relacionado
- **WHEN** el operador abre el campo `pageId`
- **THEN** ve los registros de PecsPage y, al elegir uno, su id se guarda en `pageId`

### Requirement: `menuId` referencia PecsMenu
El campo `menuId` de PecsMenuitems SHALL elegirse entre los registros de PecsMenu (lista de `/api/pecs_menus`) y guardar el id del registro elegido.

#### Scenario: Elegir un registro relacionado
- **WHEN** el operador abre el campo `menuId`
- **THEN** ve los registros de PecsMenu y, al elegir uno, su id se guarda en `menuId`

