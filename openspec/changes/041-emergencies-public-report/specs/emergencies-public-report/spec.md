# Spec Delta

## Purpose

Reporte público de emergencias: la aplicación SHALL permitir, sin login, elegir un tipo de emergencia de una empresa y registrar una emergencia con imágenes por un formulario público, como el legado (`emergencies/views.py` `EmergencyPublicCreateView`, `emergencies/forms.py` `PublicEmergencyForm`).

## ADDED Requirements

### Requirement: Empresa habilitada para reporte web
El sistema SHALL responder `404` en `/public/<slug>/`, `/public/<slug>/<tipo>`, `/emergencies/create/<slug>/` y `/emergencies/public/<pk>` cuando la empresa no exista, no esté `active` o no tenga `allow_create_emergencies_by_web`.

#### Scenario: Empresa sin reporte web
- **GIVEN** una empresa activa con `allow_create_emergencies_by_web` en falso
- **WHEN** un visitante abre `/public/<slug>/`
- **THEN** la respuesta es `404`

#### Scenario: Empresa inactiva
- **GIVEN** una empresa con `allow_create_emergencies_by_web` verdadero pero `active` en falso
- **WHEN** un visitante envía el formulario `/public/<slug>/<tipo>`
- **THEN** la respuesta es `404` y no se crea ninguna emergencia

### Requirement: Selector público de tipo de emergencia
El sistema SHALL mostrar en `/public/<slug>/`, sin login, los tipos de emergencia de `company.emergencies_allowed` de la empresa, y cada tipo SHALL abrir el formulario `/public/<slug>/<tipo>`.

#### Scenario: Elegir un tipo
- **GIVEN** una empresa habilitada con dos tipos permitidos
- **WHEN** un visitante sin sesión abre `/public/<slug>/`
- **THEN** ve solo esos dos tipos
- **AND** al pulsar uno llega a `/public/<slug>/<tipo>` con ese tipo preseleccionado

### Requirement: Crear emergencia por el formulario público
El sistema SHALL crear la emergencia enviada por `/public/<slug>/<tipo>` con la empresa del `slug`, el usuario creador cuyo username es `PUBLIC_DEFAULT_USERNAME` ("desconocido"), `status` `ON` y los campos fecha y hora, latitud, longitud, fuente, tipo, Bloque, Corredor Vial, especie y descripción, y SHALL responder JSON cuando el envío sea XHR.

#### Scenario: Envío válido
- **WHEN** un visitante completa el formulario y lo envía
- **THEN** se crea una emergencia de esa empresa con `user_created` = usuario "desconocido" y `status` `ON`
- **AND** el visitante llega a la confirmación `/emergencies/public/<pk>`

#### Scenario: Envío XHR
- **WHEN** el formulario se envía por XHR
- **THEN** la respuesta es JSON con el resultado en lugar de una redirección

### Requirement: Bloque obligatorio en el formulario público
El sistema SHALL rechazar el envío sin Bloque (zona del incidente) cuando la emergencia tiene empresa, con el mensaje de error en el campo (RK-e94bd5dbd6d7).

#### Scenario: Sin Bloque
- **WHEN** el visitante envía el formulario sin elegir Bloque
- **THEN** el formulario muestra el error en Bloque y no se crea la emergencia

### Requirement: Corredor Vial obligatorio y filtrado por zona
El sistema SHALL ofrecer en Corredor Vial solo los corredores de la zona elegida en Bloque y SHALL rechazar el envío sin Corredor Vial cuando la emergencia tiene empresa (RK-3ebeb972384f).

#### Scenario: Corredores de la zona
- **GIVEN** la zona A tiene el corredor C1 y la zona B el corredor C2
- **WHEN** el visitante elige la zona A
- **THEN** el select Corredor Vial ofrece C1 y no C2

#### Scenario: Sin Corredor Vial
- **WHEN** el visitante envía el formulario sin Corredor Vial
- **THEN** el formulario muestra el error en Corredor Vial y no se crea la emergencia

### Requirement: Especie como texto en extra_category
El sistema SHALL ofrecer dos selects encadenados, tipo de especie y especie (filtrada por el tipo elegido), con el rótulo `company.category_label` cuando exista, y SHALL grabar en `extra_category` el texto compuesto del tipo y la especie, sin guardar el tipo de especie como columna.

#### Scenario: Elegir tipo y especie
- **GIVEN** el tipo de especie "Aves" con la especie "Garza"
- **WHEN** el visitante elige "Aves" y luego "Garza" y envía
- **THEN** la emergencia guarda en `extra_category` el texto compuesto de "Aves" y "Garza"

### Requirement: Varias imágenes en el reporte público
El sistema SHALL aceptar varias imágenes en el formulario público y SHALL crear una imagen ligada a la emergencia por cada archivo enviado, con el usuario público como autor.

#### Scenario: Dos imágenes
- **WHEN** el visitante envía el formulario con dos imágenes
- **THEN** la emergencia creada tiene dos imágenes, cada una con su miniatura

### Requirement: Confirmación pública
El sistema SHALL mostrar en `/emergencies/public/<pk>` (y `/detail/<id>/`) la confirmación de la emergencia creada, solo si la empresa de la emergencia está habilitada para reporte web.

#### Scenario: Abrir la confirmación
- **GIVEN** una emergencia creada por el formulario público de una empresa habilitada
- **WHEN** el visitante abre `/emergencies/public/<pk>`
- **THEN** ve la confirmación sin necesidad de login
