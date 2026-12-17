# Spec Delta

## Purpose

Informes de emergencias: la aplicación SHALL exportar a Excel la lista de emergencias de la empresa activa con las columnas configuradas por empresa y SHALL generar el informe PDF de una emergencia, como el legado (`emergencies/views.py`, rutas `/emergencies/excel/` y `/emergencies/pdf/<id>/`).

## ADDED Requirements

### Requirement: Exportar emergencias a Excel con los filtros de la lista
El sistema SHALL responder en `GET /emergencies/excel/` un archivo `.xlsx` con las emergencias de la empresa activa de la sesión, aplicando los mismos filtros de la lista `/emergencies/` (tipo de emergencia, Bloque, Fecha de Inicio y Fecha de Fin sobre `start_time`, usuario) y el orden `-start_time`.

#### Scenario: Exportar con filtros
- **GIVEN** la empresa activa tiene emergencias de dos tipos
- **WHEN** el operador filtra la lista por un tipo y pulsa *Excel*
- **THEN** descarga un `.xlsx` cuyas filas son solo las emergencias de ese tipo y de esa empresa
- **AND** las filas están ordenadas de la más reciente a la más antigua por `start_time`

#### Scenario: Otra empresa no aparece
- **WHEN** el operador exporta sin filtros
- **THEN** el archivo no contiene ninguna emergencia de una empresa distinta de la activa

### Requirement: Columnas del Excel según la configuración de la empresa
El sistema SHALL usar como columnas del Excel las `ExcelColumnConfig` de la `ExcelConfig` de la empresa activa, en orden ascendente de `position`, con `header_title` como encabezado; cuando la empresa no tenga configuración, SHALL usar el mapeo por defecto con los encabezados Código, Fuente de Reporte, Tipo Reporte, Bloque, Especie, Ubicación, Corredor Vial, latitud, longitud, Fecha de Inicio, Fecha de Fin, Estado, Usuario, description, en ese orden.

#### Scenario: Empresa con configuración
- **GIVEN** la empresa tiene dos columnas configuradas, "B" con `position` 2 y "A" con `position` 1
- **WHEN** el operador exporta
- **THEN** los encabezados empiezan por "A" y luego "B"

#### Scenario: Empresa sin configuración
- **GIVEN** la empresa no tiene `ExcelConfig`
- **WHEN** el operador exporta
- **THEN** los encabezados son los del mapeo por defecto en el orden indicado

### Requirement: URL pública e imagen en el Excel
El sistema SHALL agregar a cada fila del Excel la URL pública de la emergencia y SHALL incluir la imagen de la emergencia solo cuando el indicador de imagen esté activo.

#### Scenario: Sin indicador de imagen
- **WHEN** el operador exporta sin activar la imagen
- **THEN** cada fila trae la URL pública de su emergencia y ninguna imagen

#### Scenario: Con indicador de imagen
- **GIVEN** una emergencia con imagen
- **WHEN** el operador exporta con el indicador de imagen activo
- **THEN** la fila de esa emergencia incluye la imagen

### Requirement: Informe PDF de una emergencia
El sistema SHALL responder en `GET /emergencies/pdf/<id>/` un PDF de la emergencia, con tamaño de página Letter y márgenes de 0.75in, y SHALL responder `404` cuando la emergencia no pertenezca a la empresa activa.

#### Scenario: Descargar el PDF desde la lista
- **WHEN** el operador pulsa la acción *PDF* de una emergencia de la lista
- **THEN** recibe un PDF de esa emergencia con páginas Letter (612x792 pt) y márgenes de 54 pt

#### Scenario: Emergencia de otra empresa
- **WHEN** el operador pide `/emergencies/pdf/<id>/` de una emergencia de otra empresa
- **THEN** la respuesta es `404` y no se genera PDF

### Requirement: Informes solo con sesión web
El sistema MUST exigir sesión web válida con acceso a las pantallas operativas para `/emergencies/excel/` y `/emergencies/pdf/<id>/`.

#### Scenario: Sin sesión
- **WHEN** un visitante sin sesión abre `/emergencies/excel/`
- **THEN** es redirigido al login y no recibe archivo
