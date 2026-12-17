# Reporte público de emergencias

## Why

En el legado, las emergencias se crean desde la web por un formulario público por empresa, sin login (lacuna
L-G4-01 del informe de conferencia g4; evidencia `main/urls.py`, `emergencies/views.py`
`EmergencyPublicCreateView`, `emergencies/forms.py` `PublicEmergencyForm`). El menú web lo abre con el ítem
*Registrar* (solo si la empresa tiene `allow_create_emergencies_by_web`). El paquete no tiene esa pantalla y,
por la decisión D-14, la 033 no tiene botón *Nuevo*: la creación web de emergencias depende de esta change.

## What Changes

- Selector público `/public/<slug>/`: tipos de emergencia permitidos de la empresa (`company.emergencies_allowed`).
- Formulario público `/public/<slug>/<tipo>` (también alcanzable por `/emergencies/create/<slug>/`, misma vista
  en el legado) que crea la emergencia con: fecha y hora, latitud, longitud, fuente, tipo, Bloque, Corredor Vial
  (filtrado por la zona), tipo de especie → especie (graba el texto en `extra_category`), descripción y varias
  imágenes.
- Reglas de la empresa: si no está `active` o no tiene `allow_create_emergencies_by_web`, todas las rutas
  públicas responden `404`.
- Usuario creador: el usuario `PUBLIC_DEFAULT_USERNAME` ("desconocido").
- Validaciones del legado RK-3ebeb972384f (Corredor Vial obligatorio) y RK-e94bd5dbd6d7 (Zona/Bloque obligatorio).
- Respuesta JSON cuando el envío es XHR; si no, redirección a la confirmación pública `/emergencies/public/<pk>`
  (también `/detail/<id>/`).

## Capabilities

### New Capabilities

- `emergencies-public-report`: selector público de tipo, formulario público de creación de emergencias con imágenes y confirmación pública.

### Modified Capabilities

_none_

## Impact

- Depende de: 033-emergencies-emergencies (tabla y servicio de creación/notificación de la emergencia), 032-emergencies-images (servicio de subida, redimensionado y miniatura), 019-companies-categories (tipos de especie y especies, endpoint de categorías por tipo y zona), 010-maps-roads (Corredor Vial y endpoint de corredores por zona), 007-maps-zonemaps (zonas `is_block`), 017-companies-companies (`slug`, `active`, `allow_create_emergencies_by_web`, `emergencies_allowed`, `event_name`, `category_label`), 036-company-context (ítem *Registrar* del menú y empresa en sesión por la ruta pública).
- Sin tabla nueva; agrega el usuario público por defecto si no existe (seed) y la variable `PUBLIC_DEFAULT_USERNAME`.
- Fuera de alcance: la PWA "Parex Fauna" del legado (registrada en `design.md` § Open Questions, no se implementa
  sin decisión), la creación por la API móvel (045), la edición posterior (033), los campos del formulario
  completo (`EmergencyForm` de 8 pestañas) que el formulario público no tiene, y los comportamientos por
  confirmar listados en Open Questions.
