# Revisión de 001-project-foundation

Resultado: **corregir**. Intento 2 de 3. Rama `change/001`, diff revisado `77096c3..ef55876`. La revisión anterior está en el commit `6e56510`.

## Hallazgos bloqueantes

1. **La API de salud devuelve HTTP 200 con una migración fallida.** El [arranque](../../scripts/start.mjs#L29) activa el modo degradado ante cualquier fallo de `prisma migrate deploy`. El [proxy](../../proxy.ts#L6) deja pasar `/api/health` y la [ruta](../../app/api/health/route.ts#L7) solo comprueba `SELECT 1`. En un SQLite descartable con una migración fallida, Prisma salió con `P3009`. El arranque real devolvió `200 {"status":"ok"}` para `/api/health` y `503` para `/`. Mientras se mantenga el modo degradado por una migración fallida, la ruta de salud debe devolver `503 {"status":"error"}`, tal y como documenta [A-001-13](decisoes.md#L92). El [test de arranque actual](../../tests/e2e/startup.spec.ts#L23) pasa con un archivo inaccesible. Falta el caso de una base que acepta consultas y cuya migración falla.

2. **El selector conserva el nombre del registro anterior cuando cambia el valor.** [lookup.tsx:50](../../components/form/lookup.tsx#L50) copia el rótulo inicial a un estado que tiene prioridad sobre el rótulo de las propiedades actuales. En una prueba de componente, la misma instancia pasó de `value=1, selectedLabel="Colombia"` a `value=2, selectedLabel="Ecuador"` y siguió mostrando «Colombia». El [diseño](../../openspec/changes/001-project-foundation/design.md#L169) exige mostrar el nombre del registro elegido. Cuando cambia el valor, el selector debe mostrar el rótulo que corresponde al valor actual. Cubrir el cambio de valor en la misma instancia.

## Contraste con el legado y las decisiones

- El fallback a «Sin nombre» sustituye el identificador cuando falta el rótulo. El selector acepta un rótulo específico como `header_title`, que corresponde al nombre de `ExcelColumnConfig` en `companies/models.py:317`. La validación rechaza líneas con una sola posición. El tipo compuesto coincide con el `MultiLineStringField` de `maps/models.py:120`. También confirmé el huso America/Bogota y el mensaje de RK-44f00407de5a en la RNC.
- **D-001-01.** La opción A sigue respaldada por la semántica de actualización parcial de DRF y por el envío de los campos modificados. La opción C también podría preservar los campos omitidos si aplicara la misma semántica. [Código de DRF 3.14.0](https://github.com/encode/django-rest-framework/blob/3.14.0/rest_framework/mixins.py#L59-L82)
- **D-001-02.** La opción A conserva el tamaño 100 del Django admin. `main/admin.py` no lo sobrescribe y `settings/common.py` no configura paginación predeterminada para DRF. [Documentación de Django 4.0](https://docs.djangoproject.com/en/4.0/ref/contrib/admin/#django.contrib.admin.ModelAdmin.list_per_page)
- **D-001-03.** Vitest y Playwright cubren la lógica y el arranque HTTP. Queda pendiente comprobar la persistencia de la edición parcial en SQLite. La tarea 3.1 admite una [ruta en memoria](../../tests/helpers/memory-route.ts#L43) para verificar los helpers. El último commit añade A-001-13 al registro y no añade una decisión D.

Pasaron los 47 tests de Vitest, la comprobación de tipos, ESLint, el build y el escenario Playwright de arranque con SQLite inaccesible. Quedaron fuera de esta revisión los escenarios de interfaz de Playwright, Docker y la validación estricta de OpenSpec.
