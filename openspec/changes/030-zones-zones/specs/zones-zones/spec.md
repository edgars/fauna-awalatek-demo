# Spec Delta

## Purpose

Registro de ZonesZones: la aplicación SHALL mantener los registros de `zones_zone` como lo hacía el sistema legado — listar, crear, editar y eliminar — aplicando las reglas de negocio extraídas del legado.

## ADDED Requirements

### Requirement: Listar ZonesZones
El sistema SHALL mostrar en `/zones_zones` una lista paginada de ZonesZones con búsqueda y las columnas: `name`.

#### Scenario: Abrir la lista
- **WHEN** el operador abre `/zones_zones`
- **THEN** ve la tabla con las columnas `name`, paginada
- **AND** puede filtrar con la búsqueda

### Requirement: Crear ZonesZones
El sistema SHALL permitir crear un registro de ZonesZones en `/zones_zones/new` con los campos, en este orden: `name`.

#### Scenario: Guardar un registro válido
- **WHEN** el operador rellena el formulario y guarda
- **THEN** el registro se graba en `zones_zone` y la lista lo muestra

### Requirement: Editar ZonesZones
El sistema SHALL permitir editar un registro existente de ZonesZones en `/zones_zones/[id]/edit`, con el formulario prellenado.

#### Scenario: Modificar un registro
- **WHEN** el operador abre un registro de la lista, cambia un campo y guarda
- **THEN** el registro se actualiza y la lista refleja el cambio

### Requirement: Eliminar ZonesZones
El sistema SHALL permitir eliminar un registro de ZonesZones tras una confirmación explícita.

#### Scenario: Eliminar con confirmación
- **GIVEN** un registro abierto para edición
- **WHEN** el operador pulsa *Eliminar* y confirma
- **THEN** el registro se borra de `zones_zone` y la lista deja de mostrarlo
- **AND** cancelar la confirmación no cambia nada

