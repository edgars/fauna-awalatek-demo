# Spec Delta

## Purpose

Arranque de la aplicación Fauna 2.0 como un todo, con docker-compose: datos persistentes y configuración solo por entorno.

## ADDED Requirements

### Requirement: Arrancar el stack completo
El sistema SHALL arrancar frontend, API y base de datos con un único comando (`docker compose up --build`) y SHALL mantener los datos entre reinicios.

#### Scenario: Primer arranque
- **WHEN** el operador ejecuta `docker compose up --build` con un `.env` relleno
- **THEN** el frontend responde en el puerto configurado, la API responde `/api` y un registro creado sobrevive a un reinicio

### Requirement: Sin secretos en la imagen
Las imágenes SHALL NOT contener secretos ni connection strings; todo SHALL venir del entorno en tiempo de ejecución.

#### Scenario: Inspeccionar la imagen
- **WHEN** se inspeccionan las capas de la imagen
- **THEN** ningún valor de `.env` aparece en ellas

