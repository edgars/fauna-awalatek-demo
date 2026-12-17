# Fundación del proyecto — Fauna 2.0

## Why

El sistema legado se reconstruirá en un stack moderno. Antes de cualquier entidad, el
repositorio necesita el scaffold, las convenciones de API y UI que todas las changes siguientes
asumen y las tablas de referencia que las pantallas usan como dropdown. Esta change existe para
que las changes de entidad sean solo dominio.

## What Changes

- Scaffold del frontend (nextjs + shadcn/ui) y del backend (nextjs) con prisma, en la estructura de `design.md`.
- Base de datos sqlite: migraciones versionadas, una por change.
- Convenciones: REST en `/api/<entidad>`, paginación, contrato de error de validación.
- Navegación principal listando cada entidad gestionada.
- Tablas de referencia (`activities_activitylist_assigned_to`, `activities_activity_assigned_to`, `activities_task`, `companies_company_emergencies_allowed`, `companies_company_extra_zones`, `companies_company_extra_points`, `companies_company_extra_lines`, `companies_category_zones`, `companies_incident_emergency_types`, `companies_excelcolumnconfig`, `notifications_notification_recipients`, `notifications2_notificationlog`, `notifications2_notification`, `notifications2_notification_recipients`, `users_user_companies`, `emergencies_multiimage`) con API de solo lectura — sin pantalla de edición.
- Variables de entorno documentadas en `.env.example`.
- Locale es-MX: fechas `DD/MM/YYYY`, símbolo de moneda `COL`; máscaras de entrada y servicios de dirección según `design.md` § Máscaras de campo y servicios.

## Capabilities

### New Capabilities

- `app-shell`: navegación, convenciones de API, configuración y datos de referencia
- `locale-and-formats`: locale, formatos de fecha y moneda, máscaras de entrada y los servicios de dirección que usan los formularios

### Modified Capabilities

_none_

## Impact

- Repositorio nuevo; ningún código existe antes de esta change.
- Toda change siguiente depende de las convenciones fijadas aquí.

## Pendientes — reglas sin lugar en este build

Reglas extraídas del legado que no nombran tabla, modelo ni columna de este build. Cada una indica el motivo. Quedan registradas para decisión de producto; ningún change las implementa.

- `RK-92b568055324` Invalid credentials — el modelo `serializers` no está en este build
- `RK-d86c9b8f4409` Account is not active yet. — el modelo `serializers` no está en este build
- `RK-cadf2748d6bb` Invalid operation — el modelo `serializers` no está en este build
- `RK-5981af974822` Passwords don't match. — el modelo `serializers` no está en este build
- `RK-d4ed04e09be7` Verification link has expired — el modelo `serializers` no está en este build
- `RK-e67e9b592d44` Invalid token — el modelo `serializers` no está en este build
- `RK-b4230d8bfe1d` Invalid token — el modelo `serializers` no está en este build
- `RK-039f74535fdb` Un proyecto no puede pertenecer a un cliente y a una compañía al mismo tiempo. — el modelo `models` no está en este build
- `RK-d559973ea438` Un proyecto debe pertenecer a un cliente o a una compañía. — el modelo `models` no está en este build
- `RK-2b01ba833c67` Store old values (before save of Tarea) — el modelo `models` no está en este build
- `RK-191d17fe1aa3` Log changes (after save of Tarea) — el modelo `models` no está en este build
- `RK-986c9c7f8e97` Slug must be unique — el modelo `models` no está en este build
- `RK-7e6fa25fe9b9` Slug is derived on save when NOT slug — el modelo `models` no está en este build
- `RK-19f5f47ab7fa`, `RK-2dea2db73161` Update company timestamp (after save of any record) — el modelo `models` no está en este build
- `RK-f18cbc2a94e7`, `RK-0d3dbce2d83f` Send push to recipients first time (after relation change of any record) — el modelo `models` no está en este build
- `RK-41e4971eabe4` Correo Electrónico must be unique — el modelo `models` no está en este build
- `RK-523ee63a032a` Notify user assigned to company (after relation change of any record) — el modelo `signals` no está en este build
- `RK-44f00407de5a` No tienes acceso a esta sección. — el modelo `views` no está en este build
- `RK-ec0f561f4dbd` Usuario o contraseña inválidos. — el modelo `views` no está en este build
- `RK-7027b13485ca` The combination name must be unique — el modelo `models` no está en este build
- `RK-3ebeb972384f` Corredor Vial is required when company — el modelo `forms` no está en este build
- `RK-e94bd5dbd6d7` Zona del Incidente is required when company — el modelo `forms` no está en este build
- `RK-290699b827e7` Latitud y longitud son obligatorias. — el modelo `serializers` no está en este build
- `RK-1076a72b3148` La compañía es obligatoria. — el modelo `serializers` no está en este build
- `RK-4849c09b7399` La emergencia está fuera de la zona de cobertura de la compañía. — el modelo `serializers` no está en este build
