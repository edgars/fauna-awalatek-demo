# Spec Delta

## Purpose

API móvil de cuentas: la aplicación SHALL ofrecer al app móvil, en los caminos del legado (`main/urls.py`,
`main/api.py`), el registro, el usuario actual y la consulta, edición y eliminación del propio usuario.

## ADDED Requirements

### Requirement: Registro público de usuario
`POST /api/main/register/` SHALL crear un usuario sin exigir token, con contraseña Argon2 y `username` derivado de la parte local del email (RK-d7e39dcc3424); si el email ya existe MUST responder `409` con "Ya existe un usuario con este correo o nombre de usuario" sin crear nada.

#### Scenario: Registro nuevo
- **GIVEN** no existe ningún usuario `luis@x.co` ni username `luis`
- **WHEN** el app envía el registro con `luis@x.co` y una contraseña
- **THEN** se crea el usuario con `username` `luis` y la contraseña guardada como hash

#### Scenario: Email ya registrado
- **GIVEN** existe un usuario `luis@x.co`
- **WHEN** el app envía el registro con `luis@x.co`
- **THEN** la respuesta es `409` con "Ya existe un usuario con este correo o nombre de usuario" y no hay usuario nuevo

#### Scenario: Username ocupado
- **GIVEN** existe el username `luis` con otro email
- **WHEN** el app registra `luis@otra.co`
- **THEN** el nuevo usuario recibe `luis` seguido de uno o más dígitos

### Requirement: Usuario actual
`GET /api/main/current/` SHALL devolver el usuario autenticado por el JWT sin `password` y MUST responder `401` sin token válido.

#### Scenario: Consultar el usuario actual
- **WHEN** el app llama a `/api/main/current/` con un access válido
- **THEN** recibe sus datos y no recibe `password`

#### Scenario: Sin token
- **WHEN** se llama a `/api/main/current/` sin `Authorization`
- **THEN** la respuesta es `401`

### Requirement: Ver usuario por username
`GET /api/main/user/<username>/` SHALL devolver a un usuario autenticado los datos del usuario con ese username, sin `password`, y MUST responder `404` si no existe.

#### Scenario: Ver otro usuario
- **WHEN** un usuario autenticado consulta `/api/main/user/ana/`
- **THEN** recibe los datos de `ana` sin `password`

#### Scenario: Username inexistente
- **WHEN** consulta un username que no existe
- **THEN** la respuesta es `404`

### Requirement: Editar solo el propio usuario
`PUT`/`PATCH /api/main/user/<username>/` SHALL actualizar solo `firstName`, `lastName` y `avatar` cuando el username es el del usuario autenticado, ignorando cualquier otro campo, y MUST rechazar sin cambios la edición de otro usuario (RK-cadf2748d6bb).

#### Scenario: Editar el propio perfil
- **WHEN** `ana` envía `firstName` "Ana María" y una imagen de avatar a `/api/main/user/ana/`
- **THEN** su nombre y su avatar se actualizan

#### Scenario: Intentar cambiar otros campos
- **WHEN** `ana` envía `isStaff = true` y `email` nuevo a su propio usuario
- **THEN** `isStaff` y `email` no cambian

#### Scenario: Editar a otro usuario
- **WHEN** `ana` envía cambios a `/api/main/user/luis/`
- **THEN** la petición se rechaza y `luis` no cambia

### Requirement: Eliminar solo el propio usuario
`DELETE /api/main/user/<username>/` SHALL eliminar al usuario cuando es el autenticado y MUST rechazar sin cambios la eliminación de otro usuario (RK-cadf2748d6bb).

#### Scenario: Eliminar la propia cuenta
- **WHEN** `ana` llama a `DELETE /api/main/user/ana/`
- **THEN** su usuario deja de existir y sus tokens dejan de servir

#### Scenario: Eliminar a otro usuario
- **WHEN** `ana` llama a `DELETE /api/main/user/luis/`
- **THEN** la petición se rechaza y `luis` sigue existiendo
