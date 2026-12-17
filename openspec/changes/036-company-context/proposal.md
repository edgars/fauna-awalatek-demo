# Contexto de empresa activa

## Why

El legado es multiempresa: toda pantalla web trabaja sobre la empresa seleccionada en la sesión
(`main/context_processors.py` `companies_info`), que el usuario cambia con el selector de la barra
lateral (`companies/views.py` `select_company` y `set_company_session`) y que la ruta pública
`/public/<slug>/<id>` fija (`main/middleware.py` `SetCompanySessionMiddleware`). El paquete no tiene
nada de esto y sus listas son globales (informes g1 L-05, g2 "Empresa selecionada na sessão", g4
"empresa selecionada na sessão filtra tudo").

## What Changes

- Empresa activa por navegador en cookie firmada; por defecto, la primera empresa del usuario.
- `POST /companies/set_company` (cambia la empresa y vuelve a la página de origen o al dashboard) y
  `POST /companies/set_company-session` (cambia la empresa y responde `200`).
- Selector de empresa en el menú con las empresas del usuario.
- Marca de la empresa activa en el menú: `logo`, `sidebarBackground`, `textColor` y rótulo
  "{eventName}s" (o "Emergencias") del ítem de emergencias.
- Middleware de `/public/<slug>/<id>` que fija la empresa activa.
- Centro del mapa por defecto 4.145152 / -73.613312, zoom 6, cuando la empresa no tiene zona (el
  centroide de la zona lo añade 037).
- Helper `requireActiveCompany()` que toda pantalla y API operativa usa para filtrar por la empresa activa.

## Capabilities

### New Capabilities

- `company-context`: empresa activa, selector, marca en el menú, centro del mapa y filtro de las pantallas operativas.

### Modified Capabilities

_none_

## Impact

- Depende de: 017-companies-companies, 028-users-users (M2M `users_user_companies`), 035-auth-and-access.
  El centroide de la zona depende de 037-companies-company-maps; hasta entonces se usa el centro por defecto.
- Código: `lib/company-context.ts`, `middleware.ts` (rama `/public/...`), `app/companies/set_company/route.ts`,
  `app/companies/set_company-session/route.ts`, componente `CompanySwitcher` y cabecera del `sidebar`.
- Las changes de pantallas operativas (dashboard, geovisor, 033 emergencias, 012-015 actividades) llaman a
  `requireActiveCompany()`; esta change no las implementa.
- Fuera de alcance: caché de 15 min del contexto y `ClearCacheMiddleware` (`?nocache=true`), que en el
  legado solo existían por la caché de Django; el ítem "Registrar" y el resto de la navegación (D-06); la
  página pública `/public/<slug>/<id>` en sí (041).
