# Revisión de 003-main-emergencytypes

**Resultado: `corrigir`.** Intento 1 de 3, según `orquestracao/003/estado.json:6`. Diff revisado en `change/003`, desde `682ae76` hasta `c06c320`.

## Hallazgos

1. **P1. La comprobación de permisos no cubre todos los handlers ni usa la guarda real.**
   `tests/api/emergency-types-access.test.ts:32` activa dos pruebas cuando existe la guarda de la 035. La prueba de usuario sin rol sustituye la propia guarda por una función que devuelve el rechazo y solo llama al GET de colección. La otra solo comprueba el POST sin sesión. Ambas pueden pasar aunque GET de detalle, PATCH y DELETE sigan sin comprobar el rol (`app/api/main_emergencytypes/[id]/route.ts:14`, `:20`, `:29`). Además, la preparación de los E2E llama a la API administrativa sin una sesión de personal (`tests/e2e/emergency-types.spec.ts:13`, `:20`), por lo que la suite se rompe cuando se aplica la protección prevista. Se espera cubrir los cinco handlers con la guarda real y sesiones de prueba, comprobando 401 sin sesión, 403 sin rol y acceso para el personal. Los casos administrativos de navegador deben usar una sesión de personal y los casos públicos deben seguir comprobando el acceso sin sesión. La ausencia temporal de la guarda está prevista por D-003-05. El hallazgo es que su mecanismo de verificación permite dar por cerrada una integración incompleta.

2. **P2. Guardar en la lista puede descartar cambios tecleados durante la petición.**
   `components/emergency-types/emergency-types-list.tsx:131` envía el conjunto de cambios capturado al pulsar «Guardar». Los campos siguen editables durante el envío (`:159`) y, al recibir las respuestas, se borran todos los borradores de las filas que no fallaron (`:145`). También se borran borradores añadidos durante el envío en filas que no recibieron ningún PATCH. Se espera que la interfaz bloquee la edición durante el guardado o conserve los cambios posteriores al envío para el siguiente «Guardar». El requisito de edición en lista está en `openspec/changes/003-main-emergencytypes/specs/main-emergencytypes/spec.md:35`.

3. **P2. Un fallo después de crear el archivo puede dejar una carga parcial en disco.**
   `lib/media.ts:135` crea el archivo en su ruta final antes de escribirlo. Si la escritura o el cierre fallan, `storeUpload` propaga el error sin retirar ese archivo (`:137`–`:145`). El llamador todavía no conoce su ruta porque solo la registra cuando `storeUpload` termina correctamente (`lib/emergency-types-service.ts:110`). Se espera que, tras un fallo, queden retirados el archivo en curso y los demás archivos de esa operación, y se revierta el alta. El diseño lo exige en `openspec/changes/003-main-emergencytypes/design.md:98`. La prueba actual fuerza un fallo antes de abrir un archivo (`tests/api/emergency-types.test.ts:100`), por lo que no comprueba esta limpieza.

## Decisiones y legado

| Decisión | Evaluación de la opción A |
|---|---|
| D-003-01 | Sustentada. `main/models.py:13` y `:22` confirman el almacenamiento en disco y el patrón de ruta. D-23 respalda el volumen persistente. Usar el id real corrige el alta según A-003-04. |
| D-003-02 | Sustentada por el uso como imagen y el criterio de seguridad. `main/models.py:49`–`:69` confirma el uso de `FileField` y las miniaturas. Los formatos y el límite de 5 MB se documentan como decisión de esta change. |
| D-003-03 | Sustentada. `main/models.py:65`–`:84` confirma la ruta por color. El inventario de 461 archivos del legado carece de los PNG de marcador. El diseño original queda sin verificar. |
| D-003-04 | Sustentada. `main/models.py:38`–`:47` confirma los siete valores y los rótulos ingleses. Los valores se conservan y los rótulos se traducen conforme a A-10. |
| D-003-05 | La dependencia de la 035 está sustentada por su diseño y por el grupo de ejecución. La evidencia citada no respalda la garantía de detectar cualquier handler sin protección. Los dos casos de acceso y los E2E actuales tienen las limitaciones del hallazgo 1. |

`main/admin.py:10`–`:13` confirma las siete columnas y las cuatro celdas editables. `main/api.py:31`–`:35` confirma el recurso público de solo lectura y `main/serializers.py:27`–`:30` sus siete campos. La regla `RK-2dea2db73161` se contrastó con `companies/models.py:350`–`:355`. D-21 asigna su implementación a la 017.

## Verificación

- `npm test` en una copia de `c06c320`: 90 pruebas pasaron y las dos pruebas de acceso quedaron omitidas por la condición de la 035.
- `openspec validate 003-main-emergencytypes --strict` y `git diff --check 682ae76..c06c320` pasaron. Los 25 escenarios tienen al menos un test con el título literal. Los siete archivos de marcador tienen firma PNG y dimensiones de 48 × 48.
- Los hallazgos se verificaron mediante inspección del código y de las pruebas. La ejecución de navegador quedó fuera de esta revisión.
