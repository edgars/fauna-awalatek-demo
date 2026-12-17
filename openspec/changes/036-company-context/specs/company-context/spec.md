# Spec Delta

## Purpose

Contexto de empresa: la aplicación SHALL mantener una empresa activa por navegador, permitir cambiarla
desde el menú, mostrar su marca y filtrar por ella toda pantalla operativa, como el legado
(`main/context_processors.py`, `main/middleware.py`, `companies/views.py`).

## ADDED Requirements

### Requirement: Empresa activa por defecto
El sistema SHALL tomar como empresa activa la guardada en el navegador y, si no hay ninguna o no pertenece al usuario, MUST usar la primera empresa del usuario.

#### Scenario: Primer acceso
- **GIVEN** un usuario con las empresas A (id 1) y B (id 2) y sin empresa guardada
- **WHEN** entra en la aplicación
- **THEN** la empresa activa es A

#### Scenario: Empresa guardada ajena
- **GIVEN** el navegador tiene guardada una empresa que no está entre las del usuario
- **WHEN** el usuario abre una pantalla
- **THEN** la empresa activa es la primera empresa del usuario

### Requirement: Selector de empresa en el menú
El menú SHALL mostrar un selector con las empresas del usuario y elegir una MUST enviar `POST /companies/set_company`, que guarda la empresa y vuelve a la página de origen o, sin ella, al dashboard.

#### Scenario: Cambiar de empresa
- **GIVEN** un usuario en `/emergencies` con la empresa A activa
- **WHEN** elige la empresa B en el selector
- **THEN** la empresa activa pasa a ser B y vuelve a `/emergencies` con los datos de B

#### Scenario: Empresa ajena
- **WHEN** se envía `POST /companies/set_company` con una empresa que no es del usuario
- **THEN** la respuesta es `403` y la empresa activa no cambia

### Requirement: Cambio de empresa por API de sesión
`POST /companies/set_company-session` SHALL guardar la empresa indicada como activa y MUST responder `200` sin redirigir.

#### Scenario: Cambio sin redirección
- **WHEN** la interfaz envía `POST /companies/set_company-session` con la empresa B del usuario
- **THEN** la respuesta es `200` y la siguiente pantalla usa B

### Requirement: Marca de la empresa en el menú
La cabecera del menú SHALL mostrar el `logo` de la empresa activa y aplicar su `sidebarBackground` y `textColor`, y el ítem de emergencias MUST rotularse "{eventName}s" o "Emergencias" cuando `eventName` está vacío.

#### Scenario: Empresa con marca
- **GIVEN** la empresa activa tiene logo, `sidebarBackground`, `textColor = #ffffff` y `eventName = Avistamiento`
- **WHEN** el usuario ve el menú
- **THEN** ve el logo, el fondo y el texto en blanco, y el ítem "Avistamientos"

#### Scenario: Empresa sin nombre de evento
- **GIVEN** la empresa activa tiene `eventName` vacío
- **WHEN** el usuario ve el menú
- **THEN** el ítem se llama "Emergencias"

### Requirement: Ruta pública fija la empresa
Una petición a `/public/<slug>/<id>` SHALL fijar la empresa correspondiente como empresa activa del navegador, con o sin login.

#### Scenario: Abrir el formulario público
- **WHEN** un visitante abre `/public/empresa-a/1`
- **THEN** la empresa 1 queda guardada como empresa activa del navegador

### Requirement: Centro del mapa por defecto
El contexto SHALL dar como centro del mapa la latitud 4.145152, la longitud -73.613312 y zoom 6 cuando la empresa activa no tiene zona o no hay empresa activa.

#### Scenario: Empresa sin zona
- **GIVEN** la empresa activa no tiene zona
- **WHEN** una pantalla pide el centro del mapa
- **THEN** recibe 4.145152, -73.613312, zoom 6

### Requirement: Pantallas operativas filtradas por la empresa activa
Toda pantalla y API operativa SHALL obtener la empresa activa con `requireActiveCompany()` y MUST mostrar solo los registros de esa empresa; sin empresa activa MUST mostrar una lista vacía.

#### Scenario: Lista filtrada
- **GIVEN** existen registros de las empresas A y B y la empresa activa es A
- **WHEN** el usuario abre una lista operativa
- **THEN** solo ve los registros de A

#### Scenario: Usuario sin empresas
- **GIVEN** un usuario sin empresas
- **WHEN** abre una lista operativa
- **THEN** la lista está vacía

### Requirement: Logout limpia la empresa activa
El logout web SHALL borrar la empresa activa guardada en el navegador.

#### Scenario: Salir y volver a entrar
- **GIVEN** un usuario con la empresa B activa (no la primera)
- **WHEN** sale y vuelve a entrar
- **THEN** la empresa activa es su primera empresa
