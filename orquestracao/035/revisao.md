# Revisión de 035-auth-and-access

**Resultado:** aprobado en el intento 3. Se revisó `682ae76..75accab` en `change/035`. No quedan hallazgos que impidan la verificación.

## Correcciones confirmadas

- **Cierre de sesión móvil.** La ruta devuelve 200 solo cuando su actualización condicional revoca el refresh. Si otra operación ya lo revocó, devuelve 400 sin cuerpo, como exige la especificación. Las pruebas ejercitan los handlers y SQLite tanto con varios cierres simultáneos como con un cierre y una rotación simultáneos. Otra prueba controla el orden de las operaciones para que la revocación se produzca entre la verificación y la actualización. [Ruta de logout](../../app/api/main/logout/route.ts#L19) [Actualización en SQLite](../../lib/auth/jwt.ts#L143) [Pruebas](../../tests/api/auth/logout-concurrency.test.ts#L48)
- **Bearer obligatorio.** El logout mantiene la exigencia de JWT de `main/api.py:58-79` y `asi-backend/settings/common.py:154-160` del legado. Una sesión web válida sin Bearer recibe 401 y el refresh sigue siendo válido. [Guarda](../../app/api/main/logout/route.ts#L13) [Prueba](../../tests/api/auth/jwt.test.ts#L209)
- **Rotación de un solo uso.** La transacción confirma juntas la revocación y la inserción del reemplazo. Solo una rotación del mismo refresh puede emitir otro par. Si falla la inserción, el refresh anterior sigue siendo válido. El handler de excepciones del legado convierte `InvalidToken` en 452 con el cuerpo JSON `"token_not_valid"` (`main/exceptions.py:13-16`). La concurrencia de la biblioteca del legado queda sin verificar. [Transacción](../../lib/auth/jwt.ts#L93) [Pruebas](../../tests/api/auth/refresh-rotation.test.ts#L37)

## Decisiones y alcance

- **D-035-01.** Usar los mensajes originales de SimpleJWT y Django REST Framework está respaldado por el uso de las vistas y la autenticación de esas bibliotecas en el legado. Las traducciones del despliegue y el uso del texto por el cliente publicado quedan sin verificar.
- **D-035-02.** Los tres tipos de cuerpo coinciden con los parsers de `asi-backend/settings/common.py:166-170`. El logout exige Bearer, como presupone la opción A.
- **D-035-03.** La opción A conserva las rutas con barra final de `main/urls.py:26-29` y D-10. La documentación de la versión instalada de Next.js respalda el control de las redirecciones en el proxy. El historial registra decisión e implementación juntas en `f2e3440`, por lo que no permite verificar cuál se registró primero. La corrección `75accab` no introduce decisiones ni modifica los requisitos.

## Verificación independiente

- Se localizaron los 30 títulos de escenario en las pruebas y se comprobaron RK-41e4971eabe4, RK-d7e39dcc3424, RK-44f00407de5a y RK-ec0f561f4dbd en el legado.
- Pasaron la validación estricta de OpenSpec y `git diff --check 682ae76..75accab`.
- Pasaron los 105 tests de Vitest en 15 archivos, incluidos los de concurrencia. Pasó el test HTTP de Playwright sobre las rutas móviles con barra final en escritorio.
