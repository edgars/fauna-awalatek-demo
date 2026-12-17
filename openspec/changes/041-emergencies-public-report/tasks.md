# Tasks

## 1. Preparación

- [ ] 1.1 Resolver las Open Questions de `design.md` con `getSourceFile` (`emergencies/forms.py`, `emergencies/views.py`, `emergency_form.html` y su JS, plantilla de confirmación); actualizar rótulos y obligatoriedad de la tabla de campos. Verificación: revisión de `design.md`.
- [ ] 1.2 `PUBLIC_DEFAULT_USERNAME` (default `desconocido`) en `.env.example` y seed idempotente del usuario público. Verificación: test que corre el seed dos veces y encuentra un único usuario.

## 2. Acceso público

- [ ] 2.1 Helper `getPublicCompany(slug)` que devuelve la empresa solo si está `active` y con `allow_create_emergencies_by_web`, si no lanza `404`; usado por todas las rutas públicas. Verificación: tests para empresa inexistente, inactiva y sin reporte web.
- [ ] 2.2 Excluir `/public/*`, `/emergencies/create/*`, `/emergencies/public/*` y `/detail/*` de la guarda de login de la 035. Verificación: test de integración sin sesión.

## 3. Pantallas

- [ ] 3.1 Página `/public/<slug>/` con los tipos de `company.emergencies_allowed` enlazando a `/public/<slug>/<tipo>`. Verificación: test de render con dos tipos.
- [ ] 3.2 Formulario `/public/<slug>/<tipo>` (alias `/emergencies/create/<slug>/`) con los campos y rótulos dinámicos (`event_name`, `category_label`) de `design.md`, en el orden indicado. Verificación: prueba manual y test de render.
- [ ] 3.3 Select Bloque (zonas `is_block`) y Corredor Vial encadenado por zona, usando el endpoint de 010 o su variante pública. Verificación: test del endpoint por zona.
- [ ] 3.4 Selects encadenados tipo de especie → especie usando el endpoint de 019 o su variante pública; el tipo no se persiste. Verificación: test del endpoint por tipo y zona.
- [ ] 3.5 Página de confirmación `/emergencies/public/<pk>` (alias `/detail/<id>/`) con el contenido confirmado en 1.1. Verificación: test de render sin sesión.

## 4. Creación

- [ ] 4.1 Server action / ruta `POST` que valida el cuerpo y crea la emergencia con empresa del `slug`, `user_created` = usuario público, `status` `ON`; responde JSON si la petición es XHR y redirige a la confirmación si no. Verificación: tests de ambos modos.
- [ ] 4.2 Aplicar RK-e94bd5dbd6d7 (Bloque obligatorio cuando hay empresa) en el esquema de validación del formulario público, `lib/emergencies/public-form-schema.ts`, con el comentario `// RK-e94bd5dbd6d7`. Verificación: test enviando sin Bloque.
- [ ] 4.3 Aplicar RK-3ebeb972384f (Corredor Vial obligatorio cuando hay empresa) en el mismo esquema, con el comentario `// RK-3ebeb972384f`; validar además que el corredor pertenece a la zona elegida. Verificación: test sin corredor y con corredor de otra zona.
- [ ] 4.4 Componer y grabar `extra_category` como texto (formato confirmado en 1.1) en `lib/emergencies/extra-category.ts`. Verificación: test unitario del formato.
- [ ] 4.5 Por cada archivo, crear la imagen con el servicio de la 032 ligada a la emergencia y autor = usuario público. Verificación: test con dos archivos.

## 5. Verificación

- [ ] 5.1 Un test por cada `#### Scenario:` de `specs/emergencies-public-report/spec.md`, todos en verde.
- [ ] 5.2 `openspec validate 041-emergencies-public-report --strict` pasa; con el MCP de RNC conectado, `getRule` comprobado para RK-3ebeb972384f y RK-e94bd5dbd6d7.
