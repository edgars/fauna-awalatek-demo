# Gestión de FilesVideos

## Why

El sistema legado mantiene FilesVideos en la pantalla "Files Videos" sobre la tabla `files_video` (7 campo(s)). La
aplicación moderna debe preservar ese registro — listar, crear, editar y eliminar — con las
reglas de negocio que el legado aplica, citadas por la clave `RK-…`.

## What Changes

- Rutas `/files_videos`, `/files_videos/new`, `/files_videos/[id]/edit` y API `/api/files_videos`.
- 1 requirement(s) de negocio del legado.
- 1 lookup(s) hacia otras entidades.

## Capabilities

### New Capabilities

- `files-videos`: registro de FilesVideos: lista, formularios, eliminación y reglas de negocio

### Modified Capabilities

_none_

## Impact

- Tabla `files_video` (migración propia).
- API `/api/files_videos` y páginas de lista/formulario.
- Depende de la change de fundación.
