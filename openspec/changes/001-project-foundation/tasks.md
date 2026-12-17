# Tasks

## 1. Scaffold

- [ ] 1.1 Crear la app Next.js (App Router, TypeScript estricto, ESLint, Tailwind, sin `src/`) en la raíz del repo con `npm`, y la estructura de carpetas de `design.md` § Stack y estructura; `.gitignore` con `.env`, `data/`, `node_modules/`, `.next/`. Verificación: `npm run build` y `npm run typecheck` pasan.
- [ ] 1.2 Instalar shadcn/ui: `npx shadcn@latest init` y `npx shadcn@latest add button input textarea select command popover calendar switch table pagination alert-dialog sonner form sidebar sheet breadcrumb dropdown-menu badge skeleton card label checkbox`; `<Toaster/>` en `app/layout.tsx`, `<html lang="es">`. Si el CLI ya no ofrece un componente de la lista, usar el que su documentación indique como sustituto y anotarlo como achado `A-001-NN` en `orquestracao/001/decisoes.md`. Verificación: build pasa; revisión de `components/ui/`.
- [ ] 1.3 Prisma con sqlite: `prisma/schema.prisma` sin modelos, `DATABASE_URL` del entorno, cliente único en `lib/db.ts`; script `start` que ejecuta `prisma migrate deploy` y luego `next start`. Verificación: test de API del escenario "Arrancar con la base vacía" (`tests/api/health.test.ts`).
- [ ] 1.4 Pruebas (D-001-03): Vitest (`npm test`) con helper `tests/helpers/db.ts` que crea un sqlite descartable por prueba y aplica `prisma migrate deploy`; Playwright (`npm run test:e2e`) que levanta la app con un sqlite temporal. Verificación: ambos comandos corren en verde con las pruebas de esta change.
- [ ] 1.5 `GET /api/health` (`app/api/health/route.ts`): `SELECT 1` vía Prisma → `200 {"status":"ok"}`; error → `503 {"status":"error"}`. Verificación: escenarios "Arrancar con la base vacía" y "Base de datos inaccesible".

## 2. Layout y navegación

- [ ] 2.1 `components/app-shell/` (`AppSidebar`, `PageHeader`, `Breadcrumbs`) y `app/(app)/layout.tsx` según `design.md` § Layout común; marca "Chilasi"; barra lateral como `Sheet` en < 768 px. Grupo `app/(app)/(admin)/layout.tsx` vacío para la guarda de la 035. Verificación: e2e "Página inicial" y "Pantalla estrecha" a 1366 px y 390 px.
- [ ] 2.2 `app/(app)/page.tsx`: página "Inicio" provisional (miga y título "Inicio", texto vacío de bienvenida), que la 042 sustituirá. Verificación: e2e "Página inicial".
- [ ] 2.3 `lib/navigation.ts` con `NavItem`, `NAV_GROUPS`, `NAV_ITEMS = []` y `getNavigation(user)` según `design.md` § Navegación (D-06); sin ítems "Reportes", "Products", "Configuración" ni "Perfil". Verificación: tests unitarios "Usuario sin rol de personal", "Usuario de personal" y "Registro vacío" con registros de prueba inyectados.
- [ ] 2.4 Estados compartidos en `components/states/` (`LoadingState`, `EmptyState`, `ErrorState` con "Reintentar", `ForbiddenState` con "No tienes acceso a esta sección." y comentario `// RK-44f00407de5a`). Verificación: tests de componente "Lista vacía" y "Error al cargar".
- [ ] 2.5 `components/data/` (`DataTable` con filtros arriba, paginación "Página X de Y", total, desplazamiento horizontal propio) y `components/form/` (`Field`, `Lookup`, `MultiSelect`, `DateField`, `DateTimeField`, `ReadonlyField`) según la tabla § Mapa de componentes; el formulario base deshabilita Guardar mientras envía, confirma con `sonner` y envía solo los campos cambiados. Verificación: tests de componente de `DataTable` (paginación) y de `Lookup` (muestra nombre, envía id).

## 3. Convenciones de API

- [ ] 3.1 `lib/api/` (`handler.ts` con `withApi`, `pagination.ts`, `errors.ts`, `request-guard.ts`, `patch.ts`) según `design.md` § Convenciones de la API web y D-001-01/D-001-02: errores con la forma del DRF del legado, `size` por defecto 100 y máximo 100, `PATCH` que acepta solo claves enviadas (`schema.partial().strict()`). Verificación: tests de API "Cuerpo inválido", "Tamaño de página fuera de rango" y "Edición parcial" sobre una ruta de prueba con almacén en memoria definida solo en `tests/`.
- [ ] 3.2 Guarda de escritura (`Origin` = origen de `APP_BASE_URL`; `application/json` o `multipart/form-data` declarado). Verificación: tests de API "Origen ajeno" y "Formulario HTML simple".

## 4. Configuración y contenedor

- [ ] 4.1 `lib/env.ts` con `zod` (`DATABASE_URL`, `APP_BASE_URL`, `PORT`) y `.env.example` comentado según `design.md`; ningún secreto versionado. Verificación: test unitario "Variable obligatoria ausente"; `git grep` sin secretos.
- [ ] 4.2 `Dockerfile` multi-etapa (salida `standalone`) y `docker-compose.yml` con un único servicio `app`, `env_file: .env`, volumen `fauna-data` en `/app/data`, arranque con `prisma migrate deploy` (D-23). Verificación: `docker compose up --build` y `GET /api/health` → 200; si la máquina no tiene Docker, anotarlo en `orquestracao/001/` y verificar `npm run build && npm run start`.

## 5. Locale y geometría

- [ ] 5.1 `lib/format.ts` (`formatDate` en UTC, `formatDateTime` en America/Bogota, `formatNumber`, `formatMoney` con `COL`, `parseDateInput`, `parseDateTimeInput`) según `design.md` § Locale y formatos (D-08). Verificación: tests unitarios "Se muestran una fecha y un importe", "Instante cerca de medianoche" y "Fecha guardada a medianoche UTC".
- [ ] 5.2 `DateField` con máscara `DD/MM/YYYY`, `Calendar` en español y mensaje "Fecha inválida. Use DD/MM/YYYY.". Verificación: tests de componente "Fecha inexistente" y "Máscara al escribir".
- [ ] 5.3 `lib/geo.ts` con `@turf/turf` (`parseGeometry`, `pointInGeometry`, `distanceToGeometryMeters`, `centroid`) según `design.md` § Geometría (D-07). Verificación: tests unitarios "Punto dentro de una zona" y "GeoJSON inválido", más distancia y centroide de un caso conocido.

## 6. Verificación

- [ ] 6.1 Un test por `#### Scenario:` de `specs/app-shell/spec.md` y `specs/locale-and-formats/spec.md`, con el nombre literal del escenario; `npm test`, `npm run test:e2e`, `npm run typecheck`, `npm run lint` y `npm run build` en verde.
- [ ] 6.2 `openspec validate 001-project-foundation --strict` pasa.
