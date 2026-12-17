# Tasks

## 1. Modelo de datos

- [x] 1.1 Modelo `MainConfiguration` (`@@map("main_configuration")`: `id` Int autoincrement, `key` String, `value` String, sin `@unique`, D-002-02) añadido a `prisma/schema.prisma` sin tocar el resto; migración `002_main_configuration`. Verificación: `npx prisma migrate dev` aplica sin diferencias y `prisma migrate diff` entre migraciones y schema vacío.

## 2. Lector de claves

- [x] 2.1 `lib/configuration.ts` con `getConfigurationValue`, `isZoneRestrictionEnabled`, `getProximityDistanceMeters` y las constantes, según `design.md`; comentarios `// TODO(review): D-17`, `// TODO(review): D-002-02`, `// TODO(review): D-002-03` en el punto donde se aplica cada uno. Verificación: tests Vitest de los escenarios "Restricción desactivada", "Distancia por defecto" y "Clave repetida" con sqlite descartable.

## 3. API

- [x] 3.1 `lib/api/admin-guard.ts#assertAdminApi(request)`: punto único de acceso de administración que, mientras no haya verificación de identidad, niega todo con `401` (D-002-05, sustituye a D-002-01), con `hasAdminAccess()` para las pantallas y `// TODO(review): D-002-05 requireStaff de la 035 (401/403)`. Verificación: test "Todas las rutas pasan por el punto de acceso" (mock del módulo que rechaza con 403) y tests con la guarda real (401 en las cinco rutas, pantallas sin acceso, API pública 200).
- [x] 3.2 `GET /api/main_configurations` (paginado, orden `id` desc, sin `q`) y `POST` con validación zod (obligatorios, `trim`, máx. 200) en `app/api/main_configurations/route.ts`, con `withApi` y `methods`. Verificación: tests "Lista paginada por la API", "Clave repetida aceptada", "Guardar sin un campo obligatorio" (parte API), "Valor demasiado largo".
- [x] 3.3 `GET`, `PATCH` (solo lo enviado) y `DELETE` en `app/api/main_configurations/[id]/route.ts`; `PUT` → 405. Verificación: tests "Registro inexistente", "Método no permitido" y de cada verbo con sqlite descartable.
- [x] 3.4 API pública `app/api/main/configurations/route.ts` y `[id]/route.ts` (solo GET, sin `assertAdminApi`, array `[{"key","value"}]` orden `id` asc; detalle `{"key","value"}`; 404 para inexistente o no numérico). Verificación: tests "Leer la lista sin login", "Detalle inexistente", "Escritura rechazada".

## 4. Pantallas

- [x] 4.1 Ítem "Configuraciones" en `NAV_ITEMS` (`lib/navigation.ts`), una línea, grupo `administracion`, `requiresStaff`. Verificación: test "Ítem visible solo para personal".
- [x] 4.2 Página `app/(app)/(admin)/main_configurations/page.tsx`: título "Configuraciones", migas, acción "Nuevo", tabla "Clave"/"Valor" sin búsqueda, paginación, estados cargando/vacío/error. Verificación: test "Abrir la lista" (componente o e2e).
- [x] 4.3 `app/(app)/(admin)/main_configurations/new/page.tsx` con el formulario base de la 001 (Clave, Valor; obligatorios marcados; `maxLength` 200; error junto al campo; `sonner` al guardar). Verificación: tests "Guardar un registro válido" y "Guardar sin un campo obligatorio" (parte formulario).
- [x] 4.4 `app/(app)/(admin)/main_configurations/[id]/edit/page.tsx` prellenado, guardar por `PATCH` con el diff, "Eliminar" con `AlertDialog`. Verificación: tests "Modificar un registro" y "Eliminar con confirmación".

## 5. Verificación

- [x] 5.1 Un test por `#### Scenario:` de `specs/main-configurations/spec.md`, con el nombre literal, todos en verde junto con la suite existente, typecheck y lint.
- [x] 5.2 `openspec validate 002-main-configurations --strict` pasa. La change no tiene `RK-…` (sin `getRule`).
