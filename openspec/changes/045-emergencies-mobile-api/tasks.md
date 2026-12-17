# Tasks

## 1. Preparación

- [ ] 1.1 Resolver las Open Questions de `design.md` con `getSourceFile` de `emergencies/serializers.py` y `emergencies/api.py`; fijar el JSON de respuesta, los textos de error y la semántica de `last/`. Verificación: revisión de `design.md` y fixture de contrato en `tests/fixtures/emergencies-api.json`.

## 2. Lectura

- [ ] 2.1 `GET /api/emergencies/` filtrando por las empresas del usuario (M2M de 028) y `status` `ON`, con el formato del serializer del legado. Verificación: test de integración con dos empresas y dos estados.
- [ ] 2.2 `GET /api/emergencies/last/` según la semántica confirmada en 1.1, con el mismo filtro. Verificación: test de integración.
- [ ] 2.3 Guarda JWT (035) en todas las rutas `/api/emergencies/*`. Verificación: test sin token → `401`.

## 3. Creación

- [ ] 3.1 Aplicar RK-290699b827e7 (latitud y longitud obligatorias) en el validador de la API, `lib/emergencies/api-validate.ts`, con `// RK-290699b827e7`. Verificación: test sin longitud → `400`.
- [ ] 3.2 Aplicar RK-1076a72b3148 (compañía obligatoria) en el mismo validador, con `// RK-1076a72b3148`. Verificación: test sin compañía → `400`.
- [ ] 3.3 Aplicar RK-4849c09b7399 en `lib/emergencies/zone-check.ts` con `@turf/turf` `booleanPointInPolygon` sobre el GeoJSON de `company.zone` (037), leyendo `Configuration.value` de `ONLY_EMERGENCIES_WITHIN_ZONE` (D-17), con `// RK-4849c09b7399` y `// TODO(review): RK-4849c09b7399` para empresa sin zona. Verificación: tests dentro, fuera y con `OFF`.
- [ ] 3.4 `POST /api/emergencies/` que valida (3.1-3.3) y crea por el servicio de la 033 con `user_created` = usuario del token; `201`. Verificación: test de integración.

## 4. Borrado

- [ ] 4.1 `DELETE /api/emergencies/<id>/` solo por `user_created`, si no `401` (D-15), en `app/api/emergencies/[id]/route.ts` con comentario `// D-15 DestroyModelOwnerMixin`. Verificación: tests creador y no creador.

## 5. Imágenes

- [ ] 5.1 `POST /api/emergencies/images/<emergency_id>/` multipart (`image`, `name`) usando el servicio de la 032; `thumbnail`, `width`, `height`, `register_date`, `user_created` calculados en el servidor; `404` si la emergencia no es de una empresa del usuario. Verificación: test subiendo un JPEG.
- [ ] 5.2 `DELETE` de imagen en `/api/emergencies/images/<emergency_id>/` según la identificación confirmada en 1.1, borrando archivo y miniatura. Verificación: test de integración.

## 6. Verificación

- [ ] 6.1 Un test por cada `#### Scenario:` de `specs/emergencies-mobile-api/spec.md`, todos en verde.
- [ ] 6.2 `openspec validate 045-emergencies-mobile-api --strict` pasa; con el MCP de RNC conectado, `getRule` comprobado para RK-290699b827e7, RK-1076a72b3148 y RK-4849c09b7399.
