# Segunda revisión de 003-main-emergencytypes

**Resultado: `corrigir`.** Intento 2 de 3 según `orquestracao/003/estado.json:6`. Diff revisado desde `682ae76` hasta `8cdb9a9` en `change/003`. La primera revisión está en `0915491`.

## Hallazgo bloqueante

**P2. El guardado de una fila puede deshacer un cambio de página.**

En `components/emergency-types/emergency-types-list.tsx:151`, el guardado llama al `load()` que capturó antes del envío. Ese cargador usa la página de ese momento (`:78`–`:92`). El paginador sigue disponible durante el envío (`:234`–`:244`) y permite cargar otra página. Cuando termina el PATCH, la recarga anterior puede sobrescribir las filas de la página recién elegida.

Lo reproduje con un test de componente temporal y respuestas controladas para una lista de 101 registros. Abrí la página 1, edité una fila, dejé el PATCH pendiente y pasé a la página 2. Al completar el PATCH, las consultas habían pedido las páginas 1, 2 y 1, y la lista pasó de «Página 2 de 2» a «Página 1 de 2».

La página visible debe seguir siendo la elegida después del guardado. Si se bloquea la paginación durante el envío, el cambio de página debe estar disponible al concluir. La prueba añadida en `tests/e2e/emergency-types.spec.ts:174` comprueba el bloqueo de las celdas con dos registros en una página. Falta cubrir el guardado con más de una página. Referencia: requisitos de lista paginada y edición en `openspec/changes/003-main-emergencytypes/specs/main-emergencytypes/spec.md:22` y `:34`.

## Correcciones anteriores y decisiones

- **Permisos.** Los cinco handlers llaman al mismo punto de integración y las pruebas de `tests/api/emergency-types-access.test.ts:86` recorren los cinco con y sin sesión y con los roles previstos. Los E2E preparan un contexto de personal y otro anónimo por separado (`tests/e2e/emergency-types.spec.ts:12`). La guarda efectiva sigue pendiente de la 035 conforme a D-003-05. La omisión en esta rama está prevista por esa decisión.
- **Edición.** Las celdas se desactivan durante el envío y solo se retiran los borradores de las filas guardadas. El problema restante afecta al cambio de página durante la misma operación.
- **Archivos.** `lib/media.ts:135`–`:155` elimina el archivo si falla la escritura o el cierre. Los dos tests de `tests/api/emergency-types-cleanup.test.ts:36` pasaron, incluido el fallo en el segundo archivo con reversión del alta y limpieza del primero.
- **Legado y spec.** `main/admin.py:10`–`:13` confirma las columnas y la edición directa. `main/models.py:38`–`:84` confirma los campos, las siete opciones y las imágenes de marcador. `main/serializers.py:27`–`:30` confirma los siete campos públicos. No hay cambios posteriores a la primera revisión en las specs ni en D-003-01 a D-003-05. Las opciones A de D-003-01 a D-003-04 mantienen el respaldo documentado en `0915491`. La cobertura de D-003-05 se amplió a los cinco handlers y su verificación efectiva depende de la 035.

## Verificación

- La suite versionada de Vitest pasó con 92 pruebas aprobadas y 3 pruebas de acceso omitidas por la condición de la 035. La prueba temporal de paginación reprodujo el hallazgo.
- `openspec validate 003-main-emergencytypes --strict` y `git diff --check 682ae76..8cdb9a9` pasaron. La ejecución E2E de navegador quedó fuera de esta revisión.
