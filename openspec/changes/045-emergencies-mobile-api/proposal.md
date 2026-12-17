# API móvil de emergencias

## Why

El legado es el backend del app móvil (Flutter; `click_action: FLUTTER_NOTIFICATION_ACTION`). Expone
`/api/emergencies/` (+ `last/`), filtrado por las empresas del usuario y estado `ON`, con creación validada en
`emergencies/serializers.py` y DELETE solo por el autor (`emergencies/api.py`, `DestroyModelOwnerMixin`), y
`/api/emergencies/images/<emergency_id>/` para subir y borrar imágenes (`api.py` `ImageViewSet`). Ninguna change
del paquete lo cubre (lacuna L-G4-06 del informe g4). Las decisiones D-10 y D-15 piden reproducirlo en esta change.

## What Changes

- `GET /api/emergencies/` y `GET /api/emergencies/last/`: emergencias de las empresas del usuario autenticado con
  `status` `ON`.
- `POST /api/emergencies/`: creación con usuario autenticado como creador y las reglas del legado
  RK-290699b827e7 (latitud y longitud obligatorias), RK-1076a72b3148 (compañía obligatoria) y RK-4849c09b7399
  (punto dentro de la zona de cobertura de la empresa, según `ONLY_EMERGENCIES_WITHIN_ZONE`).
- `DELETE /api/emergencies/<id>/`: borrado físico solo por el creador; cualquier otro recibe `401`.
- `POST /api/emergencies/images/<emergency_id>/` (multipart `image` + `name`) y `DELETE` de la imagen.
- Todas las rutas exigen JWT (035).

## Capabilities

### New Capabilities

- `emergencies-mobile-api`: endpoints REST del app móvil para listar, crear y borrar emergencias y subir/borrar sus imágenes.

### Modified Capabilities

_none_

## Impact

- Depende de: 033-emergencies-emergencies (tabla, servicio de creación y notificación), 032-emergencies-images (servicio de subida, redimensionado y miniatura), 035-auth-and-access (JWT del app móvil), 037-companies-company-maps (`companies_company.zone_id` para RK-4849c09b7399). Lee además `Configuration` de 002-main-configurations (`ONLY_EMERGENCIES_WITHIN_ZONE`) y la M2M usuario–empresas de 028-users-users, ambas anteriores en el orden.
- Sin migración propia.
- Fuera de alcance (D-10): dispositivos v1 GCM/APNS (`/api/main/devices/*`), `/register_device/`,
  `/send_push_notification/`, `/auth/register/`, documentación OpenAPI; cuentas del usuario (044); exclusión web de
  emergencias (D-15: en la web se retira con estado "Eliminada"). Comportamientos por confirmar en el legado
  quedan en `design.md` § Open Questions y fuera de los requisitos.
