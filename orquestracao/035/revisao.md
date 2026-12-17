# Revisión de 035-auth-and-access

**Resultado:** devolver para corrección (`corrigir`). El estado registra 2 intentos de 3. Se revisó `682ae76..202d9b9` en `change/035`.

## Hallazgo que impide la aprobación

**El cierre de sesión puede responder 200 aunque no haya revocado el refresh.** La ruta consulta si el refresh sigue activo y después llama a `blacklist`. La actualización solo afecta al token si aún no está revocado, pero descarta el número de filas modificadas. Si otra petición de logout o de rotación revoca ese token entre ambas operaciones, la ruta devuelve «Sesión cerrada correctamente» con cero filas modificadas. Si ganó la rotación, queda activo el refresh sustituto. La especificación exige 400 sin cuerpo cuando el refresh presentado ya está revocado. El logout debe devolver 200 solo cuando su actualización revoca una fila. La prueba actual de logout repetido espera a que termine la primera solicitud y no cubre la coincidencia de operaciones. El código retenido del legado delega en `RefreshToken.blacklist()` (`main/api.py:71-79`). El comportamiento concurrente de la biblioteca del legado queda sin verificar. [Ruta de logout](../../app/api/main/logout/route.ts#L19) [Actualización en SQLite](../../lib/auth/jwt.ts#L139) [Especificación](../../openspec/changes/035-auth-and-access/specs/auth-and-access/spec.md#L155) [Prueba secuencial](../../tests/api/auth/jwt.test.ts#L194)

## Correcciones confirmadas

- El logout exige Bearer. Con una cookie web válida y sin Bearer, responde 401 y el refresh sigue siendo válido. El legado configura exclusivamente `JWTAuthentication` en `asi-backend/settings/common.py:154-160`. [Guarda del logout](../../app/api/main/logout/route.ts#L13) [Prueba de regresión](../../tests/api/auth/jwt.test.ts#L209)
- La rotación comprueba que solo una solicitud revoca el refresh y efectúa la revocación y el registro del sustituto en la misma transacción. Las pruebas usan las rutas y SQLite para comprobar la concurrencia y la recuperación tras un fallo de inserción. [Transacción](../../lib/auth/jwt.ts#L93) [Pruebas de regresión](../../tests/api/auth/refresh-rotation.test.ts#L37)
- La prueba del login móvil verifica el conjunto exacto de campos de la claim `user` y del access token. [Prueba del login](../../tests/api/auth/jwt.test.ts#L55)

## Decisiones y verificación independiente

- D-035-01 reproduce los textos originales de las bibliotecas que el legado usa por defecto. Las traducciones ofrecidas por el despliegue y el uso de esos textos por el cliente quedan sin verificar. D-035-02 conserva los tres formatos de cuerpo configurados en `asi-backend/settings/common.py:166-170`. El nuevo control de Bearer restablece la premisa de autenticación del logout en esa decisión.
- D-035-03 conserva las rutas con barra final de `main/urls.py:26-29`, como exige D-10. La decisión y su implementación aparecen juntas en `f2e3440`. El historial no permite confirmar que se registrara antes de implementar. La corrección `202d9b9` no añade decisiones.
- Se comprobaron RK-41e4971eabe4, RK-d7e39dcc3424, RK-44f00407de5a y RK-ec0f561f4dbd en el legado. Pasaron los 101 tests de Vitest, la validación estricta de OpenSpec y `git diff --check 682ae76..202d9b9`. El hallazgo restante se verificó por inspección del código y de la cobertura.
- Se localizaron los 30 títulos de escenario de la especificación en las pruebas. Pasó el test HTTP de Playwright que comprueba las rutas móviles con barra final y el 308 de `/auth/` a `/auth`.
