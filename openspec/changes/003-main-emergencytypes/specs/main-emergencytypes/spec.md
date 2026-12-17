# Spec Delta

## Purpose

Catastro de tipos de emergencia: la aplicación SHALL mantener `main_emergencytypes` como el Django admin
del legado (solo personal) y SHALL publicarlo sin login en `/api/main/emergencies/` como la API del
legado.

## ADDED Requirements

### Requirement: Modelo de tipo de emergencia
El sistema SHALL guardar cada tipo en `main_emergencytypes` con `name` (obligatorio, máx. 200), `icon` y `market` (ruta de imagen obligatoria), `marker_color` (uno de `blue`, `green`, `orange`, `purple`, `red`, `sky`, `yellow`; por defecto `red`) y `area_1`, `area_2`, `area_3` (enteros, por defecto 0).

#### Scenario: Valores por defecto
- **WHEN** se crea un tipo enviando solo `name`, `icon`, `market` y las tres áreas
- **THEN** el registro queda con `marker_color` = `red`

#### Scenario: Color fuera de la lista
- **WHEN** llega un alta con `markerColor` = `black`
- **THEN** la API responde `400` con `{"markerColor": ["Escoja una opción válida. black no es una de las opciones disponibles."]}` y nada se graba

### Requirement: Lista de tipos de emergencia
El sistema SHALL mostrar en `/main_emergencytypes`, con el título "Tipos de Emergencia", una lista paginada (100 por página) ordenada del más nuevo al más antiguo, sin búsqueda ni filtros, con las columnas "ID", "Nombre", "Area de Incidencia 1", "Area de Incidencia 2", "Area de Incidencia 3", "Icono" y "Marcador" (miniaturas de 48 px); si el tipo no tiene imagen de marcador, "Marcador" SHALL mostrar la imagen por defecto de su color.

#### Scenario: Abrir la lista
- **GIVEN** los tipos "Fauna atropellada" (id 1) y "Derrame de crudo" (id 2)
- **WHEN** un usuario de personal abre `/main_emergencytypes`
- **THEN** ve "Derrame de crudo" en la primera fila y "Fauna atropellada" en la segunda, con las siete columnas y las miniaturas de icono y marcador

#### Scenario: Lista vacía
- **WHEN** no hay ningún tipo y el usuario abre la lista
- **THEN** ve el estado vacío con la acción "Nuevo"

### Requirement: Edición en la lista
El sistema SHALL permitir editar `name`, `area_1`, `area_2` y `area_3` directamente en la lista y guardar todas las filas cambiadas con un único botón "Guardar", enviando por cada fila solo los campos cambiados.

#### Scenario: Guardar cambios en la lista
- **GIVEN** la lista con "Fauna atropellada" (área 1 = 0) y "Derrame de crudo" (área 1 = 0)
- **WHEN** el usuario cambia el área 1 de "Fauna atropellada" a 50 y pulsa "Guardar"
- **THEN** se envía un único `PATCH` con `{"area1": 50}` para ese tipo, aparece "Cambios guardados." y la lista muestra 50
- **AND** "Derrame de crudo" no recibe ninguna petición

#### Scenario: Error en una celda
- **WHEN** el usuario borra el nombre de una fila y pulsa "Guardar"
- **THEN** aparece "Este campo es obligatorio." debajo de esa celda y el nombre guardado no cambia

### Requirement: Alta de tipo de emergencia
El sistema SHALL permitir crear un tipo en `/main_emergencytypes/new` con los campos, en este orden: "Nombre", "Icono", "Marcador", "Color del marcador", "Area de Incidencia 1", "Area de Incidencia 2", "Area de Incidencia 3"; las áreas SHALL venir prellenadas con 0 y el color con "Rojo"; las imágenes SHALL guardarse en `emergencies/<id>/` con el id del registro creado.

#### Scenario: Guardar un tipo válido
- **WHEN** el usuario rellena "Derrame de crudo", sube `derrame.png` como icono y `pin.png` como marcador y guarda
- **THEN** el tipo se graba con `icon` = `emergencies/<id>/derrame.png` y `market` = `emergencies/<id>/pin.png`, ambos archivos existen en `MEDIA_ROOT`, aparece "Tipo de Emergencia creado." y la lista lo muestra

#### Scenario: Guardar sin un campo obligatorio
- **WHEN** el usuario guarda con "Nombre" vacío y sin icono
- **THEN** el formulario muestra "Este campo es obligatorio." junto a cada campo y nada se graba
- **AND** la API responde `400` con `{"name": ["Este campo es obligatorio."], "icon": ["Este campo es obligatorio."]}`

### Requirement: Archivos de icono y marcador
El sistema SHALL aceptar en "Icono" y "Marcador" solo imágenes PNG, JPEG, GIF o WEBP, reconocidas por el contenido del archivo, de hasta 5 MB, con el nombre saneado y sin sobrescribir un archivo existente, y SHALL servirlas sin login en `/media/<ruta>` con su tipo de contenido y `X-Content-Type-Options: nosniff`; una ruta fuera de `MEDIA_ROOT` o inexistente SHALL responder `404`.

#### Scenario: Archivo que no es imagen
- **WHEN** se sube como icono un archivo `icono.png` cuyo contenido es HTML
- **THEN** la API responde `400` con `{"icon": ["Suba una imagen PNG, JPEG, GIF o WEBP."]}` y nada se graba

#### Scenario: Archivo demasiado grande
- **WHEN** se sube como marcador un PNG de 6 MB
- **THEN** la API responde `400` con `{"market": ["El archivo supera el máximo de 5 MB."]}`

#### Scenario: Servir un archivo subido
- **GIVEN** el archivo `emergencies/7/derrame.png` en `MEDIA_ROOT`
- **WHEN** llega `GET /media/emergencies/7/derrame.png` sin sesión
- **THEN** la respuesta es `200` con `Content-Type: image/png` y `X-Content-Type-Options: nosniff`

#### Scenario: Ruta fuera de la carpeta
- **WHEN** llega `GET /media/..%2F..%2F.env`
- **THEN** la respuesta es `404 {"detail": "No encontrado."}`

### Requirement: Edición de tipo de emergencia
El sistema SHALL permitir editar un tipo en `/main_emergencytypes/[id]/edit` con el formulario prellenado y las imágenes actuales visibles; SHALL enviar solo los campos cambiados, permitir reemplazar una imagen pero no dejarla vacía, y conservar en disco el archivo reemplazado.

#### Scenario: Modificar un tipo
- **WHEN** el usuario abre "Derrame de crudo", cambia el color a "Naranja" y guarda
- **THEN** se envía `PATCH` con solo `{"markerColor": "orange"}`, el tipo se actualiza y `icon`, `market` y las áreas no cambian

#### Scenario: Reemplazar el icono
- **WHEN** el usuario sube `nuevo.png` como icono y guarda
- **THEN** `icon` pasa a `emergencies/<id>/nuevo.png` y el archivo anterior sigue en disco

### Requirement: Eliminación de tipo de emergencia
El sistema SHALL permitir eliminar un tipo desde su edición tras confirmar "¿Eliminar el tipo de emergencia «X»?"; cancelar SHALL no cambiar nada.

#### Scenario: Eliminar con confirmación
- **GIVEN** el tipo "Derrame de crudo" abierto para edición
- **WHEN** el usuario pulsa "Eliminar" y confirma
- **THEN** la API responde `204`, el registro se borra de `main_emergencytypes`, aparece "Tipo de Emergencia eliminado." y la lista deja de mostrarlo

#### Scenario: Cancelar la eliminación
- **WHEN** el usuario pulsa "Eliminar" y cancela
- **THEN** no se envía ninguna petición y el tipo sigue existiendo

### Requirement: API de pantalla de tipos de emergencia
El sistema SHALL exponer `/api/main_emergencytypes` con las convenciones de la API web: lista `{items,total,page,size}` con `q` sobre `name`, `ordering` y orden por defecto `-id`; `GET /:id`; `POST` en `multipart/form-data`; `PATCH /:id` en JSON o `multipart/form-data` con solo los campos enviados; `DELETE /:id`; un id inexistente SHALL responder `404 {"detail": "No encontrado."}`.

#### Scenario: Búsqueda por nombre
- **GIVEN** los tipos "Derrame de crudo" y "Fauna atropellada"
- **WHEN** llega `GET /api/main_emergencytypes?q=fauna`
- **THEN** la respuesta tiene `total` = 1 y solo "Fauna atropellada"

#### Scenario: Edición parcial por JSON
- **WHEN** llega `PATCH /api/main_emergencytypes/7` con `{"name": "Derrame"}` en `application/json`
- **THEN** solo `name` cambia y la respuesta `200` trae `iconUrl` = `/media/<icon>`

#### Scenario: Tipo inexistente
- **WHEN** llega `GET /api/main_emergencytypes/999` y no existe
- **THEN** la respuesta es `404 {"detail": "No encontrado."}`

### Requirement: Acceso de personal
Las pantallas y la API de pantalla de tipos de emergencia SHALL estar disponibles solo para usuarios `isStaff` o `isSuperuser`: sin sesión la API SHALL responder `401` y con un usuario sin personal `403`; el ítem "Tipos de Emergencia" SHALL aparecer en el grupo "Administración" solo para el personal.

#### Scenario: Usuario sin rol de personal
- **WHEN** un usuario autenticado con `isStaff=false` e `isSuperuser=false` pide `GET /api/main_emergencytypes`
- **THEN** la respuesta es `403` y no ve el ítem "Tipos de Emergencia" en la navegación

#### Scenario: Sin sesión
- **WHEN** llega `POST /api/main_emergencytypes` sin sesión ni token
- **THEN** la respuesta es `401` y nada se graba

### Requirement: API pública de tipos de emergencia
El sistema SHALL responder sin login `GET /api/main/emergencies/` con la lista completa sin paginar, en orden de `id` creciente, y `GET /api/main/emergencies/{id}/` con un tipo, cada uno exactamente con los campos del legado `id`, `name`, `icon`, `market`, `area_1`, `area_2`, `area_3`, donde `icon` y `market` son URLs absolutas sobre `APP_BASE_URL`; cualquier otro método SHALL responder `405`.

#### Scenario: Lista pública
- **GIVEN** `APP_BASE_URL=http://localhost:3000` y el tipo 7 "Derrame de crudo" con icono `emergencies/7/derrame.png`
- **WHEN** llega `GET /api/main/emergencies/` sin sesión
- **THEN** la respuesta `200` es un array cuyo elemento tiene `"icon": "http://localhost:3000/media/emergencies/7/derrame.png"`, `"area_1": 0` y no tiene `marker_color`, `marker_url` ni `default_marker_url`

#### Scenario: Detalle inexistente
- **WHEN** llega `GET /api/main/emergencies/999/`
- **THEN** la respuesta es `404 {"detail": "No encontrado."}`

#### Scenario: Escritura en la API pública
- **WHEN** llega `POST /api/main/emergencies/`
- **THEN** la respuesta es `405`

### Requirement: URLs de marcador
El sistema SHALL ofrecer `markerUrl(tipo)`, que devuelve `/media/<market>` o `null` sin imagen, y `defaultMarkerUrl(tipo)`, que devuelve el origen de `APP_BASE_URL` seguido de `/static/images/markers/<marker_color>.png`, y SHALL servir las siete imágenes por defecto en esa ruta.

#### Scenario: Marcador por defecto
- **WHEN** se evalúa `defaultMarkerUrl` para un tipo con `marker_color` = `orange` y `APP_BASE_URL=http://localhost:3000`
- **THEN** devuelve `http://localhost:3000/static/images/markers/orange.png` y `GET /static/images/markers/orange.png` responde `200` con una imagen PNG
