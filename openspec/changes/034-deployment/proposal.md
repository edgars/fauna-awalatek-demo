# Deployment — docker-compose

## Why

Con todas las entidades construidas, la aplicación debe arrancar de forma reproducible fuera de
la máquina del desarrollador, con el modelo de deployment elegido en el canvas (docker-compose).

## What Changes

- `docker-compose.yml` en la raíz: un servicio por componente — frontend (`web`), backend (`api`), base de datos (`db`, sqlite).
- Puertos según el canvas (frontend 3000, API 5000 por defecto); una directiva de puerto vence.
- Volumen nombrado para la base de datos; los servicios se referencian por nombre, nunca `localhost`.
- Dockerfiles multi-stage; la imagen de producción ejecuta la app construida, no un dev server.
- Secretos y connection strings solo vía `.env`.

## Capabilities

### New Capabilities

- `deployment`: arranque reproducible de la aplicación completa

### Modified Capabilities

_none_

## Impact

- Última change: depende de que todas las anteriores estén archivadas.
- Los datos persisten entre reinicios (volumen nombrado del compose).
