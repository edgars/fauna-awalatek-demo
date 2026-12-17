# Informes de emergencias (Excel y PDF)

## Why

En el legado, la lista web de emergencias (`/emergencies/`) ofrece dos salidas que el paquete no cubre
(lacuna L-G4-04 del informe de conferencia g4): la exportación a Excel `/emergencies/excel/`, que aplica los
mismos filtros de la lista y usa las columnas configuradas por empresa en `company.excel_config.columns`
(o un mapeo por defecto), y el informe PDF de una emergencia `/emergencies/pdf/<id>/` (plantilla
`basic-report`, tamaño Letter, márgenes de 0.75in). Evidencia: `emergencies/urls.py`, `emergencies/views.py`
(legado, `asi-backend-develop/`). Por la decisión D-14, la 033 reproduce lista, detalle y edición, y el Excel
y el PDF quedan en esta change.

## What Changes

- Ruta `GET /emergencies/excel/` que devuelve un `.xlsx` con las emergencias de la empresa activa filtradas
  como la lista (tipo, Bloque, Fecha de Inicio, Fecha de Fin, usuario), ordenadas por `-start_time`.
- Columnas del Excel tomadas de la configuración de la empresa (`companies_excelcolumnconfig`, orden
  `position`) o, si la empresa no tiene configuración, del mapeo por defecto `DEFAULT_EXCEL_COLUMNS_MAPPING`;
  siempre se agrega la URL pública de la emergencia; imagen opcional por indicador.
- Botón *Excel* en la lista `/emergencies/` que lleva los filtros vigentes a la exportación.
- Ruta `GET /emergencies/pdf/<id>/` que devuelve el PDF de una emergencia (Letter, márgenes 0.75in), enlazada
  desde la acción *PDF* de la lista.

## Capabilities

### New Capabilities

- `emergencies-reports`: exportación Excel de la lista de emergencias con columnas configurables por empresa e informe PDF de una emergencia.

### Modified Capabilities

_none_ (la acción *PDF* y el botón *Excel* se agregan a la lista de la 033 sin cambiar sus requisitos).

## Impact

- Depende de: 033-emergencies-emergencies (tabla `emergencies_emergency`, lista y filtros), 021-companies-excelconfigs (`ExcelConfig` 1:1 con empresa y `ExcelColumnConfig`), 036-company-context (empresa activa en sesión). Indirectamente 035-auth-and-access (sesión web y acceso de administrador de empresa).
- Sin migración propia: lee tablas de 033 y 021.
- Nuevas dependencias de paquete: biblioteca de escritura `.xlsx` y biblioteca de generación de PDF (ver `design.md`).
- Fuera de alcance: el detalle web de la emergencia (033), el formulario público (041), la API móvel (045),
  la edición de la configuración de columnas (021), los ítems de menú "Reportes"/"Products" que el legado
  tiene ocultos (`d-none`) en `sidebar.html`, y cualquier informe que el legado no tenga.
- Comportamientos por confirmar en el legado (ver `design.md` § Open Questions) quedan fuera de los requisitos.
