# Revisión de 001-project-foundation

Resultado: **aprobado** en el intento 3 de 3. Rama `change/001`, diff revisado `77096c3..1131af3`. Las revisiones anteriores se conservan en `6e56510` y `62b5a05`.

## Correcciones verificadas

- La [ruta de salud](../../app/api/health/route.ts#L7) devuelve `503 {"status":"error"}` cuando el arranque queda en modo degradado. Las [pruebas HTTP](../../tests/e2e/startup.spec.ts#L53) arrancaron la aplicación de producción con un archivo inaccesible y con una base SQLite que contiene una migración fallida. En ambos casos pasaron las comprobaciones de `/api/health` y `/`. El [arranque con base vacía](../../tests/e2e/app-shell.spec.ts#L5) sigue devolviendo 200 y muestra Inicio.
- El [selector](../../components/form/lookup.tsx#L50) vincula el rótulo seleccionado a su identificador. Las [pruebas de componente](../../tests/components/form.test.tsx#L194) confirman que muestra el nombre actual cuando cambian el valor y el rótulo, y cuando se restablece el valor después de elegir una opción. También pasan los casos de «Sin nombre» y de un nombre resuelto mediante `header_title`, el rótulo que usa `ExcelColumnConfig` en el legado (`companies/models.py:317`).
- La [validación geométrica](../../lib/geo.ts#L50) rechaza una línea de un solo punto. La [prueba de regresión](../../tests/unit/geo.test.ts#L38) confirma el rechazo y que una línea válida produce una distancia finita. El legado usa `MultiLineStringField` para sus líneas (`maps/models.py:120`).

## Contraste con el legado y las decisiones

- Confirmé en la RNC el huso America/Bogota (`settings/common.py:181`), la marca «CHILASI» y las entradas operativas (`main/templates/includes/sidebar.html`), el mensaje de RK-44f00407de5a y la delegación de errores al manejador de DRF (`main/exceptions.py:10`). La marca y el mensaje aparecen en los componentes compartidos. La fundación deja preparado el registro de navegación y las guardas se incorporan en la 035.
- **D-001-01.** La opción A conserva los campos omitidos con un `PATCH` parcial. La opción C también evitaría sobrescribirlos con semántica parcial. La distinción observada a favor de A es la convención de actualización parcial de DRF. [Código de DRF 3.14.0](https://github.com/encode/django-rest-framework/blob/3.14.0/rest_framework/mixins.py#L59-L82)
- **D-001-02.** La opción A conserva el tamaño 100 del Django admin. Las clases de `main/admin.py` mantienen el valor predeterminado. [Documentación de Django 4.0](https://docs.djangoproject.com/en/4.0/ref/contrib/admin/#django.contrib.admin.ModelAdmin.list_per_page)
- **D-001-03.** Vitest y Playwright cubren la lógica, el arranque y la interfaz. La tarea 3.1 admite el [almacén en memoria](../../tests/helpers/memory-route.ts#L43) de la prueba de edición parcial. Ese caso comprueba el contrato de los helpers y la persistencia en SQLite queda por probar en una ruta de entidad. La tercera implementación registró A-001-14 y mantuvo las tres decisiones.

Pasaron Vitest (49 pruebas), Playwright (8 pruebas, 4 omisiones previstas por perfil), el build de producción, la comprobación de tipos, ESLint, la validación estricta de OpenSpec y `git diff --check`. Docker quedó sin ejecutar porque el cliente local no pudo conectarse al servicio.
