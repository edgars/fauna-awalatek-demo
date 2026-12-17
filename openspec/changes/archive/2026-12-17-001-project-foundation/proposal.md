# Fundación del proyecto — Fauna 2.0

Depende de: — (primera change; corre sola).

## Why

El sistema legado (Django "Chilasi") se reconstruirá en el stack del canvas de RNC. Antes de cualquier
entidad, el repositorio necesita el scaffold, el layout común y las convenciones de API, de UI, de
formato y de geometría que todas las changes siguientes asumen. Esta change existe para que las changes
de entidad sean solo dominio.

## What Changes

- Scaffold de una sola aplicación Next.js (pantallas y API en el mismo proceso) con shadcn/ui y Prisma
  sobre sqlite, en la estructura de `design.md`.
- Base de datos sqlite con migraciones versionadas de Prisma aplicadas al arrancar; esta change no crea
  ninguna tabla de dominio (cada change crea las suyas).
- Layout común (`app-shell`): barra lateral agrupada con la marca, migas de pan, título de la página con
  una acción principal a la derecha, y los componentes compartidos de lista, formulario y estados
  (cargando, vacío, error, sin permiso). Registro de navegación donde cada change añade su ítem; los
  grupos y el orden siguen el menú del legado (D-06).
- Convenciones de la API web: `/api/<modulo>_<entidad>` con lista paginada, alta, consulta, edición
  parcial (`PATCH`, D-001-01) y baja solo donde la change lo declare; error de validación `400` con la
  forma del legado (`{"<campo>": ["<mensaje>"]}`); escritura solo con `Origin` propio y el tipo de
  contenido correcto.
- Mapa de los componentes genéricos de los `design.md` (`input`, `lookup`, `toggle`, `date`, …) a
  shadcn/ui.
- Configuración por entorno documentada en `.env.example`; `Dockerfile` y `docker-compose.yml` mínimos
  con un solo servicio `app` y volumen para el sqlite (D-23).
- Locale es-MX (diretiva del autor): fechas `DD/MM/YYYY`, fecha-hora `DD/MM/YYYY HH:mm` en el huso
  America/Bogota (D-08), moneda `COL`; formateadores y campo de fecha compartidos.
- Geometría como GeoJSON en texto (SRID 4326) y módulo `lib/geo` con `@turf/turf` para
  punto-en-polígono, distancia en metros y centroide (D-07).

## Capabilities

### New Capabilities

- `app-shell`: layout y navegación, convenciones de API y de componentes, configuración por entorno y
  geometría compartida.
- `locale-and-formats`: locale, huso horario, formatos de fecha, fecha-hora, número y moneda, y el campo
  de fecha que usan los formularios.

### Modified Capabilities

_none_

## Out of scope

- Ninguna tabla, pantalla ni regla de negocio de dominio: llegan con las changes de entidad. Las tablas
  M2M y entidades que el paquete ponía aquí como "de referencia" van a la change dueña (A-09).
- Login, sesión, guardas y JWT: 035-auth-and-access (D-04, D-05). La 001 deja el estado "sin permiso" y
  los grupos de rutas donde la 035 pone las guardas.
- Empresa activa, selector de empresa y colores/logo de la empresa en la barra lateral: 036 (A-08).
- Ítems de menú concretos (Dashboard, Geovisor, "{event_name}s", Registrar, Salir y los catastros de
  "Administración"): cada uno lo añade la change que crea la pantalla.
- "Reportes", "Products", "Configuración" y "Perfil" del menú legado: eran marcadores ocultos o enlaces
  `#` sin pantalla; no se crean.
- Máscaras de documento o código postal y servicios de dirección (ViaCEP, IBGE): el legado no tiene
  ningún campo de ese tipo.
- Despliegue de producción: 034-deployment.
- Las reglas que el paquete listaba como "Pendientes — reglas sin lugar" están en sus changes dueñas
  (A-03): 013, 015, 017, 023, 028, 030, 033, 035, 038, 044.

## Impact

- Repositorio nuevo; ningún código existe antes de esta change.
- Toda change siguiente reutiliza el layout, el registro de navegación, el contrato de API, el mapa de
  componentes, los formateadores y `lib/geo` fijados aquí.
