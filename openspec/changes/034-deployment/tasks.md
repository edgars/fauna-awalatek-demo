# Tasks

## 1. Imágenes

- [ ] 1.1 Dockerfile multi-stage para el frontend y para el backend; `docker build` de cada uno pasa.

## 2. Orquestación

- [ ] 2.1 `docker-compose.yml` con los servicios de `proposal.md`, volumen de la base de datos y `.env`; `docker compose up --build` arranca todo.
- [ ] 2.2 `.env.example` cubre toda variable usada por los servicios; ningún secreto en las imágenes.

## 3. Verificación

- [ ] 3.1 Smoke test en el entorno arrancado: abrir cada entidad de la navegación y crear un registro.
- [ ] 3.2 `openspec validate --all --strict` pasa; archivar esta change cierra el build.
