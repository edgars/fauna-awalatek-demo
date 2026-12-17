# Tasks

Antes de empezar: merge de `build/volund` en `change/003` y comprobar si existe `lib/auth/guards.ts`
(035 juntada); eso decide la tarea 4.1 (D-003-05).

## 1. Modelo de datos y archivos

- [ ] 1.1 Modelo `EmergencyType` (`@@map("main_emergencytypes")`, columnas de `design.md` § Modelo de datos) y migración `003_main_emergencytypes`. Verificación: `npx prisma migrate dev` sin diferencias y test que crea un tipo sin color y lee `markerColor = "red"` y áreas 0 (escenario "Valores por defecto").
- [ ] 1.2 `MEDIA_ROOT` (opcional, por defecto `./data/media`) en `lib/env.ts` y `.env.example` con comentario. Verificación: test de `loadEnv` sin la variable devuelve el valor por defecto.
- [ ] 1.3 `lib/media.ts`: `saveUpload` (firma de bytes PNG/JPEG/GIF/WEBP, máx. 5 242 880 bytes, nombre saneado, sufijo `_` + 7 caracteres si existe), `mediaUrl`, `absoluteMediaUrl`, resolución segura de rutas (D-003-01, D-003-02). Verificación: tests unitarios de firma válida/ inválida, tamaño, saneado, colisión y rechazo de `..`.
- [ ] 1.4 Ruta pública `app/media/[...path]/route.ts` (`GET`, tipo por extensión, `nosniff`, `Cache-Control`, `404` fuera de `MEDIA_ROOT`). Verificación: escenarios "Servir un archivo subido" y "Ruta fuera de la carpeta".
- [ ] 1.5 `lib/emergency-types.ts`: `MARKER_COLORS` (valor → rótulo, D-003-04), esquemas zod de alta y edición con los mensajes de `design.md`, `markerUrl`, `defaultMarkerUrl`. Verificación: escenario "Marcador por defecto" y tests de los mensajes.
- [ ] 1.6 Siete PNG 48×48 en `public/static/images/markers/<color>.png` (D-003-03), generados por un script en `scripts/` sin dependencia nueva o dibujados y commitados. Verificación: test que comprueba que los 7 archivos existen y empiezan con la firma PNG.

## 2. API

- [ ] 2.1 `GET /api/main_emergencytypes` (paginada, `q` en `name`, `ordering`, por defecto `-id`) y `GET /:id`. Verificación: escenarios "Búsqueda por nombre" y "Tipo inexistente" con sqlite descartable.
- [ ] 2.2 `POST /api/main_emergencytypes` (`withApi(..., { multipart: true })`), transacción fila → archivos en `emergencies/<id>/` → rutas, borrando lo escrito si falla (A-003-04). Verificación: escenarios "Guardar un tipo válido" (API), "Guardar sin un campo obligatorio" (API), "Color fuera de la lista", "Archivo que no es imagen", "Archivo demasiado grande".
- [ ] 2.3 `PATCH /:id` (JSON o multipart, solo lo enviado, imagen vacía → `400`, archivo anterior conservado) y `DELETE /:id` (`204`/`404`). Verificación: escenarios "Edición parcial por JSON", "Reemplazar el icono" (API) y "Eliminar con confirmación" (API).
- [ ] 2.4 API pública `GET /api/main/emergencies/` y `GET /api/main/emergencies/{id}/` (con y sin barra final; campos exactos del legado; URLs absolutas; `405` en otros métodos). Verificación: escenarios "Lista pública", "Detalle inexistente" y "Escritura en la API pública".

## 3. Pantallas

- [ ] 3.1 Ítem `main_emergencytypes` en `NAV_ITEMS` (una línea en "Administración", `requiresStaff: true`). Verificación: test de `getNavigation` con y sin personal (parte del escenario "Usuario sin rol de personal").
- [ ] 3.2 Lista `/main_emergencytypes` (columnas, miniaturas con fallback al marcador por defecto, orden `-id`, sin búsqueda, paginación, estados) con edición en línea y "Guardar" (A-003-03). Verificación: e2e de "Abrir la lista", "Lista vacía", "Guardar cambios en la lista" y "Error en una celda".
- [ ] 3.3 Alta `/main_emergencytypes/new` (orden de campos, áreas en 0, color "Rojo", componente `file (imagen)`, errores junto al campo). Verificación: e2e de "Guardar un tipo válido" y "Guardar sin un campo obligatorio".
- [ ] 3.4 Edición `/main_emergencytypes/[id]/edit` (prellenado, imágenes actuales, diff, eliminar con `AlertDialog`). Verificación: e2e de "Modificar un tipo", "Reemplazar el icono", "Eliminar con confirmación" y "Cancelar la eliminación".

## 4. Acceso y verificación

- [ ] 4.1 Guarda de personal (D-06, D-003-05): con `lib/auth/guards.ts` presente, cada handler de `/api/main_emergencytypes` llama a la guarda de la 035 (comentario `// D-06`) y `/api/main/emergencies` y `/media/` entran en su lista de rutas públicas; sin él, `// TODO(035): requireStaff` en cada handler. Verificación: escenarios "Usuario sin rol de personal" y "Sin sesión" como tests reales con `describe.skipIf(!existsSync("lib/auth/guards.ts"))`, y la API pública y `/media/` respondiendo `200` sin sesión.
- [ ] 4.2 Un test por `#### Scenario:` de `specs/main-emergencytypes/spec.md` con el nombre literal; todos en verde (los de 4.1 pueden quedar saltados solo si `lib/auth/guards.ts` no existe en la rama). Verificación: `npm test` y `npm run test:e2e`; typecheck y lint verdes.
- [ ] 4.3 Prints de la lista y del formulario a 1366 px y 390 px en `orquestracao/003/`. Verificación: archivos presentes.
- [ ] 4.4 `openspec validate 003-main-emergencytypes --strict` pasa. Sin `RK-…` propias en esta change (RK-2dea2db73161 queda en 017).
