# locale-and-formats Specification

## Purpose

Locale, huso horario, formatos de fecha, fecha-hora, número y moneda, y el campo de fecha que comparte
todo formulario de Fauna 2.0.

## Requirements

### Requirement: Locale y formatos
La aplicación SHALL usar el locale es-MX para números e importes y el huso America/Bogota para instantes: fechas mostradas e introducidas como `DD/MM/YYYY`, fecha-hora como `DD/MM/YYYY HH:mm` (24 h) e importes con el prefijo `COL`; todo formateo SHALL pasar por `lib/format.ts`.

#### Scenario: Se muestran una fecha y un importe
- **WHEN** una lista muestra la fecha `2026-03-14` y el importe `1234.5`
- **THEN** la fecha aparece como `14/03/2026` y el importe como `COL 1,234.50`

#### Scenario: Instante cerca de medianoche
- **WHEN** se formatea el instante `2026-03-15T04:30:00Z`
- **THEN** aparece como `14/03/2026 23:30`

#### Scenario: Fecha guardada a medianoche UTC
- **WHEN** se formatea con `formatDate` un campo solo-fecha guardado como `2026-03-15T00:00:00Z`
- **THEN** aparece como `15/03/2026`, no como `14/03/2026`

### Requirement: Campo de fecha
El campo de fecha de los formularios SHALL aceptar solo `DD/MM/YYYY` (máscara al escribir y selección en calendario) y SHALL rechazar fechas inexistentes con el mensaje "Fecha inválida. Use DD/MM/YYYY.".

#### Scenario: Fecha inexistente
- **WHEN** el usuario escribe `31/02/2026`
- **THEN** el campo muestra "Fecha inválida. Use DD/MM/YYYY." y el formulario no se envía

#### Scenario: Máscara al escribir
- **WHEN** el usuario escribe los dígitos `14032026`
- **THEN** el campo muestra `14/03/2026`
