# Tasks

## 1. Cálculo

- [ ] 1.1 `lib/dashboard/filters.ts`: valida y normaliza filtros (tipo dentro de `emergencies_allowed`, Bloque dentro de las zonas de la empresa, fechas DD/MM/YYYY en America/Bogota). Verificación: tests unitarios de rango de fechas y de tipo no permitido.
- [ ] 1.2 `lib/dashboard/stats.ts`: totales por nivel, estado, fuente (con alias de la empresa), tipo (%), mes (America/Bogota), corredor (%) y últimas 5, siempre filtrado por la empresa activa (036). Verificación: tests con datos de semilla para cada bloque.

## 2. API

- [ ] 2.1 `GET /api/dashboard` con `emergencyType`, `zone`, `startDate`, `endDate`; empresa tomada de la sesión, nunca del query; `401` sin sesión. Verificación: tests de acceso y de filtros.

## 3. Pantalla

- [ ] 3.1 Página `/` con barra de filtros (shadcn `Select`, `Calendar`/`Popover`), tarjetas `Card` por bloque y `Table` de últimas 5; ítem "Dashboard" primero en el menú (D-06). Verificación: test de render con datos.
- [ ] 3.2 Redirección al login sin sesión y estado vacío sin empresa activa o sin emergencias. Verificación: tests de los escenarios.
- [ ] 3.3 Ajustar presentación a `dashboard.html` según las Open Questions resueltas por la Preparar. Verificación: revisión manual comparando con el legado.

## 4. Verificación

- [ ] 4.1 Un test por `#### Scenario:` de `specs/dashboard/spec.md`, todos en verde.
- [ ] 4.2 `openspec validate 042-dashboard --strict` pasa.
