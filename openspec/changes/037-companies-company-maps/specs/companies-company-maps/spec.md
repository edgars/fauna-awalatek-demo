# Spec Delta

## Purpose

Vínculo empresa ↔ mapas: la aplicación SHALL guardar la zona de cada empresa y sus zonas, puntos y líneas
extra como el legado (`companies/models.py`, `companies/admin.py`) y usar la zona para centrar el mapa.

## ADDED Requirements

### Requirement: Zona de la empresa
La empresa SHALL poder tener una zona opcional de `maps_zonemap` en `companies_company.zoneId`, y al borrar esa zona el sistema MUST dejar `zoneId` en nulo sin borrar la empresa.

#### Scenario: Asignar zona
- **WHEN** el operador elige una zona en el grupo "Mapa y Zonas" y guarda la empresa
- **THEN** `zoneId` guarda el id de la zona y al reabrir el formulario aparece seleccionada

#### Scenario: Borrar la zona asignada
- **GIVEN** una empresa con la zona Z
- **WHEN** se borra la zona Z
- **THEN** la empresa sigue existiendo con `zoneId` nulo

### Requirement: Zonas, puntos y líneas extra
La empresa SHALL poder relacionarse con varias zonas (`companies_company_extra_zones`), puntos (`companies_company_extra_points`) y líneas (`companies_company_extra_lines`) elegidos con multiselects, todos opcionales, y guardar la empresa MUST reemplazar las relaciones por las elegidas.

#### Scenario: Guardar extras
- **WHEN** el operador elige dos zonas, un punto y tres líneas y guarda
- **THEN** existen exactamente esas filas en las tres tablas para la empresa

#### Scenario: Quitar un extra
- **GIVEN** una empresa con las líneas L1 y L2 como extra
- **WHEN** el operador deja solo L1 y guarda
- **THEN** solo queda la fila de L1

### Requirement: Grupo "Mapa y Zonas" en el formulario de empresa
El formulario de empresa SHALL mostrar el grupo "Mapa y Zonas" con, en este orden, la zona (select que muestra "nombre, empresa"), las zonas extra, los puntos extra y las líneas extra, entre los grupos "Imágenes y Wiki" y "Opciones de Emergencia".

#### Scenario: Ver el grupo
- **WHEN** el operador abre el formulario de una empresa
- **THEN** ve el grupo "Mapa y Zonas" con los cuatro campos en ese orden

### Requirement: API de empresa con campos de mapa
La API de empresa SHALL devolver y aceptar `zoneId`, `extraZones`, `extraPoints` y `extraLines` (listas de ids) y MUST rechazar con `400` un id que no exista.

#### Scenario: Id inexistente
- **WHEN** se envía `extraPoints` con un id que no existe en `maps_pointmap`
- **THEN** la respuesta es `400` con el mensaje del campo y nada se graba

### Requirement: Centro del mapa en la zona de la empresa
Cuando la empresa activa tiene zona, el centro del mapa SHALL ser el centroide de su geometría con zoom 13; sin zona MUST seguir siendo 4.145152, -73.613312, zoom 6.

#### Scenario: Empresa con zona
- **GIVEN** la empresa activa tiene una zona cuyo polígono es el cuadrado de (0,0) a (2,2)
- **WHEN** una pantalla pide el centro del mapa
- **THEN** recibe latitud 1, longitud 1, zoom 13

#### Scenario: Empresa sin zona
- **GIVEN** la empresa activa tiene `zoneId` nulo
- **WHEN** una pantalla pide el centro del mapa
- **THEN** recibe 4.145152, -73.613312, zoom 6
