# Spec Delta

## Purpose

API móvil de emergencias: la aplicación SHALL exponer al app móvil, con JWT y en las rutas del legado (`emergencies/api.py`, `emergencies/serializers.py`), la lista, creación y borrado de emergencias y la subida y borrado de sus imágenes.

## ADDED Requirements

### Requirement: Autenticación JWT en la API de emergencias
El sistema MUST exigir un token de acceso JWT válido en todas las rutas `/api/emergencies/...` y SHALL responder `401` sin él.

#### Scenario: Sin token
- **WHEN** el app llama `GET /api/emergencies/` sin cabecera `Authorization`
- **THEN** la respuesta es `401`

### Requirement: Listar emergencias activas de las empresas del usuario
El sistema SHALL devolver en `GET /api/emergencies/` y `GET /api/emergencies/last/` solo emergencias con `status` `ON` de las empresas a las que pertenece el usuario autenticado.

#### Scenario: Filtro por empresa y estado
- **GIVEN** el usuario pertenece a la empresa A y no a la B
- **AND** A tiene una emergencia `ON` y otra `OFF`, y B una emergencia `ON`
- **WHEN** el usuario llama `GET /api/emergencies/`
- **THEN** recibe solo la emergencia `ON` de A

### Requirement: Latitud y longitud obligatorias al crear
El sistema SHALL rechazar con `400` la creación por `POST /api/emergencies/` sin latitud o sin longitud (RK-290699b827e7).

#### Scenario: Falta la longitud
- **WHEN** el app envía una emergencia con latitud y sin longitud
- **THEN** la respuesta es `400` con el error de latitud y longitud obligatorias y no se crea nada

### Requirement: Compañía obligatoria al crear
El sistema SHALL rechazar con `400` la creación por `POST /api/emergencies/` sin compañía (RK-1076a72b3148).

#### Scenario: Sin compañía
- **WHEN** el app envía una emergencia sin compañía
- **THEN** la respuesta es `400` con el error "La compañía es obligatoria" y no se crea nada

### Requirement: Punto dentro de la zona de cobertura de la empresa
El sistema SHALL rechazar con `400` la creación cuyo punto (longitud, latitud) no esté dentro del polígono de la zona de la empresa (RK-4849c09b7399), calculado en la aplicación sobre el GeoJSON de la zona, y SHALL aceptar cualquier punto cuando la configuración `ONLY_EMERGENCIES_WITHIN_ZONE` tenga el valor `OFF`.

#### Scenario: Punto fuera de la zona
- **GIVEN** `ONLY_EMERGENCIES_WITHIN_ZONE` = `ON` y una empresa con zona
- **WHEN** el app envía una emergencia con un punto fuera de esa zona
- **THEN** la respuesta es `400` con el error de fuera de la zona de cobertura y no se crea nada

#### Scenario: Validación apagada
- **GIVEN** `ONLY_EMERGENCIES_WITHIN_ZONE` = `OFF`
- **WHEN** el app envía una emergencia con un punto fuera de la zona de la empresa
- **THEN** la emergencia se crea

### Requirement: Crear emergencia por la API
El sistema SHALL crear la emergencia válida enviada por `POST /api/emergencies/` con el usuario autenticado como `user_created` y responder `201` con la emergencia creada.

#### Scenario: Creación válida
- **WHEN** el app envía una emergencia válida dentro de la zona
- **THEN** la respuesta es `201` y la emergencia tiene como creador al usuario del token

### Requirement: Borrado solo por el creador
El sistema SHALL borrar físicamente una emergencia por `DELETE /api/emergencies/<id>/` solo cuando el usuario autenticado sea su `user_created`, y SHALL responder `401` sin borrar a cualquier otro usuario.

#### Scenario: Borra el creador
- **WHEN** el creador llama `DELETE /api/emergencies/<id>/`
- **THEN** la emergencia y sus imágenes se borran

#### Scenario: Otro usuario intenta borrar
- **WHEN** un usuario distinto del creador llama `DELETE /api/emergencies/<id>/`
- **THEN** la respuesta es `401` y la emergencia sigue existiendo

### Requirement: Subir imagen a una emergencia
El sistema SHALL aceptar en `POST /api/emergencies/images/<emergency_id>/` un multipart con `image` y `name`, SHALL ligar la imagen a esa emergencia con el usuario autenticado como autor y SHALL calcular `thumbnail`, `width`, `height` y `register_date` sin aceptarlos del cliente.

#### Scenario: Subir una imagen
- **WHEN** el app envía una imagen JPEG con `name` a `/api/emergencies/images/<emergency_id>/`
- **THEN** la respuesta trae la imagen con miniatura, ancho y alto calculados y autor = usuario del token

#### Scenario: Campos calculados enviados por el cliente
- **WHEN** el app envía también `width` = 1
- **THEN** el valor se ignora y se guarda el ancho real de la imagen

### Requirement: Borrar imagen de una emergencia
El sistema SHALL permitir borrar por `DELETE` en `/api/emergencies/images/<emergency_id>/` una imagen de esa emergencia.

#### Scenario: Borrar una imagen
- **WHEN** el app borra una imagen de la emergencia
- **THEN** la imagen deja de aparecer en la emergencia y sus archivos se eliminan
