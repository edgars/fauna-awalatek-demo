# Spec Delta

## Purpose

Dashboard: la aplicación SHALL mostrar en la página inicial `/` los totales de emergencias de la empresa activa, con filtros por tipo, bloque y fechas, como `main/views.py` `dashboard` del legado.

## ADDED Requirements

### Requirement: Página inicial con acceso controlado
El sistema SHALL servir el Dashboard en `/` como primer ítem del menú, solo para usuarios con sesión web y acceso operativo (D-05); sin sesión MUST redirigir al login.

#### Scenario: Sin sesión
- **WHEN** un visitante sin sesión abre `/`
- **THEN** es redirigido al login

#### Scenario: Administrador de empresa
- **WHEN** un usuario del grupo "Administrador de Empresa" abre `/`
- **THEN** ve el Dashboard de su empresa activa

### Requirement: Datos solo de la empresa activa
El Dashboard SHALL calcular todos los totales solo con las emergencias de la empresa activa de la sesión (036).

#### Scenario: Cambiar de empresa
- **GIVEN** la empresa Alfa con 3 emergencias y la empresa Beta con 5
- **WHEN** el usuario cambia la empresa activa de Alfa a Beta
- **THEN** el total del Dashboard pasa de 3 a 5

### Requirement: Filtros del Dashboard
El Dashboard SHALL ofrecer los filtros tipo de emergencia (solo los tipos permitidos de la empresa activa), Bloque (zonas de la empresa activa), Fecha de Inicio y Fecha de Fin aplicados sobre `start_time`, y todos los totales MUST recalcularse con los filtros.

#### Scenario: Opciones de tipo limitadas
- **WHEN** el usuario abre el filtro de tipo
- **THEN** solo ve los tipos de `emergencies_allowed` de la empresa activa

#### Scenario: Filtrar por fechas
- **GIVEN** emergencias con `start_time` en 01/03/2026, 15/03/2026 y 02/04/2026
- **WHEN** el usuario filtra Fecha de Inicio 01/03/2026 y Fecha de Fin 31/03/2026
- **THEN** los totales cuentan solo las dos emergencias de marzo

#### Scenario: Filtrar por Bloque
- **WHEN** el usuario elige un Bloque
- **THEN** los totales cuentan solo las emergencias cuya zona del incidente es ese Bloque

### Requirement: Totales por nivel, estado y fuente
El Dashboard SHALL mostrar la cantidad de emergencias por nivel (Bajo, Medio, Alto, Critico, Catastrófico), por estado (Activa, Inactiva, Eliminada) y por fuente (Comunidad, Personal Vinculado al Proyecto, Personal de la Compañía con el alias de la empresa cuando exista).

#### Scenario: Conteo por estado
- **GIVEN** 2 emergencias ON y 1 OFF en la empresa activa
- **WHEN** el usuario abre el Dashboard sin filtros
- **THEN** ve Activa 2, Inactiva 1, Eliminada 0

### Requirement: Totales por tipo y por corredor con porcentaje
El Dashboard SHALL mostrar la cantidad y el porcentaje sobre el total filtrado por tipo de emergencia y por corredor vial.

#### Scenario: Porcentaje por tipo
- **GIVEN** 4 emergencias filtradas, 3 del tipo "Atropello" y 1 del tipo "Avistamiento"
- **WHEN** el usuario abre el Dashboard
- **THEN** ve Atropello 3 (75%) y Avistamiento 1 (25%)

### Requirement: Totales por mes
El Dashboard SHALL mostrar la cantidad de emergencias por mes de `start_time`, calculado en America/Bogota (D-08).

#### Scenario: Emergencia en el cambio de mes
- **GIVEN** una emergencia con `start_time` 01/04/2026 03:00 UTC (31/03/2026 22:00 en Bogotá)
- **WHEN** el usuario abre el Dashboard
- **THEN** la emergencia cuenta en marzo de 2026

### Requirement: Últimas 5 emergencias
El Dashboard SHALL listar las 5 emergencias más recientes por `start_time` de la empresa activa que cumplen los filtros.

#### Scenario: Más de cinco emergencias
- **GIVEN** 7 emergencias en la empresa activa
- **WHEN** el usuario abre el Dashboard
- **THEN** ve las 5 de `start_time` más reciente, en orden descendente

#### Scenario: Sin emergencias
- **WHEN** la empresa activa no tiene emergencias que cumplan los filtros
- **THEN** los totales muestran 0 y la lista de últimas emergencias muestra el estado vacío
