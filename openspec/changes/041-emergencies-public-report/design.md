# Design

## Context

Flujo público del legado (sin login), según el informe g4 (L-G4-01; `main/urls.py`, `emergencies/views.py`,
`emergencies/forms.py` `PublicEmergencyForm`, `main/middleware.py` `SetCompanySessionMiddleware`):

1. `/public/<slug>/` — selector con los tipos de emergencia de `company.emergencies_allowed`; cada tipo abre el
   formulario.
2. `/public/<slug>/<tipo>` — formulario `PublicEmergencyForm`. La misma vista atiende `/emergencies/create/<slug>/`.
   Si el envío es XHR responde JSON; la ruta `/public/<slug>/<id>` además fija la empresa en la sesión
   (middleware, responsabilidad de 036).
3. `/emergencies/public/<pk>` (y `/detail/<id>/`) — confirmación/detalle público, solo si la empresa permite web.

Condición común: la empresa del `slug` debe estar `active` y tener `allow_create_emergencies_by_web`; si no,
`404`.

Campos del formulario público, en el orden del legado. Los rótulos marcados *(a confirmar)* no están citados
en el informe g4 y se confirman en la Preparar; los dinámicos usan `company.event_name` y
`company.category_label`.

| Campo | Etiqueta | Componente | Máscara | Comportamiento | Obligatorio | Columna destino |
|---|---|---|---|---|---|---|
| startTime | Fecha y hora del {event} | date-time | DD/MM/YYYY HH:mm | huso America/Bogota | sí *(a confirmar)* | `start_time` |
| latitude | Latitud *(a confirmar)* | input | — | texto, máx. 50 | sí *(a confirmar)* | `latitude` |
| longitude | Longitud *(a confirmar)* | input | — | texto, máx. 50 | sí *(a confirmar)* | `longitude` |
| source | Fuente de Reporte | select | — | COMMUNITY=Comunidad, PROJECT_PARTNER=Personal Vinculado al Proyecto, COMPANY_PARTNER=Personal de la Compañía (+ " <company.alias>" si hay alias) | *(a confirmar)* | `source` |
| emergencyType | Tipo de {event} | select | — | opciones de `company.emergencies_allowed`; preseleccionado con el `<tipo>` de la URL | sí | `emergency_type_id` |
| companyZone | Bloque | select | — | zonas `is_block` de la empresa | sí (RK-e94bd5dbd6d7) | `company_zone_id` |
| road | Corredor Vial | select | — | encadenado: corredores de la zona elegida | sí (RK-3ebeb972384f) | `road_id` |
| categoryType | Tipo de especie *(a confirmar)* | select | — | no se persiste; tipos de especie de la empresa | no *(a confirmar)* | — |
| extraCategory | {category_label} o Especie | select | — | encadenado: especies del tipo (y de la zona); graba el texto compuesto | no *(a confirmar)* | `extra_category` (texto, 256) |
| description | Descripción del {event} | textarea | — | — | sí | `description` |
| images | Imágenes *(a confirmar)* | file múltiple | — | varias imágenes; cada archivo crea una `Image` (032) | no | `emergencies_image` |

Valores fijados por el servidor (no visibles): `company` = empresa del `slug`; `user_created` = usuario con
username `PUBLIC_DEFAULT_USERNAME` ("desconocido"); `status` = `ON` y `emergency_level` = `low` (defaults del
modelo, 033).

## Goals / Non-Goals

**Goals:**
- Que un ciudadano o colaborador sin cuenta registre una emergencia de una empresa que lo permite, con imágenes.
- Reproducir las reglas del legado (404 por empresa, usuario público, obligatorios RK-3ebeb972384f y
  RK-e94bd5dbd6d7, `extra_category` como texto).

**Non-Goals:**
- PWA / instalación como app (ver Open Questions).
- Campos del formulario completo de 8 pestañas.
- Validación de punto dentro de la zona de la empresa (RK-4849c09b7399 está en `serializers.py` de la API, no en
  el formulario público; ver Open Questions).

## Decisions

- **D-14** — la creación web de emergencias es solo por este formulario público; la 033 no tiene *Nuevo*.
- **D-09** — las imágenes se graban con el servicio de la 032 (redimensionado > 2 MB, miniatura 300x300) colgando
  de la emergencia recién creada, en la misma transacción lógica.
- **D-07** — las zonas se leen como GeoJSON; esta change no hace cálculo geométrico.
- **D-16** — no se graba `location_name` derivado de Nominatim al guardar.
- **D-08** — la fecha y hora se interpretan en `America/Bogota` y se muestran en `DD/MM/YYYY`.
- **`extra_category` es texto** — el select de especie guarda el texto compuesto `"<CategoryType.name>: <Category.name>"`
  (formato leído por `EmergencySmallForm` con `split(':')`); si solo hay tipo, guarda el nombre del tipo. Formato de
  escritura a confirmar (Open Questions).
- **Endpoints encadenados sin login** — el formulario consume el endpoint de categorías por tipo y zona (019,
  `ajax/load-categories/?category_type_id&zone_id`) y el de corredores por zona (010, `?zone_id=`). Como la página
  es pública, esta change expone variantes públicas bajo `/public/<slug>/...` limitadas a la empresa del `slug`
  si los de 019/010 exigen sesión.
- **Usuario público** — `PUBLIC_DEFAULT_USERNAME` (default `desconocido`) en `.env.example`; un seed crea ese
  usuario inactivo para login si no existe, para que la FK `user_created` siempre resuelva.
- **Notificación** — la creación usa el servicio de la 033, que ya aplica la notificación de creación a los
  usuarios de la empresa; esta change no duplica la regla.
- **Seguridad del formulario público** — protección CSRF del formulario y límite de tamaño/tipo de archivo de la
  032; sin captcha (el legado no lo tiene).

## Risks / Trade-offs

- [Formulario sin login usado para spam] → se mantiene como el legado; la empresa lo apaga con
  `allow_create_emergencies_by_web`.
- [Usuario "desconocido" inexistente] → seed idempotente; test que lo verifica.
- [Texto de `extra_category` distinto del legado] → bloqueado hasta confirmar el formato en Preparar.

## Open Questions

La Preparar debe confirmar en el legado por el MCP de RNC (`getSourceFile`):

- `asi-backend-develop/emergencies/forms.py` (`PublicEmergencyForm`): rótulos exactos de latitud, longitud, tipo de
  especie e imágenes; obligatoriedad de `start_time`, `latitude`, `longitude`, `source`, `category_type` y
  `extra_category`; si las zonas son `company.zones` filtradas por `is_block` o todas las zonas `is_block` de la
  empresa; qué tipos de especie se ofrecen (de la empresa, de la zona).
- Template `emergency_form.html` y su JS: formato exacto del texto grabado en `extra_category`, cómo se encadenan
  los selects y si usa `company.public_title_form` / `public_background`.
- `emergencies/views.py` `EmergencyPublicCreateView`: forma del JSON de respuesta XHR (claves, errores),
  redirección tras éxito, qué pasa si el usuario `PUBLIC_DEFAULT_USERNAME` no existe, y si valida el punto contra
  la zona (RK-4849c09b7399) o `ONLY_EMERGENCIES_WITHIN_ZONE`.
- Plantilla de la confirmación `/emergencies/public/<pk>`: contenido mostrado y uso de `display_public_detail` y
  `report_sent_text` de la empresa.
- Si `maps/views.py load_roads` y `companies/views.py load_categories` exigen `@login_required` en el legado.
- **PWA**: el legado declara una PWA "Parex Fauna" con alcance `/public/parex-fauna/` (settings PWA). No se
  implementa sin decisión del autor: A) no reproducir; B) manifest + service worker genéricos para
  `/public/<slug>/`; C) PWA solo para la empresa `parex-fauna` como en el legado.
