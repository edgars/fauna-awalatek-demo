# Tasks

## 1. Preparación

- [ ] 1.1 Resolver las Open Questions de `design.md` leyendo el legado por el MCP (`getSourceFile` de `emergencies/views.py`, del módulo con `DEFAULT_EXCEL_COLUMNS_MAPPING` y de la plantilla `basic-report`); registrar en `design.md` el campo de cada encabezado por defecto, el indicador de imagen y los `processing_method`. Verificación: revisión de `design.md` sin preguntas abiertas que bloqueen 2.x/3.x.
- [ ] 1.2 Agregar `exceljs` y `@react-pdf/renderer` al proyecto y `APP_BASE_URL` a `.env.example`. Verificación: `npm run build` pasa.

## 2. Excel

- [ ] 2.1 Extraer (o reutilizar de la 033) la consulta de emergencias filtradas por empresa activa, tipo, Bloque, Fecha de Inicio/Fin sobre `start_time` y usuario, orden `-start_time`. Verificación: test unitario que la lista y el Excel reciben las mismas filas para los mismos filtros.
- [ ] 2.2 Resolver columnas: `ExcelColumnConfig` de la empresa por `position` ascendente o el mapeo por defecto (Código, Fuente de Reporte, Tipo Reporte, Bloque, Especie, Ubicación, Corredor Vial, latitud, longitud, Fecha de Inicio, Fecha de Fin, Estado, Usuario, description). Verificación: tests con y sin configuración.
- [ ] 2.3 Columna de URL pública (`APP_BASE_URL` + `/emergencies/public/<pk>`) e imagen solo con el indicador activo. Verificación: test que abre el `.xlsx` generado y comprueba URL e imagen.
- [ ] 2.4 Ruta `GET /emergencies/excel/` con sesión web obligatoria y empresa de la sesión; fechas en `DD/MM/YYYY` y huso `America/Bogota`. Verificación: test de integración descargando el archivo.
- [ ] 2.5 Botón *Excel* en `/emergencies/` que envía los filtros vigentes. Verificación: prueba manual filtrando y descargando.

## 3. PDF

- [ ] 3.1 Documento `@react-pdf/renderer` con el contenido de `basic-report` confirmado en 1.1, página Letter y márgenes de 54 pt. Verificación: test que lee el PDF y comprueba tamaño 612x792.
- [ ] 3.2 Ruta `GET /emergencies/pdf/<id>/` con sesión obligatoria; `404` si la emergencia no es de la empresa activa. Verificación: test de integración para ambos casos.
- [ ] 3.3 Acción *PDF* en la columna *Acciones* de la lista de la 033. Verificación: prueba manual.

## 4. Verificación

- [ ] 4.1 Un test por cada `#### Scenario:` de `specs/emergencies-reports/spec.md`, todos en verde.
- [ ] 4.2 `openspec validate 040-emergencies-reports --strict` pasa.
