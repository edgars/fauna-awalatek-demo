# Design

## Context

Evidencia del legado (informes g3 y g4):

- `main/urls.py` apiurls: `register/`, `current/`, `user/<username>/` bajo `/api/main/`.
- `main/api.py:63-170`: `RegisterAPIView` (email ya existente → 409 "Ya existe un usuario con este correo o
  nombre de usuario"; `username` generado por `User.generate_username`, RK-d7e39dcc3424),
  `CurrentUserAPIView`, `UserDetailAPIView` (ver por username; editar solo uno mismo `first_name`,
  `last_name`, `avatar`; eliminar solo uno mismo).
- `asi-backend/settings/common.py`: REST con `JWTAuthentication` + `IsAuthenticated` por defecto.
- `users/models.py`: `avatar` ImageField `upload_to='users/'` opcional (etiqueta "Imagen").

### Campos editables por el propio usuario

| Campo | Columna | Componente en el app | Obligatorio |
|---|---|---|---|
| firstName | first_name | texto | no |
| lastName | last_name | texto | no |
| avatar | avatar | imagen (multipart) | no |

## Goals / Non-Goals

**Goals:**
- Mismos caminos y reglas del legado para el app (D-10).
- Reutilizar las piezas de 035 sin duplicar reglas.

**Non-Goals:**
- Pantallas web (no existen en el legado para esto).
- Editar email, contraseña, grupos o empresas por esta API.

## Decisions

- **D-10** — caminos del legado con barra final, JWT `Bearer` vía `requireApiUser` de 035; `register` es
  público (no exige token).
- **409 antes de crear** — `register` busca el email; si existe, `409` con "Ya existe un usuario con este
  correo o nombre de usuario"; si no, crea con `createUser` de 035 (Argon2, RK-41e4971eabe4,
  RK-d7e39dcc3424). La comprobación de 409 se hace en el handler; RK-41e4971eabe4 sigue en 035 como red de
  seguridad ante condiciones de carrera.
- **Solo uno mismo** — `PUT`/`PATCH`/`DELETE` en `user/<username>/` llaman a `assertSelf` de 035
  (RK-cadf2748d6bb); otro usuario: rechazo sin cambios. `username` inexistente: `404`.
- **Campos editables cerrados** — el handler toma solo `firstName`, `lastName` y `avatar` del cuerpo e ignora
  el resto.
- **Avatar** — multipart; se guarda en el volumen de uploads bajo `users/` (D-23) y `avatar` guarda la ruta
  relativa; la respuesta da la URL absoluta.
- **Eliminar** — borrado físico del usuario; las FKs `user_created` con CASCADE del legado borran lo que el
  usuario creó (mismo comportamiento que Django).
- **Respuesta** — usuario serializado con `toPublicUser` de 035 (sin `password`).

## Risks / Trade-offs

- [Borrar la cuenta borra en cascada emergencias, notas, actividades del usuario] → comportamiento del
  legado (CASCADE); se mantiene y se documenta.
- [Campos de entrada y salida no detallados en los informes] → registro con email y contraseña y
  respuesta con `toPublicUser`, con `// TODO(review)` hasta que la Preparar los confirme (Open Questions).

## Open Questions

- Preparar: leer `main/api.py:63-170` y el serializer de registro en `main/serializers.py` (MCP
  `getSourceFile`) para fijar: campos del cuerpo de `register` (email, contraseña, ¿confirmación con
  RK-5981af974822?, nombre, apellido), si devuelve tokens o el usuario, código de éxito, si asigna grupos o
  empresas, y si el 409 se dispara también por username repetido.
- Preparar: confirmar los campos que devuelven `current/` y `user/<username>/` (¿incluyen `companies`,
  `sendNotifications`, `avatar` como URL?).
- Preparar: confirmar código HTTP y mensaje cuando otro usuario intenta editar o eliminar (¿RK-cadf2748d6bb
  "Invalid operation"?, ¿403 o 400?).
- Preparar: confirmar si `avatar` se envía como multipart o base64 y si se puede borrar enviando vacío.
- Preparar: decidir si la subida de avatar reutiliza el servicio de upload de 032 (D-09) en lugar de
  `lib/uploads/avatar.ts`.
