# Gestión de EmergenciesEmergencies

## Why

El sistema legado mantiene EmergenciesEmergencies en la pantalla "Emergencies Emergencies" sobre la tabla `emergencies_emergency` (64 campo(s)). La
aplicación moderna debe preservar ese registro — listar, crear, editar y eliminar — con las
reglas de negocio que el legado aplica, citadas por la clave `RK-…`.

## What Changes

- Rutas `/emergencies_emergencies`, `/emergencies_emergencies/new`, `/emergencies_emergencies/[id]/edit` y API `/api/emergencies_emergencies`.
- 5 requirement(s) de negocio del legado, 2 marcado(s) **NEEDS REVIEW**.
- 11 lookup(s) hacia otras entidades.

## Capabilities

### New Capabilities

- `emergencies-emergencies`: registro de EmergenciesEmergencies: lista, formularios, eliminación y reglas de negocio

### Modified Capabilities

_none_

## Impact

- Tabla `emergencies_emergency` (migración propia).
- API `/api/emergencies_emergencies` y páginas de lista/formulario.
- Depende de la change de fundación.
