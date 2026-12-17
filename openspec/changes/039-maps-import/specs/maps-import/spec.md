# Spec Delta

## Purpose

Importación de geometrías: la aplicación SHALL permitir a la administración cargar zonas, puntos, líneas y corredores viales desde archivos SHP o KMZ, aplicando las reglas de `maps/load.py` del legado, como única vía de entrada de geometría.

## ADDED Requirements

### Requirement: Acciones de importación en las listas de mapas
Las listas de Administración de zonas, puntos, líneas y corredores viales SHALL ofrecer las acciones "Importar SHP" e "Importar KMZ", visibles y ejecutables solo por `is_staff` o `is_superuser`.

#### Scenario: Administrador ve las acciones
- **WHEN** un usuario `is_staff` abre la lista de zonas
- **THEN** ve las acciones "Importar SHP" e "Importar KMZ"

#### Scenario: Usuario sin permiso
- **WHEN** un usuario que no es `is_staff` ni `is_superuser` llama a `POST /api/maps/import/zones`
- **THEN** la API responde `403` y nada se graba

### Requirement: Formulario de importación SHP
El formulario "Importar SHP" SHALL exigir Empresa y los archivos `.shp`, `.dbf` y `.shx`, aceptar `.prj` opcional y el interruptor "Mostrar en el mapa" (default desactivado).

#### Scenario: Falta un archivo obligatorio
- **WHEN** el administrador envía el formulario SHP sin el `.shx`
- **THEN** el formulario marca el campo del `.shx` como obligatorio y no se importa nada

#### Scenario: Falta la empresa
- **WHEN** el administrador envía el formulario sin Empresa
- **THEN** el campo Empresa muestra el error de obligatorio y la API responde `400`

### Requirement: Formulario de importación KMZ
El formulario "Importar KMZ" SHALL exigir Empresa y un archivo `.kmz`, con el interruptor "Mostrar en el mapa".

#### Scenario: Archivo con extensión incorrecta
- **WHEN** el administrador sube un `.zip` en el formulario KMZ
- **THEN** el formulario rechaza el archivo y nada se graba

### Requirement: Cada feature se convierte en un registro
La importación SHALL crear un registro de la entidad destino por cada feature del archivo, con `name` = índice de la feature, `owner` = empresa elegida, `displayInMap` = valor de "Mostrar en el mapa", `filename` = nombre del archivo subido, `createdAt` = momento de la importación y la geometría como GeoJSON SRID 4326 (`mpoly` MultiPolygon, `point` Point, `line` MultiLineString), como `maps/load.py`.

#### Scenario: Importar zonas desde SHP
- **GIVEN** un SHP con 3 polígonos
- **WHEN** el administrador lo importa como zonas para la empresa "Alfa"
- **THEN** se crean 3 registros en `maps_zonemap` con `owner` = Alfa, `filename` = nombre del `.shp`, `name` = índice de cada feature y `mpoly` en GeoJSON MultiPolygon

#### Scenario: Importar líneas desde KMZ
- **GIVEN** un KMZ con 2 líneas
- **WHEN** el administrador lo importa como líneas
- **THEN** se crean 2 registros en `maps_linemap` con `line` en GeoJSON MultiLineString

#### Scenario: Importar puntos
- **GIVEN** un SHP con 4 puntos
- **WHEN** el administrador lo importa como puntos
- **THEN** se crean 4 registros en `maps_pointmap` con `point` en GeoJSON Point

### Requirement: Mostrar en el mapa añade a los extras de la empresa
Con "Mostrar en el mapa" activado, la importación SHALL añadir los registros creados a `extra_zones`, `extra_points` o `extra_lines` de la empresa elegida, según la entidad, y marcarlos con `displayInMap` = verdadero.

#### Scenario: Importar con Mostrar en el mapa
- **WHEN** el administrador importa 2 zonas con "Mostrar en el mapa" activado para la empresa "Alfa"
- **THEN** las 2 zonas quedan en `extra_zones` de Alfa con `displayInMap` verdadero

#### Scenario: Importar sin Mostrar en el mapa
- **WHEN** el administrador importa 2 puntos sin "Mostrar en el mapa"
- **THEN** los puntos se crean con `displayInMap` falso y no se añaden a `extra_points`

### Requirement: Importación atómica
Una importación SHALL grabar todas las features del archivo o ninguna; ante un archivo ilegible, una geometría de tipo incompatible con la entidad o un `.prj` con CRS distinto de WGS84, MUST no grabar nada e informar el error.

#### Scenario: Archivo corrupto
- **WHEN** el administrador importa un `.shp` corrupto
- **THEN** no se crea ningún registro y la pantalla muestra el error de lectura

### Requirement: Importación de corredores viales
La lista de corredores viales SHALL ofrecer la importación SHP/KMZ con el mismo formulario, creando los registros según el mapeo de `maps/load.py` confirmado por la Preparar (design.md Open Questions).

#### Scenario: Importar corredores
- **WHEN** el administrador importa un SHP de líneas en la lista de corredores viales para la empresa "Alfa"
- **THEN** se crean los corredores de Alfa según el mapeo confirmado y la lista los muestra

### Requirement: Importación por línea de comandos
El sistema SHALL ofrecer `npm run import-zones -- <companyId> <ruta>`, equivalente al comando `import_zones <company_id>` del legado, usando el mismo servicio de importación.

#### Scenario: Ejecutar el comando
- **WHEN** el operador ejecuta `npm run import-zones -- 5 ./zonas.shp`
- **THEN** se crean las zonas de la empresa 5 con las mismas reglas que la pantalla

#### Scenario: Empresa inexistente
- **WHEN** el operador ejecuta el comando con un id de empresa que no existe
- **THEN** el comando termina con código distinto de cero y no graba nada
