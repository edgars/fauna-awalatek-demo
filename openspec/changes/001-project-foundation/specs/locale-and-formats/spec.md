# Spec Delta

## Purpose

Locale, formatos de fecha y moneda, máscaras de entrada y los servicios de dirección que comparte todo formulario de Fauna 2.0.

## ADDED Requirements

### Requirement: Locale y formatos
La aplicación SHALL usar el locale es-MX: fechas mostradas e introducidas como `DD/MM/YYYY`, importes mostrados con el símbolo `COL` y los separadores numéricos del locale.

#### Scenario: Se muestran una fecha y un importe
- **WHEN** una lista o un formulario muestra una fecha y un importe
- **THEN** la fecha sigue `DD/MM/YYYY` y el importe lleva el prefijo `COL` con los separadores del locale es-MX

