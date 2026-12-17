# Fauna 2.0 — Plan de Construcción (OpenSpec)

> **Este repositorio no contiene código de aplicación.** Es un **paquete de changes
> OpenSpec** — propuestas, specs de comportamiento, diseño y tareas — producido por
> ingeniería inversa de un sistema legado. Cualquier desarrollador, con **cualquier agente de
> AI coding** que OpenSpec soporte (Claude Code, Cursor, Codex, OpenCode, Kiro, Copilot…),
> construye la aplicación moderna aplicando las changes en orden.

---

## 1. De dónde viene esto

| | |
|---|---|
| **Sistema legado** | Ingeniería inversa: 32 pantalla(s), 48 entidad(es), 52 regla(s) de negocio extraída(s) |
| **Generado por** | Plataforma **RNC**: código legado → UIR (representación intermedia) → changes OpenSpec |
| **Stack objetivo** | Frontend **nextjs + shadcn/ui** · Backend **nextjs + prisma** · Base de datos **sqlite** · **docker-compose** |
| **SSO** | apagado |
| **Locale y formatos** | es-MX · fechas `DD/MM/YYYY` · moneda `COL` |
| **Formato** | [OpenSpec](https://github.com/Fission-AI/OpenSpec) schema spec-driven v1 — schema `spec-driven`. Probado con la CLI `@fission-ai/openspec` 1.16. |

En OpenSpec, `openspec/specs/` describe **cómo funciona el sistema hoy** y cada carpeta de
`openspec/changes/` propone **qué va a cambiar** — propuesta, specs delta (`ADDED Requirements`),
diseño y tareas. Como la app nueva aún no existe, `specs/` nace vacío: **cada change archivada
construye la verdad del sistema nuevo**. Las changes ya están escritas — derivadas del código
legado, no a mano. Tu agente ejecuta el build (`apply`); tú verificas y archivas.

---

## 2. Mapa del repositorio — lee en este orden

```
README.md                         ← estás aquí (el "cómo usar")
AGENTS.md                         ← instrucciones para cualquier agente de coding (bucle apply → verify → archive)
CLAUDE.md, .mcp.json, .claude/    ← Claude Code (Ruta B)
openspec/
├── config.yaml                   ← órdenes permanentes: idioma, stack, precedencia, reglas por artefacto
├── specs/                        ← vacío a propósito; crece con cada `openspec archive`
└── changes/                      ← el plan, en orden numérico
    ├── 001-project-foundation/   ← PRIMERA: scaffold, stack, convenciones, tablas de referencia
    ├── 002-main-configurations/ …← una change por entidad gestionada
    ├── 034-deployment/           ← ÚLTIMA: Dockerfiles, compose/manifests
    │   └── proposal.md · design.md · tasks.md · specs/<capability>/spec.md · .openspec.yaml
    └── archive/                  ← changes terminadas (`openspec archive` las mueve aquí)
```

**Cuando los documentos parezcan contradecirse**, la jerarquía es:
**1.** directivas del autor (*"follow VERBATIM"* en `openspec/config.yaml`) → **2.** configuración
explícita del canvas → **3.** decisiones derivadas → **4.** defaults. Nunca "arregles" una
directiva: lleva la intención del arquitecto.

---

## 3. El dominio en un minuto

| Entidad | Columnas | Papel | Change |
|---|---|---|---|
| `main_configuration` | 2 | Gestionada — CRUD completo en `/main_configurations` | `002-main-configurations` |
| `main_emergencytypes` | 7 | Gestionada — CRUD completo en `/main_emergencytypes` | `003-main-emergencytypes` |
| `main_country` | 3 | Gestionada — CRUD completo en `/main_countries` | `004-main-countries` |
| `main_state` | 5 | Gestionada — CRUD completo en `/main_states` | `005-main-states` |
| `main_city` | 7 | Gestionada — CRUD completo en `/main_cities` | `006-main-cities` |
| `maps_zonemap` | 21 | Gestionada — CRUD completo en `/maps_zonemaps` | `007-maps-zonemaps` |
| `maps_pointmap` | 17 | Gestionada — CRUD completo en `/maps_pointmaps` | `008-maps-pointmaps` |
| `maps_linemap` | 21 | Gestionada — CRUD completo en `/maps_linemaps` | `009-maps-linemaps` |
| `maps_road` | 4 | Gestionada — CRUD completo en `/maps_roads` | `010-maps-roads` |
| `files_video` | 10 | Gestionada — CRUD completo en `/files_videos` | `011-files-videos` |
| `activities_client` | 2 | Gestionada — CRUD completo en `/activities_clients` | `012-activities-clients` |
| `activities_project` | 3 | Gestionada — CRUD completo en `/activities_projects` | `013-activities-projects` |
| `activities_activitylist` | 5 | Gestionada — CRUD completo en `/activities_activitylists` | `014-activities-activitylists` |
| `activities_activity` | 11 | Gestionada — CRUD completo en `/activities_activities` | `015-activities-activities` |
| `activities_changelog` | 7 | Gestionada — CRUD completo en `/activities_changelogs` | `016-activities-changelogs` |
| `companies_company` | 32 | Gestionada — CRUD completo en `/companies_companies` | `017-companies-companies` |
| `companies_categorytype` | 1 | Gestionada — CRUD completo en `/companies_categorytypes` | `018-companies-categorytypes` |
| `companies_category` | 4 | Gestionada — CRUD completo en `/companies_categories` | `019-companies-categories` |
| `companies_incident` | 7 | Gestionada — CRUD completo en `/companies_incidents` | `020-companies-incidents` |
| `companies_excelconfig` | 2 | Gestionada — CRUD completo en `/companies_excelconfigs` | `021-companies-excelconfigs` |
| `notifications_notificationlog` | 8 | Gestionada — CRUD completo en `/notifications_notificationlogs` | `022-notifications-notificationlogs` |
| `notifications_notification` | 4 | Gestionada — CRUD completo en `/notifications_notifications` | `023-notifications-notifications` |
| `pecs_page` | 20 | Gestionada — CRUD completo en `/pecs_pages` | `024-pecs-pages` |
| `pecs_menu` | 2 | Gestionada — CRUD completo en `/pecs_menus` | `025-pecs-menus` |
| `pecs_menuitem` | 12 | Gestionada — CRUD completo en `/pecs_menuitems` | `026-pecs-menuitems` |
| `notifications2_device` | 3 | Gestionada — CRUD completo en `/notifications2_devices` | `027-notifications2-devices` |
| `users_user` | 14 | Gestionada — CRUD completo en `/users_users` | `028-users-users` |
| `users_note` | 4 | Gestionada — CRUD completo en `/users_notes` | `029-users-notes` |
| `zones_zone` | 1 | Gestionada — CRUD completo en `/zones_zones` | `030-zones-zones` |
| `zones_contact` | 9 | Gestionada — CRUD completo en `/zones_contacts` | `031-zones-contacts` |
| `emergencies_image` | 9 | Gestionada — CRUD completo en `/emergencies_images` | `032-emergencies-images` |
| `emergencies_emergency` | 64 | Gestionada — CRUD completo en `/emergencies_emergencies` | `033-emergencies-emergencies` |
| `activities_activitylist_assigned_to` | 2 | Referencia — solo lectura, sin pantalla propia | (API de solo lectura en la change de fundación) |
| `activities_activity_assigned_to` | 2 | Referencia — solo lectura, sin pantalla propia | (API de solo lectura en la change de fundación) |
| `activities_task` | 5 | Referencia — solo lectura, sin pantalla propia | (API de solo lectura en la change de fundación) |
| `companies_company_emergencies_allowed` | 2 | Referencia — solo lectura, sin pantalla propia | (API de solo lectura en la change de fundación) |
| `companies_company_extra_zones` | 2 | Referencia — solo lectura, sin pantalla propia | (API de solo lectura en la change de fundación) |
| `companies_company_extra_points` | 2 | Referencia — solo lectura, sin pantalla propia | (API de solo lectura en la change de fundación) |
| `companies_company_extra_lines` | 2 | Referencia — solo lectura, sin pantalla propia | (API de solo lectura en la change de fundación) |
| `companies_category_zones` | 2 | Referencia — solo lectura, sin pantalla propia | (API de solo lectura en la change de fundación) |
| `companies_incident_emergency_types` | 2 | Referencia — solo lectura, sin pantalla propia | (API de solo lectura en la change de fundación) |
| `companies_excelcolumnconfig` | 5 | Referencia — solo lectura, sin pantalla propia | (API de solo lectura en la change de fundación) |
| `notifications_notification_recipients` | 2 | Referencia — solo lectura, sin pantalla propia | (API de solo lectura en la change de fundación) |
| `notifications2_notificationlog` | 4 | Referencia — solo lectura, sin pantalla propia | (API de solo lectura en la change de fundación) |
| `notifications2_notification` | 4 | Referencia — solo lectura, sin pantalla propia | (API de solo lectura en la change de fundación) |
| `notifications2_notification_recipients` | 2 | Referencia — solo lectura, sin pantalla propia | (API de solo lectura en la change de fundación) |
| `users_user_companies` | 2 | Referencia — solo lectura, sin pantalla propia | (API de solo lectura en la change de fundación) |
| `emergencies_multiimage` | 1 | Referencia — solo lectura, sin pantalla propia | (API de solo lectura en la change de fundación) |

Cada regla de negocio tiene una **clave estable** `RK-…`(p. ej. `RK-ca4b6f59deb9`). Aparece en el texto del
requirement de la spec y en la tarea que lo implementa, e identifica la regla para siempre —
se puede rastrear hasta el código fuente original mediante el MCP de RNC.

---

## 4. Paso a paso

**Requisitos previos:** Node.js ≥ 22.12, git, Docker + Docker Compose, y un agente de AI coding soportado por
OpenSpec (Claude Code, Cursor, Codex, OpenCode, Kiro, GitHub Copilot, Gemini CLI…).

### 4.1 — Instala la CLI de OpenSpec

```bash
npm install -g @fission-ai/openspec@latest
openspec --version
```

Una vez por máquina. También existe `brew install openspec`.

### 4.2 — Conecta tu herramienta al proyecto

```bash
openspec init --tools claude
```

En la raíz de este repositorio. `openspec/config.yaml` **ya existe y se conserva**; `init` solo
genera los skills y comandos `/opsx:*` de la herramienta elegida (`--tools all` para todas,
`openspec init --help` lista los ids). Para cambiar de herramienta después: `openspec update`.

Herramientas ya previstas en este paquete (Ruta B): **Claude Code**.

### 4.3 — Valida el paquete

```bash
openspec validate --all --strict
openspec list --changes
```

Todo debe pasar **antes** de abrir el agente. `--strict` trata los avisos como errores — el nivel
para el que se escribió este paquete. Si algo falla, mira la sección 7.

### 4.4 — Aplica las changes, una a una, en orden

Abre tu herramienta en la raíz del repositorio y, para **cada** change en orden numérico:

1. **Aplicar** — `/opsx:apply` con el id de la change. El agente lee `proposal.md`, `design.md` y las specs,
   implementa `tasks.md` y marca cada tarea `- [x]` al terminar.
2. **Verificar** — lee el diff. Cada tarea `Enforce RK-…` necesita un comentario `// RK-…` en el
   punto del código donde rige la regla. Con el perfil expandido de OpenSpec
   (`openspec config profile`), `/opsx:verify` hace esa comprobación contra las specs.
3. **Archivar** — `/opsx:archive` con el id de la change. Las specs delta entran en `openspec/specs/`, que
   pasa a describir el sistema nuevo. Solo entonces empieza la siguiente change.

```
/opsx:apply 001-project-foundation
/opsx:archive 001-project-foundation
/opsx:apply 002-main-configurations
…
/opsx:archive 034-deployment
```

La grafía cambia según la herramienta: Claude Code y OpenCode usan `/opsx:apply`, Cursor y
Copilot `/opsx-apply`, Codex `$openspec-apply`. Sin skills, el prompt equivalente es:

> Lee `openspec/config.yaml` entero y trata el bloque `context` como instrucciones permanentes
> de esta sesión. Luego lee `AGENTS.md`. Aplica la change `openspec/changes/001-project-foundation`: lee
> `proposal.md`, `design.md` y `specs/`, implementa cada ítem de `tasks.md` en orden y marca
> `- [x]` al terminar. No inventes stack, entidad ni campo que no esté en los documentos. Al
> acabar, ejecuta `openspec validate --strict` y detente.

### 4.5 — (Recomendado) Conecta el MCP de RNC

Con el MCP conectado el agente comprueba cada `RK-…` contra la regla del legado (`getRule`) y lee
el código original de las reglas marcadas **NEEDS REVIEW** (`getSourceFile`) en vez de adivinar.
Ninguna credencial va al repositorio: exporta la URL de la API de RNC y el token generado en
Settings → MCP antes de abrir la herramienta:

```bash
export RNC_MCP_URL=https://<host-da-api-rnc>
export RNC_MCP_TOKEN=<token>
```

¿Renovaste el token? Actualiza `RNC_MCP_TOKEN` y reabre la herramienta — nada del repositorio cambia.

- **Claude Code** — abre con `claude`; el `.mcp.json` ya apunta al servidor `rnc`.

### 4.6 — Al final

```bash
cp .env.example .env
docker compose up --build
```

App en marcha: frontend nextjs, API nextjs, sqlite con volumen persistente.

### 4.7 — Después del build: evolucionar con OpenSpec

El repositorio queda en el flujo normal de OpenSpec. Para cualquier cambio nuevo: `/opsx:explore`
para investigar, `/opsx:propose` para crear la change (propuesta + specs delta + diseño +
tareas), `/opsx:apply` y `/opsx:archive`. Para alterar un requirement ya archivado, la change usa
`## MODIFIED Requirements` copiando el bloque entero. Las specs siguen siendo la verdad.

---

## 5. El protocolo de build

1. **Una change a la vez, en orden numérico. Archiva antes de empezar la siguiente.**
2. **Las specs son la fuente de verdad del comportamiento.** `proposal.md` explica el porqué,
   `design.md` el cómo; la spec dice el qué.
3. **`NEEDS REVIEW`** = regla ambigua en el fuente: implementa la interpretación más probable y
   deja `// TODO(review): RK-… <duda>`.
4. **Las tablas de referencia no reciben CRUD** — solo API de solo lectura + dropdown, como en el legado.
5. **"Comportamientos legados a confirmar"** (impresiones, conexiones, diálogos) listados en las
   propuestas **no son requirements** — portarlos o retirarlos es decisión de producto.
6. **Campos "a confirmar"** en `design.md` (columna de origen no rastreada): no derives la columna
   del nombre del campo; confirma el origen antes del schema.
7. **Relaciones probables** en el diseño de la fundación son sugerencias — confirma antes de crear FK.
8. **Nunca edites una spec para que el código pase.** Si la spec está mal, regístralo en
   `design.md` § Open Questions y detén la change.

---

## 6. Decisiones pendientes de este proyecto

Ninguna pendencia detectada automáticamente.

---

## 7. Problemas comunes

| Síntoma | Acción |
|---|---|
| `openspec validate` se queja de un heading o de `SHALL` | Los encabezados `## Purpose`, `## Requirements`, `### Requirement:`, `#### Scenario:`, `## ADDED Requirements` y las palabras `SHALL`/`WHEN`/`THEN` quedan en inglés; el resto es libre |
| `Duplicate requirement` al archivar | Dos requirements con el mismo nombre en la misma capability — renombra uno en la change |
| El agente resumió y saltó reglas | Una change a la vez; pídele recitar las `RK-…` de `tasks.md` antes de codificar |
| El agente inventó pantalla/campo | Señala la sección 5 y el `context` de `openspec/config.yaml`; pide un diff contra la spec |
| El agente creó columna para un campo *a confirmar* | `design.md` § Open Questions: confirma el origen antes del schema |
| Quieres cambiar un requirement ya archivado | Nueva change con `## MODIFIED Requirements` (bloque entero), nunca editar `openspec/specs/` a mano |
| Duda sobre una regla | Busca la `RK-…` en la spec (condición + campos) o `getRule` por el MCP |

---

*Generado por la plataforma RNC. Formato: OpenSpec (https://github.com/Fission-AI/OpenSpec).
Para regenerar, usa el workspace de origen en RNC — este paquete sobrescribe `openspec/changes/`
y nunca `openspec/specs/` ni el código ya construido.*
