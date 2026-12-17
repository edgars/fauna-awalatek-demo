# Achados e decisões — 035-auth-and-access

Etapa Preparar, 2026-12-17, branch `change/035` a partir de `build/volund` (682ae76). Evidência em
`orquestracao/035/evidencia.md`.

## Achados do Conferir aplicados

| Achado / decisão | O que foi feito no pacote |
|---|---|
| A-06 / D-04 | `users_user` completa sem a M2M `companies`; grupos; Argon2; login/logout web; guarda; JWT. Mantido. |
| D-05 | Login web aceita grupo "Administrador de Empresa" ou `isStaff`/`isSuperuser`. Mantido. |
| D-06 / D-27 | Guarda em dois níveis (`requireUser`, `requireStaff`), sem `user_permissions`. Mantido. |
| D-10 / A-84 | Só login/refresh/logout JWT aqui; `/auth/register/`, dispositivos v1 e endpoints de teste fora. Mantido. |
| D-31 | `auth_session` e `auth_refresh_token` com `blacklistedAt`; `scripts/create-superuser.ts`. Mantido. |
| A-59 | Colunas, defaults, rótulos e ordem de `users_user`; acrescentados os tamanhos (A-035-06). |
| A-85 | `/accounts/` conferido: fora de escopo (A-035-07). |

## Achados novos

### A-035-01 — Sete RK da change são código morto do legado
- Tipo: regra · Impacto: médio
- Evidência: `getRule` → RK-92b568055324 e RK-d86c9b8f4409 (`main/serializers.py:89,91`, `UserLoginSerializer`), RK-cadf2748d6bb (`:110`, `UserLogoutSerializer`), RK-5981af974822 (`:135`, `UserSignUpSerializer`), RK-d4ed04e09be7, RK-e67e9b592d44, RK-b4230d8bfe1d (`:176-180`, `AccountVerificationSerializer`). `main/api.py` não importa nenhum desses quatro serializers e nenhuma URL (`main/urls.py`, `users/urls.py`, `asi-backend/urls.py`) chega a eles; `UserLoginSerializer` lê `user.is_verified`, campo inexistente em `users/models.py` e nas migrações 0001-0007.
- Pacote: requisitos "Obtener tokens JWT" com "Invalid credentials"/"Account is not active yet", "Refrescar" e "Logout" com "Invalid token", "Operación solo sobre el propio usuario" e "Contraseña y confirmación coinciden", tasks 2.5, 2.6, 5.2, 5.3, 5.5.
- Legado: login, refresh e logout do app passam pelo simplejwt (`TokenObtainPairView`, `TokenRefreshView`) e por `LogoutAPIView`; nenhuma dessas mensagens chega ao app.
- Correção: as sete RK saem dos requisitos e das tasks e ficam listadas no `proposal.md` como "no implementadas: código muerto del legado", com o arquivo e a linha. Os requisitos "Operación solo sobre el propio usuario" e "Contraseña y confirmación coinciden" saem; tasks 2.5, 2.6 e 5.5 saem. Nota para o Planejar: a A-82 manda RK-d86c9b8f4409, RK-cadf2748d6bb, RK-5981af974822 e RK-d4ed04e09be7 para a 044; pela mesma evidência elas também são código morto lá (a regra real de "só a si mesmo" da 044 é `request.user.username == username` em `UserDetailAPIView`, sem RK nesta lista).

### A-035-02 — Contrato real de `POST /api/main/login/`
- Tipo: regra · Impacto: alto
- Evidência: `main/api.py` (`TokenObtainAPIView(TokenObtainPairView)`, `CustomTokenObtainPairSerializer`); `main/serializers.py` (`get_token` acrescenta a claim `user` com `UserTokenSerializer` `id, username, first_name, last_name, email`; `TokenOutputSerializer` `refresh, access`); `settings/common.py` (`USERNAME_FIELD='email'`, `UPDATE_LAST_LOGIN=True`, `USER_ID_CLAIM='user_id'`, HS256).
- Pacote: "Invalid credentials" e "Account is not active yet" com códigos não definidos; sem as claims; `lastLogin` só no login web.
- Legado: corpo `{email, password}`; `200 {"refresh", "access"}`; tokens com `token_type`, `exp`, `iat`, `jti`, `user_id` e `user`; credencial errada ou usuário inativo → mesma resposta `401 {"detail": "<no_active_account>"}`; campo ausente → `400 {"<campo>": [...]}`; `last_login` atualizado.
- Correção: requisito "Obtener tokens JWT" reescrito com esse contrato; texto da mensagem pela D-035-01.

### A-035-03 — Token inválido responde 452 `"token_not_valid"`, não "Invalid token"
- Tipo: regra · Impacto: alto
- Evidência: `main/exceptions.py` (`custom_exception_handler`: `InvalidToken` com `default_code == 'token_not_valid'` → status 452, corpo `'token_not_valid'`); `settings/common.py` (`EXCEPTION_HANDLER`, `ROTATE_REFRESH_TOKENS`, `BLACKLIST_AFTER_ROTATION`).
- Pacote: refresh inválido rejeitado com "Invalid token"; APIs com `Bearer` inválido sem resposta definida.
- Legado: `POST /api/main/refresh/` recebe `{refresh}` e devolve `200 {"access", "refresh"}` (rotação, o usado vai para a blacklist); refresh inválido, expirado ou na blacklist → `452` com corpo JSON `"token_not_valid"`. Em qualquer API protegida, `Authorization: Bearer` com access inválido ou expirado → `452 "token_not_valid"`; sem credencial → `401`; usuário do token inativo ou inexistente → `401`. O app móvel usa o 452 para saber que deve renovar.
- Correção: requisitos "Refrescar con rotación" e "Guarda de rutas" com esses códigos; `requireApiUser` devolve 452 para access inválido.

### A-035-04 — Contrato real de `POST /api/main/logout/`
- Tipo: regra · Impacto: médio
- Evidência: `main/api.py` `LogoutAPIView` (`permission_classes = [IsAuthenticated]`, `request.data["refresh_token"]`, `token.blacklist()`, `200 {'detail': 'Sesión cerrada correctamente'}`, `except Exception` → `400` sem corpo).
- Pacote: corpo e respostas não definidos; token inválido "Invalid token".
- Legado: exige `Bearer` (sem ele 401; access inválido 452); corpo `{refresh_token}`; sucesso `200 {"detail": "Sesión cerrada correctamente"}`; campo ausente, token inválido, expirado ou já na blacklist → `400` sem corpo.
- Correção: requisito "Logout móvil con blacklist" reescrito.

### A-035-05 — Formulário e redirecionamento do login web
- Tipo: tela · Impacto: baixo
- Evidência: `users/templates/users/login.html` (título e botão "Iniciar Sesión", rótulos "Nombre de usuario:" e "Contraseña:", input `type="text" name="username"`); `users/views.py:20` (`redirect('dashboard')`), `:27` (logout → `main-login`).
- Pacote: rótulos "a confirmar"; input email; "entra en la aplicación" sem destino; open question sobre `next`.
- Legado: o campo se chama "Nombre de usuario" mas é comparado com o email; depois do login vai sempre para `/` (dashboard), sem usar `next`.
- Correção: design com título, rótulos e botão do legado (sem os dois-pontos, rótulo acima do campo pelo guia), input texto com `autocomplete="username"`; login correto redireciona sempre para `/`. O `proxy.ts` pode continuar mandando para `/auth?next=` (como o `login_required`), mas o login não segue o `next` (também evita redirecionamento aberto). Sugestão (não aplicada): rótulo "Correo electrónico".

### A-035-06 — `middleware.ts` não existe no Next 16 desta base; a guarda vai no `proxy.ts`
- Tipo: código · Impacto: médio
- Evidência: repositório `build/volund`: `proxy.ts` (função `proxy`, modo degradado `DB_UNAVAILABLE`, A-001 do `orquestracao/001/decisoes.md`), `package.json` `next 16.5.3` (o arquivo `middleware.ts` foi renomeado para `proxy.ts` no Next 16).
- Pacote: tasks e design criam `middleware.ts`.
- Correção: a checagem barata da cookie entra no `proxy.ts` existente, depois do bloco `DB_UNAVAILABLE`, sem mexer nele. Os layouts `app/(app)/layout.tsx` e `app/(app)/(admin)/layout.tsx` (criados pela 001 com o comentário "la 035 pone aquí…") recebem `requireUser()`/`requireStaff()`.

### A-035-07 — Tamanhos de campo, grupos e `/accounts/`
- Tipo: modelo · Impacto: baixo
- Evidência: `users/migrations/0001_initial.py` (`password` 128, `username` 150, `first_name`/`last_name` 150, `email` 254); `settings/common.py` `COMPANY_ADMIN_GROUPS=['Administrador de Empresa']`, sem `SESSION_COOKIE_AGE`; `asi-backend/urls.py` `accounts/` → `django.contrib.auth.urls`, sem template `registration/` nem link no `login.html`.
- Pacote: tamanhos perdidos; open questions sobre sessão e grupos; `/accounts/` sem destino (A-85).
- Correção: tamanhos no design e validação (email ≤ 254, username ≤ 150); só "Administrador de Empresa" dá acesso web (o grupo "admin" é semeado por D-04, mas sozinho não dá acesso); `SESSION_TTL` padrão 14 dias confirmado; `/accounts/` (recuperar senha do Django) fora de escopo: nenhuma tela do legado o usa.

## Decisões

### D-035-01 — Texto das mensagens padrão do simplejwt/DRF

- Change: 035-auth-and-access · Achados: A-035-02, A-035-03 · Data: 2026-12-17
- Impacto: baixo · Confiança: baixa
- Depende de: nenhuma · Commit: —

**Cenário:** Luis digita a senha errada no app. O legado responde 401 com a mensagem padrão do simplejwt, que o Django traduz conforme o idioma pedido pelo celular. O código da biblioteca e as traduções não estão entre os arquivos retidos.

**Evidência:** `main/api.py` usa `TokenObtainPairView` sem mensagem própria; `settings/common.py` `LANGUAGE_CODE='es-co'` + `LocaleMiddleware`; tradução não verificado.

**Opções**
- [x] **A (recomendo):** usar o texto original (msgid) das bibliotecas: login `401 {"detail": "No active account found with the given credentials"}`, sem credencial `401 {"detail": "Authentication credentials were not provided."}`, cada um com `// TODO(review)` ← **escolhida**
- [ ] **B:** usar uma tradução em espanhol escrita por nós
- [ ] **C:** usar "Usuario o contraseña inválidos." da web também no app

**Por que A:** é o único texto que se pode citar da fonte; o app decide pelo código HTTP (401/452), não pelo texto. O custo é que o app pode mostrar uma frase em inglês onde o legado talvez mostrasse em espanhol.

**Se trocar depois:** trocar duas constantes em `lib/auth/jwt.ts` e os testes que as conferem.

**Revisão do João:** pendente

Linha para o `config.yaml`: `D-035-01 Mensagens padrão do simplejwt/DRF no texto original (msgid) com // TODO(review): login 401 "No active account found with the given credentials"; sem credencial 401 "Authentication credentials were not provided."; token inválido 452 "token_not_valid".`

### D-035-02 — Tipos de conteúdo aceitos por login, refresh e logout do app

- Change: 035-auth-and-access · Achados: A-035-02 · Data: 2026-12-17
- Impacto: médio · Confiança: média
- Depende de: D-10 · Commit: —

**Cenário:** O app Flutter publicado manda `POST /api/main/login/` com `email=luis@x.co&password=…` em `application/x-www-form-urlencoded`. A guarda de escrita da 001 só aceita JSON e responderia 415; o app pararia de entrar.

**Evidência:** `settings/common.py` `DEFAULT_PARSER_CLASSES` = JSON, Form e MultiPart; o formato que o app envia: não verificado. `lib/api/request-guard.ts` (001) aceita só JSON ou multipart por opção.

**Opções**
- [x] **A (recomendo):** os três endpoints JWT aceitam JSON, `application/x-www-form-urlencoded` e `multipart/form-data`, como o legado; acrescenta a opção `form` em `GuardOptions` (só acrescentar, sem mudar o padrão) e mantém a checagem de `Origin` ← **escolhida**
- [ ] **B:** só JSON, como as APIs de tela

**Por que A:** reproduz o legado nos caminhos que o app já usa (D-10), sem risco de CSRF: esses endpoints não dependem de cookie (corpo com senha ou token, e `Bearer`). O custo é um caminho de leitura de corpo a mais.

**Se trocar depois:** tirar a opção `form` das três rotas e os testes de form.

**Revisão do João:** pendente

Linha para o `config.yaml`: `D-035-02 Login, refresh e logout JWT (/api/main/login|refresh|logout/) aceitam JSON, form-urlencoded e multipart como o legado (opção form da guarda de escrita, Origin continua checado); APIs de tela seguem só JSON.`

## Achados e decisões da etapa Implementar (2026-12-17)

### A-035-08 — Textos do simplejwt para usuário do token inexistente ou inativo
- Tipo: regra · Impacto: baixo
- Evidência: `orquestracao/035/evidencia.md` › "Comportamento do simplejwt/DRF" (`JWTAuthentication`: usuário inativo ou inexistente → 401); texto da biblioteca não retido pelo MCP.
- Pacote: design pede `401` sem dizer o corpo.
- Correção: mesmo critério da D-035-01 (texto original da biblioteca, msgid): `401 {"detail": "User not found"}` e `401 {"detail": "User is inactive"}`, constantes em `lib/auth/jwt.ts` com `// TODO(review)`. Toda resposta 401 da guarda e do login leva `WWW-Authenticate: Bearer realm="api"`, como o DRF.

### D-035-03 — Caminhos da API com barra final (`/api/main/login/`)

- Change: 035-auth-and-access · Achados: — · Data: 2026-12-17
- Impacto: médio · Confiança: alta
- Depende de: D-10 · Commit: —

**Cenário:** O app Flutter publicado faz `POST /api/main/login/` (com a barra final, caminho do legado). O Next responde `308` para `/api/main/login`; o cliente HTTP do Dart não segue redirecionamento em POST, então o login do app falha. Medido no e2e desta change: `POST /api/main/login/` → 308.

**Evidência:** D-10 (caminhos do legado, com barra final — `044-mobile-account-api/design.md`); `main/urls.py` do legado (`login/`, `refresh/`, `logout/`); doc instalada `node_modules/next/dist/docs/app/api-reference/config/next-config-js/skipTrailingSlashRedirect.md` (com a opção, `/x` e `/x/` respondem 200 sem redirecionar).

**Opções**
- [x] **A (recomendo):** `skipTrailingSlashRedirect: true` no `next.config.ts`; `/api/*` responde com e sem barra final; o `proxy.ts` mantém para as telas o `308` que o Next já fazia (`/auth/` → `/auth`) ← **escolhida**
- [ ] **B:** `trailingSlash: true` global (todas as URLs com barra, como o Django); muda as URLs das telas da 001
- [ ] **C:** deixar o `308`; o app teria de chamar sem barra

**Por que A:** reproduz os caminhos do legado que o app já usa (D-10) sem mudar as URLs das telas. O custo é uma regra a mais no `proxy.ts`.

**Se trocar depois:** tirar a opção do `next.config.ts` e o bloco de barra final do `proxy.ts`.

**Revisão do João:** pendente

Linha para o `config.yaml`: `D-035-03 Barra final: next.config skipTrailingSlashRedirect; /api/* responde com e sem barra final (caminhos do legado, D-10, sem 308 no POST do app); telas mantêm o 308 para a forma sem barra, feito no proxy.ts.`
