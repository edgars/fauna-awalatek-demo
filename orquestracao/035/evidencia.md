# Evidência do legado — 035-auth-and-access

Etapa Preparar, 2026-12-17. Lida pelo MCP da RNC (workspace `c7083fa3-b257-4814-97b5-0d1ebaeda01f`)
com `getSourceFile` e `getRule`. Caminhos relativos a `asi-backend-develop/`.

## Arquivos lidos

| Arquivo | O que prova |
|---|---|
| `users/models.py` | `User(AbstractUser)`: `email` único ("A user with that email already exists.", RK-41e4971eabe4), `USERNAME_FIELD='email'`, `created` auto_now_add, `modified` auto_now, `avatar` `upload_to='users'` opcional, `companies` M2M, `send_notifications` default True; `generate_username` (parte local + dígito aleatório 0-9 enquanto existir); `save()` deriva o username só quando `not self.id` (RK-d7e39dcc3424, linha 55); `is_company_admin` = grupo em `COMPANY_ADMIN_GROUPS`; `is_admin` = grupo "admin"; ordering `['-created','-modified']` |
| `users/migrations/0001_initial.py` | tamanhos: `password` 128, `username` 150 único, `first_name`/`last_name` 150 blank, `email` 254 único; `id` BigAutoField; M2M `groups` e `user_permissions`. Migrações 0002-0007: companies, notes, avatar, send_notifications. Nenhuma cria grupos nem `is_verified` |
| `users/views.py` | login web: `POST username/password` → `authenticate(username=…)` (compara com o email, `USERNAME_FIELD`); usuário válido sem `is_company_admin` → "No tienes acceso a esta sección." (RK-44f00407de5a, linha 17) e não cria sessão; sucesso → `redirect('dashboard')` sempre (ignora `next`); falha → "Usuario o contraseña inválidos." (RK-ec0f561f4dbd, linha 23); logout → `redirect('main-login')` |
| `users/urls.py` | `/auth/` login (`main-login`), `/auth/logout/`, `/auth/register/` (HTML estático, fora de escopo por D-10) |
| `users/templates/users/login.html` | título "Iniciar Sesión"; rótulos "Nombre de usuario:" (input `type="text"`, `name="username"`) e "Contraseña:"; botão "Iniciar Sesión"; mensagens como alerta de erro acima do formulário; sem link "esqueci a senha" |
| `settings/common.py` | `AUTH_USER_MODEL='users.user'`; hasher Argon2 primeiro; `REST_FRAMEWORK` só `JWTAuthentication` (SessionAuthentication comentado) e `IsAuthenticated` por padrão; `EXCEPTION_HANDLER = main.exceptions.custom_exception_handler`; `SIMPLE_JWT` access 5 min, refresh 1 dia, `ROTATE_REFRESH_TOKENS`, `BLACKLIST_AFTER_ROTATION`, `UPDATE_LAST_LOGIN=True`, HS256, `USER_ID_CLAIM='user_id'`; `LOGIN_URL='main-login'`; `COMPANY_ADMIN_GROUPS=['Administrador de Empresa']` (sem "admin"); sem `SESSION_COOKIE_AGE` (padrão Django 14 dias); `LANGUAGE_CODE='es-co'` + `LocaleMiddleware` |
| `settings/production.py` | JWT access 1 h, refresh 5 dias (só produção) |
| `main/exceptions.py` | toda `InvalidToken` (código `token_not_valid`) vira **HTTP 452** com corpo `"token_not_valid"` — vale para refresh inválido/expirado/na blacklist e para `Bearer` de access inválido/expirado em qualquer API |
| `main/urls.py` | `/api/main/login/` `TokenObtainAPIView`, `refresh/` `TokenRefreshAPIView`, `logout/` `LogoutAPIView`, `current/`, `register/`, `user/<username>/`, `devices/` |
| `main/api.py` | `TokenObtainAPIView` = `TokenObtainPairView` do simplejwt com `CustomTokenObtainPairSerializer` (AllowAny); `TokenRefreshAPIView` = `TokenRefreshView` puro; `LogoutAPIView` (`IsAuthenticated`): lê `request.data["refresh_token"]`, `RefreshToken(...).blacklist()`, `200 {"detail": "Sesión cerrada correctamente"}`; qualquer exceção → `400` sem corpo |
| `main/serializers.py` | `CustomTokenObtainPairSerializer` acrescenta ao token a claim `user` = `{id, username, first_name, last_name, email}`; `TokenOutputSerializer` `{refresh, access}`. `UserLoginSerializer`, `UserLogoutSerializer`, `UserSignUpSerializer` e `AccountVerificationSerializer` **não são usados por nenhuma view nem URL** (`main/api.py` não os importa; `main/urls.py`, `users/urls.py` e `asi-backend/urls.py` não têm rota para eles); `UserLoginSerializer` lê `user.is_verified`, campo que não existe no modelo |
| `main/views.py` | `dashboard` e `geo_viewer` só com `@login_required` (sem checar grupo depois do login) |
| `asi-backend/urls.py` | `/auth/` → `users.urls`; `/accounts/` → `django.contrib.auth.urls`; `/admin/` |
| `main/fixtures/dev.json` | só um usuário `admin@altix.co` staff/superuser (hash PBKDF2); nenhum grupo |
| `users/api.py`, `users/signals.py` | não usam os serializers de conta; o signal é da M2M `companies` (028) |

Arquivos de template de `registration/` ou de troca/recuperação de senha: nenhum entre os 461 arquivos
retidos (`listSourceFiles`).

## Regras (`getRule`)

| RK | Origem | Situação |
|---|---|---|
| RK-41e4971eabe4 | `users/models.py:10` email único | viva — 035 |
| RK-d7e39dcc3424 | `users/models.py:55` username derivado ao criar | viva — 035 |
| RK-44f00407de5a | `users/views.py:17` "No tienes acceso a esta sección." | viva — 035 |
| RK-ec0f561f4dbd | `users/views.py:23` "Usuario o contraseña inválidos." | viva — 035 |
| RK-92b568055324 | `main/serializers.py:89` `UserLoginSerializer` "Invalid credentials" | código morto |
| RK-d86c9b8f4409 | `main/serializers.py:91` `UserLoginSerializer` "Account is not active yet." (`is_verified`) | código morto |
| RK-cadf2748d6bb | `main/serializers.py:110` `UserLogoutSerializer` "Invalid operation" | código morto |
| RK-5981af974822 | `main/serializers.py:135` `UserSignUpSerializer` "Passwords don't match." | código morto |
| RK-d4ed04e09be7 | `main/serializers.py:176` `AccountVerificationSerializer` "Verification link has expired" | código morto |
| RK-e67e9b592d44 | `main/serializers.py:178` `AccountVerificationSerializer` "Invalid token" (PyJWTError) | código morto |
| RK-b4230d8bfe1d | `main/serializers.py:180` `AccountVerificationSerializer` "Invalid token" (tipo ≠ email_confirmation) | código morto |

## Comportamento do simplejwt/DRF usado pelo legado (biblioteca, não lida pelo MCP)

O código da biblioteca não está entre os arquivos retidos; o comportamento abaixo é o da versão padrão
do simplejwt/DRF e fica marcado "não verificado no legado" onde depende de texto traduzido:

- `TokenObtainPairView`: corpo `{email, password}` (campo = `USERNAME_FIELD`); sucesso `200 {refresh, access}`;
  credencial errada **ou usuário inativo** → `401 {"detail": "No active account found with the given credentials"}`
  (texto traduzível; tradução es não verificada); campo ausente → `400 {"email": ["…"]}`.
- `TokenRefreshView`: corpo `{refresh}`; com rotação → `200 {access, refresh}` e o refresh usado vai para a blacklist;
  inválido/expirado/na blacklist → `InvalidToken` → 452 `"token_not_valid"` (pelo handler do legado).
- `JWTAuthentication`: sem `Authorization` → `401`; access inválido/expirado → 452 `"token_not_valid"`;
  usuário inativo ou inexistente → `401`.

## Não verificado

- Texto exato, em espanhol, das mensagens padrão do simplejwt/DRF com `Accept-Language: es` (ver D-035-01).
- Qual `Content-Type` o app móvel envia em login/refresh/logout (o legado aceitava JSON, form e multipart).
