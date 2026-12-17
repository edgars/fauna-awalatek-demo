# Tasks

## 1. Modelo de datos

- [ ] 1.1 `CompaniesCompany.zoneId Int?` con relación a `MapsZonemap` `onDelete: SetNull`; migración. Verificación: test de borrar la zona asignada.
- [ ] 1.2 Modelos `CompaniesCompanyExtraZone` (`companies_company_extra_zones`), `CompaniesCompanyExtraPoint` (`companies_company_extra_points`), `CompaniesCompanyExtraLine` (`companies_company_extra_lines`) con FKs `onDelete: Cascade` y único por par; migración. Verificación: test de par duplicado rechazado.

## 2. API

- [ ] 2.1 `GET /api/companies_companies/:id` devuelve `zoneId`, `extraZones`, `extraPoints`, `extraLines`. Verificación: test.
- [ ] 2.2 `POST`/`PUT /api/companies_companies` validan que los ids existan (`400` si no) y reemplazan las N:N en la misma transacción que la empresa. Verificación: tests de guardar extras, quitar un extra e id inexistente.

## 3. Formulario

- [ ] 3.1 Grupo "Mapa y Zonas" en el formulario de empresa entre "Imágenes y Wiki" y "Opciones de Emergencia": `select` de zona (opciones de `/api/maps_zonemaps` mostrando "nombre, empresa") y multiselects (shadcn/ui `command` + `popover`) de zonas, puntos y líneas. Verificación: test e2e de ver el grupo y guardar.
- [ ] 3.2 Etiquetas del grupo según los `verbose_name` que confirme la Preparar (Open Questions). Verificación: revisión manual contra `companies/models.py`.

## 4. Centro del mapa

- [ ] 4.1 `lib/company-context.ts#getMapCenter`: rama con zona que calcula `centroid` de `@turf/turf` sobre `mpoly` (GeoJSON, D-07) y zoom 13; sin zona, el centro por defecto. Verificación: tests empresa con zona (cuadrado 0-2 → 1,1) y sin zona.

## 5. Verificación

- [ ] 5.1 Un test por `#### Scenario:` de `specs/companies-company-maps/spec.md`, todos en verde.
- [ ] 5.2 `openspec validate 037-companies-company-maps --strict` pasa.
