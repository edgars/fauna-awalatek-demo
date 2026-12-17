# Spec Delta

## Purpose

Geovisor: la aplicación SHALL mostrar en `/geo-viewer/` un mapa con las emergencias activas, las líneas extra y las zonas visibles de la empresa activa, sobre fondo satelital de Mapbox, como `main/views.py` `geo_viewer` del legado.

## ADDED Requirements

### Requirement: Página del Geovisor con acceso controlado
El sistema SHALL servir el Geovisor en `/geo-viewer/` como ítem "Geovisor" del menú, solo para usuarios con sesión web y acceso operativo (D-05); sin sesión MUST redirigir al login.

#### Scenario: Sin sesión
- **WHEN** un visitante sin sesión abre `/geo-viewer/`
- **THEN** es redirigido al login

#### Scenario: Usuario autorizado
- **WHEN** un usuario del grupo "Administrador de Empresa" abre "Geovisor" en el menú
- **THEN** ve el mapa de su empresa activa

### Requirement: Centro inicial del mapa
El mapa SHALL abrirse centrado en el centroide de la zona de la empresa activa con zoom 13, o, si la empresa no tiene zona, en latitud 4.145152 y longitud -73.613312 con zoom 6.

#### Scenario: Empresa con zona
- **WHEN** la empresa activa tiene zona asignada y el usuario abre el Geovisor
- **THEN** el mapa se centra en el centroide de esa zona con zoom 13

#### Scenario: Empresa sin zona
- **WHEN** la empresa activa no tiene zona y el usuario abre el Geovisor
- **THEN** el mapa se centra en 4.145152, -73.613312 con zoom 6

### Requirement: Emergencias activas en el mapa
El Geovisor SHALL dibujar solo las emergencias de la empresa activa con estado Activa (ON), con el marcador del tipo de emergencia o, si el tipo no tiene archivo de marcador, el marcador por defecto de su color; al pulsar un marcador MUST abrir un modal con descripción, fecha de inicio, fecha de fin y carrusel de imágenes de la emergencia.

#### Scenario: Solo emergencias activas
- **GIVEN** en la empresa activa una emergencia ON, una OFF y una Eliminada
- **WHEN** el usuario abre el Geovisor
- **THEN** el mapa muestra un único marcador, el de la emergencia ON

#### Scenario: Modal de la emergencia
- **WHEN** el usuario pulsa el marcador de una emergencia con dos imágenes
- **THEN** se abre un modal con descripción, inicio, fin y un carrusel con las dos imágenes

#### Scenario: Marcador por defecto
- **WHEN** el tipo de la emergencia no tiene archivo de marcador y su color es "green"
- **THEN** el marcador usa la imagen por defecto del color "green"

### Requirement: Zonas y líneas de la empresa
El Geovisor SHALL dibujar las zonas de la empresa activa con "Mostrar en el mapa" usando su color de borde, color de fondo y opacidad, con un tooltip con el nombre y un botón por zona que encuadra el mapa en ella, y SHALL dibujar las líneas extra de la empresa activa con su color.

#### Scenario: Zona visible
- **GIVEN** una zona de la empresa con "Mostrar en el mapa" y otra sin él
- **WHEN** el usuario abre el Geovisor
- **THEN** solo la primera se dibuja, con sus colores y opacidad, y tiene botón de encuadre

#### Scenario: Encuadrar una zona
- **WHEN** el usuario pulsa el botón de una zona
- **THEN** el mapa ajusta la vista a los límites de esa zona

#### Scenario: Datos de otra empresa
- **WHEN** otra empresa tiene zonas, líneas y emergencias activas
- **THEN** ninguna de ellas aparece en el Geovisor de la empresa activa

### Requirement: Token de Mapbox solo por entorno
El fondo satelital SHALL usar el token de la variable de entorno `MAPBOX_TOKEN` leída en tiempo de ejecución; el código y el build MUST NOT contener un token de Mapbox, y el token del legado MUST NOT copiarse. Sin `MAPBOX_TOKEN`, el mapa SHALL mostrarse sin fondo y con el aviso "Fondo satelital no disponible: falta MAPBOX_TOKEN".

#### Scenario: Token configurado
- **WHEN** `MAPBOX_TOKEN` está definida y el usuario abre el Geovisor
- **THEN** el fondo satelital de Mapbox se carga con ese token

#### Scenario: Sin token
- **WHEN** `MAPBOX_TOKEN` no está definida
- **THEN** el mapa muestra las capas sin fondo y el aviso de token faltante

#### Scenario: Ningún token en el repositorio
- **WHEN** se busca un token `pk.` de Mapbox en el código fuente y en el build
- **THEN** no se encuentra ninguno
