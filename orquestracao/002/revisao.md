# Revisión de 002-main-configurations

**Resultado de la revisión actual: aprobado.** Intento 3 de 3 según [el estado de la change](estado.json#L6). Se revisó `682ae76..a80ed80` de `change/002` frente a la especificación, las decisiones y el código original de Fauna.

## Correcciones verificadas

- [El lector de distancia](../../lib/configuration.ts#L33) conserva los 120 m con U+0085 en los extremos y aplica 50 m si el valor contiene U+FEFF en los extremos, conforme a D-002-03 y A-002-09. Comparé el analizador del commit con `int()`, usado en `asi-backend-develop/maps/models.py:78`. Coinciden los 25 caracteres que aceptan como espacio en ambos extremos. La [prueba con SQLite](../../tests/api/main-configurations-reader.test.ts#L48) cubre los casos de la revisión anterior y mantiene `+120` y `1_200`.
- La opción A de [D-002-05](decisoes.md#L147) está respaldada por la [D-06](../../openspec/config.yaml#L26) y el legado. `asi-backend-develop/main/admin.py:5` registra el mantenimiento en Django admin y `main/api.py:25` declara una vista pública de solo lectura. Las [pruebas con la guarda real](../../tests/api/main-configurations-access.test.ts#L27) verifican 401 en las cinco operaciones administrativas sin identidad, registros intactos y lectura pública con 200. La autorización efectiva del personal queda pendiente de conectar la 035, conforme a D-002-05. En este intento solo se añadió el hallazgo A-002-09, sin decisiones nuevas.

## Observación documental

La propuesta, el diseño y la tarea 3.1 ya documentan el 401 provisional y la lectura pública. El [requisito de acceso](../../openspec/changes/002-main-configurations/specs/main-configurations/spec.md#L83) todavía cita D-002-01. La referencia vigente es D-002-05. El comportamiento exigido por el requisito se mantiene y esta referencia no impide aprobar.

## Verificación

En una copia de `a80ed80` pasaron las 82 pruebas, el chequeo de tipos, lint, la compilación y la validación estricta de OpenSpec. Los 18 escenarios tienen pruebas con su nombre literal. Se aplicó la migración en un SQLite nuevo y Prisma confirmó que el esquema no presenta diferencias respecto al banco migrado. `git diff --check` pasó. La revisión no incluyó pruebas de navegador.

## Revisión anterior (intento 2)

**Resultado de la revisión actual: corregir.** Intento 2 de 3 según [el estado de la change](estado.json#L6). Se revisó `682ae76..c515498` de `change/002` frente a la especificación, las decisiones y el código original de Fauna.

### Hallazgos del intento 2

1. **Media. La lectura de la distancia aún difiere del legado con algunos caracteres al inicio y al final.** [El lector](../../lib/configuration.ts#L57) usa `String.trim()` antes de convertir la distancia. El legado aplica `int(config.value)` en `asi-backend-develop/maps/models.py:78` y usa el resultado como metros en la comparación de la línea 85. En SQLite descartable, `\u0085120\u0085` pasó la validación del esquema tal cual, se almacenó y el lector devolvió 50 m. Python devuelve 120 con ese mismo texto. Para un valor almacenado de `\uFEFF120`, el lector devuelve 120 y Python lanza `ValueError`. Los casos originales `+120` y `1_200` ya devuelven 120 y 1200. **Comportamiento esperado.** Conservar los 120 m con U+0085 y aplicar el valor de reserva de 50 m con U+FEFF según [D-002-03 y A-002-08](decisoes.md#L170). Incluir ambos casos en [la prueba del lector con SQLite](../../tests/api/main-configurations-reader.test.ts#L48).
2. **Baja. Los documentos de la change aún describen un acceso administrativo abierto.** El [diseño](../../openspec/changes/002-main-configurations/design.md#L56) y la [tarea 3.1](../../openspec/changes/002-main-configurations/tasks.md#L13) dicen que la guarda permite continuar, y el [requisito de acceso](../../openspec/changes/002-main-configurations/specs/main-configurations/spec.md#L81) sigue citando la D-002-01. **Comportamiento esperado.** Alinear los artefactos con la D-002-05 vigente para que documenten el 401 provisional y la lectura pública sin sesión.

### Decisiones y comprobaciones del intento 2

- La opción A de la [D-002-05](decisoes.md#L147) está respaldada por la [D-06](../../openspec/config.yaml#L26) y por el legado. `asi-backend-develop/main/admin.py:5` registra el mantenimiento en Django admin y `main/api.py:25` declara la vista pública de solo lectura. La [guarda actual](../../lib/api/admin-guard.ts#L14) deniega el acceso hasta que se verifiquen identidad y rol. Los [tests con la guarda real](../../tests/api/main-configurations-access.test.ts#L27) comprueban el 401 de las cinco operaciones administrativas, que el registro permanece intacto y que la lectura pública responde 200. La comprobación de una sesión válida con personal autorizado queda pendiente de la conexión con la 035.
- En una copia de `c515498` pasaron 82 pruebas, el chequeo de tipos, lint, la compilación y la validación estricta de OpenSpec. Los 18 escenarios tienen pruebas con su nombre literal. `git diff --check` pasó. La revisión no incluyó pruebas de navegador.

## Revisión anterior (intento 1)

**Resultado: corregir.** Intento 1 de 3 según [el estado de la change](estado.json#L6). Se revisó el diff `682ae76..2c6126a` de `change/002` frente a la especificación, las decisiones vigentes y el código original de Fauna.

### Hallazgos del intento 1

1. **Alta. El acceso administrativo carece de autorización efectiva.** [`assertAdminApi`](../../lib/api/admin-guard.ts#L5) siempre permite continuar. El [alta](../../app/api/main_configurations/route.ts#L30), la [edición y el borrado](../../app/api/main_configurations/%5Bid%5D/route.ts#L35) dependen de esa función para autorizar la operación. El [layout de Administración](../../app/(app)/(admin)/layout.tsx#L1) también se limita a renderizar sus hijos. El [test de acceso](../../tests/api/main-configurations.test.ts#L130) comprueba que las rutas invocan la guarda, porque la sustituye por otra que devuelve 403. En el legado, `asi-backend-develop/main/admin.py:5` registra el mantenimiento en Django admin y `main/api.py:25` solo expone lectura pública. La [D-06](../../openspec/config.yaml#L26) reserva el mantenimiento a personal autorizado. La evidencia de la [D-002-01](decisoes.md#L48) explica por qué falta `requireStaff` en esta rama. Su opción A deja abierta la escritura y contradice la D-06, que ya está vigente. **Comportamiento esperado.** Mantener el punto de acceso único y denegar operaciones administrativas mientras falte la verificación de identidad y rol. Al conectar la guarda de la 035, comprobar con la guarda real que se permite el acceso al personal autorizado y se devuelve 401 o 403 según corresponda. La API móvil debe seguir permitiendo la lectura pública.

2. **Media. Algunas distancias enteras que acepta el legado pasan a valer 50 metros.** [El lector](../../lib/configuration.ts#L36) aplica la expresión regular descrita en el [diseño](../../openspec/changes/002-main-configurations/design.md#L80). El código original usa `int(config.value)` en `asi-backend-develop/maps/models.py:78`. Con `+120` y `1_200`, Python devuelve 120 y 1200, respectivamente. Al ejecutar el mismo predicado que usa el nuevo lector con esos valores, ambos toman el valor de reserva de 50. La [D-002-03](decisoes.md#L94) justifica usar 50 cuando la conversión falla en el legado. La evidencia no sostiene restringir los enteros que ya eran válidos. **Comportamiento esperado.** Mantener el valor en metros de los enteros que acepta el legado y reservar 50 para una clave ausente o un valor inválido. Alinear el diseño y cubrir un entero con signo positivo en [la prueba del lector](../../tests/api/main-configurations-reader.test.ts#L37).

### Decisiones y comprobaciones del intento 1

- **D-002-02.** El modelo original (`asi-backend-develop/main/models.py:26`) y su migración (`main/migrations/0001_initial.py:15`) admiten claves repetidas. `maps/models.py:77` usa `.get(key=...)`. La opción de usar el menor ID preserva el esquema y hace determinista la lectura. La migración nueva aceptó dos filas con la misma clave en SQLite en memoria.
- **D-002-04.** La [barra lateral](../../components/app-shell/app-sidebar.tsx#L36) llama a `usePathname()` y la [configuración de Next](../../next.config.ts#L8) habilita Cache Components. La documentación incluida en Next.js 16.5.3 admite `instant = false` en la página para permitir una navegación bloqueante en ese segmento. La compilación incluyó la ruta de edición. El historial incorpora la decisión y la página en el mismo commit.
- Los 18 escenarios tienen pruebas con su nombre literal. Las de componente que guardan cambios ejecutan los handlers reales con SQLite descartable mediante [el adaptador de fetch](../../tests/helpers/main-configurations.ts#L23). El test de edición carga los datos y monta el formulario directamente, por lo que la navegación real desde la lista a la página dinámica queda fuera de esa prueba.
- Comprobaciones independientes superadas en una copia del commit revisado. Vitest 77/77, tipos, lint, compilación de Next.js y validación estricta de OpenSpec. `git diff --check` también pasó. La revisión no incluyó pruebas de navegador.
