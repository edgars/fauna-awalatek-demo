# Gestión de ZonesContacts

## Why

El sistema legado mantiene ZonesContacts en la pantalla "Zones Contacts" sobre la tabla `zones_contact` (9 campo(s)). La
aplicación moderna debe preservar ese registro — listar, crear, editar y eliminar — con las
reglas de negocio que el legado aplica, citadas por la clave `RK-…`.

## What Changes

- Rutas `/zones_contacts`, `/zones_contacts/new`, `/zones_contacts/[id]/edit` y API `/api/zones_contacts`.
- 0 requirement(s) de negocio del legado.
- 2 lookup(s) hacia otras entidades.

## Capabilities

### New Capabilities

- `zones-contacts`: registro de ZonesContacts: lista, formularios, eliminación y reglas de negocio

### Modified Capabilities

_none_

## Impact

- Tabla `zones_contact` (migración propia).
- API `/api/zones_contacts` y páginas de lista/formulario.
- Depende de la change de fundación.
