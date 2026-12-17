# Design

## Context

Evidencia del legado (informes g1 L-05, g2 lacunas, g4 "empresa selecionada na sessão" y navegación):

- `main/context_processors.py` `companies_info`: empresa activa = `selected_company_id` de la sesión o la
  primera empresa del usuario; lista de empresas del usuario para el selector; centro del mapa = centroide
  de la zona de la empresa o `DEFAULT_LATITUDE` 4.145152 / `DEFAULT_LONGITUDE` -73.613312 / zoom 6;
  caché 15 min.
- `companies/views.py`: `select_company` (POST `set_company/`, graba `selected_company_id`, limpia la caché
  `selected_company_{user}`, vuelve al referer o al dashboard) y `set_company_session` (POST
  `set_company-session/`, responde 200).
- `main/middleware.py` `SetCompanySessionMiddleware`: la ruta `/public/<slug>/<id>` graba la empresa en la sesión.
- `main/templates/includes/sidebar.html`: logo, `sidebar_background` y `text_color` de la empresa
  seleccionada; selector de empresa (POST `select-company`, empresas del usuario); ítem "{event_name}s"
  (o "Emergencias").
- `main/views.py`: dashboard, geovisor y emergencias filtran por la empresa activa; el geovisor centra en
  el centroide de la zona con zoom 13 (informe g1 L-02).

### Elementos de la interfaz

| Elemento | Origen (columna de `companies_company`) | Componente | Comportamiento |
|---|---|---|---|
| Logo de la cabecera del menú | `logo` | imagen | sin logo: nombre de la empresa |
| Fondo del menú | `sidebarBackground` | estilo del `sidebar` | sin valor: fondo por defecto del tema |
| Color del texto del menú | `textColor` | estilo del `sidebar` | sin valor: color por defecto del tema |
| Rótulo del ítem de emergencias | `eventName` | texto del ítem | "{eventName}s"; sin valor: "Emergencias" |
| Selector de empresa | empresas del usuario (`users_user_companies`) | `select` / `dropdown-menu` | al elegir, POST a `/companies/set_company` |

## Goals / Non-Goals

**Goals:**
- Un único punto (`lib/company-context.ts`) que resuelve empresa activa, lista de empresas y centro del mapa.
- Toda pantalla operativa filtrada por la empresa activa a través de `requireActiveCompany()`.

**Non-Goals:**
- Caché del contexto y `?nocache=true`.
- Navegación completa e ítem "Registrar" (D-06 / 041).
- Centroide de la zona (037).

## Decisions

- **Cookie firmada en lugar de sesión de servidor** — la empresa activa vive en la cookie `company_id`
  (HMAC con `AUTH_SECRET`, `httpOnly`, `sameSite=lax`), porque en el legado la sesión de Django existe
  también para visitantes anónimos y el middleware de `/public/<slug>/<id>` la fija sin login. El logout
  de 035 borra también esta cookie (equivale a `session.flush()`).
- **Empresa por defecto** — sin cookie, o con una empresa que no está entre las del usuario, se usa la
  primera empresa del usuario por `id` ascendente. Validar la pertenencia es una protección añadida
  (`// TODO(review)` en `resolveActiveCompany`; ver Open Questions).
- **`set_company` valida pertenencia** — solo acepta una empresa del usuario; otra: `403` sin cambio.
  Tras grabar, redirige al `Referer` del mismo origen o a `/`.
- **D-07: centro del mapa** — `getMapCenter(company)` devuelve `{ lat: 4.145152, lng: -73.613312, zoom: 6 }`
  cuando la empresa no tiene zona; 037 añade la rama del centroide (`@turf/turf`, zoom 13). En esta change
  la empresa nunca tiene zona porque `companies_company.zoneId` aún no existe (D-03).
- **D-06** — esta change solo aporta el selector y la marca a la cabecera del menú; la lista de ítems es de
  la navegación.
- **Sin empresa** — un usuario sin empresas obtiene `activeCompany = null`; `requireActiveCompany()` devuelve
  `null` y las pantallas operativas muestran lista vacía.

## Risks / Trade-offs

- [Ruta `/public/<slug>/<id>`: el significado de `<id>` no está en los informes] → se trata como id de
  empresa con `// TODO(review)`; la Preparar lo confirma.
- [La validación de pertenencia difiere del legado si este no la hacía] → registrado en Open Questions.
- [Sin caché] → una consulta por petición; aceptable con sqlite local.

## Open Questions

- Preparar: leer `main/middleware.py` (MCP `getSourceFile`) y confirmar qué es `<id>` en `/public/<slug>/<id>`
  (id de empresa, de emergencia u otro) y si el middleware comprueba que `<slug>` corresponde a la empresa.
- Preparar: leer `companies/views.py` y confirmar el nombre del parámetro POST de `select_company` y
  `set_company_session`, el prefijo de URL (`/companies/set_company/`) y si valida que la empresa sea del usuario.
- Preparar: leer `main/context_processors.py` y confirmar el orden de "la primera empresa del usuario" y qué
  pasa si el usuario no tiene empresas.
- Preparar: leer `main/templates/includes/sidebar.html` para el comportamiento exacto cuando faltan `logo`,
  `sidebar_background` o `text_color`.
