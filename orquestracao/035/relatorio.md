# Relatório — Implementar 035-auth-and-access (tentativa 3)

Data: 2026-12-17 · Branch: `change/035` · Corrige `orquestracao/035/revisao.md` (revisão 2, `5003d22`).

## Item da reprovação

| Item | Correção | Teste que falhava antes |
|---|---|---|
| Logout podia responder 200 sem ter revogado o refresh (outro logout ou rotação o revogava entre a verificação e o `blacklist`) | `blacklist` em `lib/auth/jwt.ts` agora devolve `true` só quando a sua própria atualização condicional (`blacklistedAt: null` → agora) mudou uma linha. `app/api/main/logout/route.ts` responde 200 só nesse caso; com 0 linhas cai no `400` sem corpo, como token já na blacklist. | `tests/api/auth/logout-concurrency.test.ts` › "Scenario: Logout con token inválido (revocado por otra petición entre verificar y revocar)": intercalação determinística (outra revogação logo depois da verificação); antes 200, agora 400 sem corpo. › "blacklist informa si revocó": antes `undefined`, agora `true` / `false`. |

Testes de apoio no mesmo arquivo (passavam antes também, porque as rotas não chegam a se intercalar no sqlite dos testes): três logouts simultâneos → `200, 400, 400`; logout e rotação simultâneos → só um 200.

O comportamento concorrente de `RefreshToken.blacklist()` da biblioteca do legado continua não verificado (código da biblioteca fora dos arquivos retidos).

## Executado

| Comando | Resultado |
|---|---|
| `npx vitest run` | 15 arquivos, **105/105** |
| `npx playwright test` (build de produção, 1366 e 390 px) | **27 passed**, 5 skipped (por viewport) |
| `npm run typecheck` | ok |
| `npx eslint` | ok |
| `openspec validate 035-auth-and-access --strict` | valid |

## Não executado / não verificado

- `getRule` pelo MCP nesta etapa: não chamado (as revisões 1 e 2 conferiram as quatro RK no legado); task 6.2 segue como antes.
- Pendências anteriores sem mudança: texto em espanhol das mensagens das bibliotecas (D-035-01), formato real do app (D-035-02), `create-superuser` na imagem Docker (034).

---

## Tentativa 2

Data: 2026-12-17 · Branch: `change/035` · Corrige `orquestracao/035/revisao.md` (revisão 1, `2f84c34`).

## Itens da reprovação

| Item | Correção | Teste que falhava antes |
|---|---|---|
| 1. Logout móvel aceitava cookie de sessão web sem Bearer | Nova guarda `requireBearerUser` em `lib/auth/guards.ts` (só `Authorization: Bearer`, como o JWT exclusivo do legado); `app/api/main/logout/route.ts` usa ela. `requireApiUser` continua aceitando cookie ou Bearer para as outras APIs. | `tests/api/auth/jwt.test.ts` › "Scenario: Logout sin Bearer (con cookie de sesión web válida)": antes 200, agora 401 e o refresh segue válido |
| 2. Rotação do refresh sem uso único e sem atomicidade | `rotateRefresh` em `lib/auth/jwt.ts`: numa só transação, `updateMany` com `blacklistedAt: null` exige `count === 1` (senão 452) e registra o refresh novo; falha no registro desfaz a blacklist. `app/api/main/refresh/route.ts` usa ela. | `tests/api/auth/refresh-rotation.test.ts` › "si falla el registro del refresh nuevo, el anterior sigue valiendo": antes 452, agora 200. Também: "dos rotaciones del mismo refresh ya verificado: solo una emite par" e "Scenario: Refresh reutilizado (dos peticiones simultáneas)" (200, 452, 452 e um só refresh novo registrado) |

Observação não bloqueante da revisão também atendida: o teste "Login móvil correcto" agora confere a claim `user` exata e a lista completa de claims do access.

Sobre a D-035-03: o registro foi feito no `decisoes.md` antes do código, mas os dois entraram no mesmo commit (`f2e3440`); o histórico não tem como provar a ordem. Nada a refazer.

## Executado

| Comando | Resultado |
|---|---|
| `npx vitest run` | 14 arquivos, **101/101** |
| `npx playwright test` (build de produção, 1366 e 390 px) | **27 passed**, 5 skipped (por viewport) |
| `npm run typecheck` | ok |
| `npx eslint` | ok |
| `openspec validate 035-auth-and-access --strict` | valid |

## Não executado / não verificado

- `getRule` pelo MCP nesta etapa: não chamado (a revisão 1 conferiu as quatro RK no legado); task 6.2 segue como na tentativa 1.
- Demais pendências da tentativa 1 sem mudança: texto em espanhol das mensagens da biblioteca (D-035-01), formato real do app (D-035-02), `create-superuser` na imagem Docker (034).

---

## Tentativa 1

Data: 2026-12-17 · Branch: `change/035` · Base: `4acb5bb` (Preparar). Primeira implementação, sem reprovação anterior.

## O que foi construído

| Área | Arquivos |
|---|---|
| Modelo + migração `035_auth_and_access` (users_user sem `companies`, auth_group, users_user_groups, auth_session, auth_refresh_token; semeia "Administrador de Empresa" e "admin") | `prisma/schema.prisma`, `prisma/migrations/*_035_auth_and_access/` |
| Serviços de conta: Argon2id, username derivado (RK-d7e39dcc3424), email único (RK-41e4971eabe4), tamanhos, `toPublicUser`, `canUseWeb` (D-05) | `lib/auth/password.ts`, `username.ts`, `users.ts`, `constants.ts` |
| Sessão web em tabela (D-31), cookie `fauna_session` | `lib/auth/session.ts` |
| JWT (jose, HS256): claims do legado, rotação, blacklist, 452 `"token_not_valid"` (A-035-03), mensagens D-035-01 / A-035-08 | `lib/auth/jwt.ts`, `lib/auth/body.ts` |
| Guardas `requireUser`/`requireStaff`/`requireApiUser`/`requireApiStaff` | `lib/auth/guards.ts`, layouts `app/(app)/layout.tsx` e `app/(app)/(admin)/layout.tsx` |
| `proxy.ts`: redireciona tela sem cookie para `/auth?next=`; `PUBLIC_PATHS` vazio | `proxy.ts`, `lib/auth/public-paths.ts` |
| Login web `/auth` (RK-ec0f561f4dbd, RK-44f00407de5a; sempre `/`, ignora `next`) e `/auth/logout`; link "Salir" no rodapé do menu | `app/auth/*`, `components/app-shell/app-shell.tsx` (prop `footer`, só acrescentada) |
| API `POST /api/main/{login,refresh,logout}/` (JSON, form, multipart — D-035-02) | `app/api/main/*/route.ts`, `lib/api/request-guard.ts` (opção `form`) |
| Variáveis `AUTH_SECRET` (obrigatória, ≥ 32), `SESSION_TTL`, `JWT_ACCESS_TTL`, `JWT_REFRESH_TTL` | `lib/env.ts`, `.env.example` |
| Primeiro superusuário: `npm run create-superuser -- --email … --password …` | `scripts/create-superuser.ts` |
| Componente shadcn `alert` (CLI oficial) | `components/ui/alert.tsx` |
| Dependências novas | `@node-rs/argon2`, `jose` |

## Decisões e achados desta etapa (em `orquestracao/035/decisoes.md`)

- **D-035-03** (nova, registrada antes de codificar): `skipTrailingSlashRedirect` + `proxy.ts`. Medido no e2e: `POST /api/main/login/` respondia 308, o que quebra o app móvel (caminhos com barra do legado, D-10). Agora `/api/*` responde com e sem barra; telas mantêm o 308 para a forma sem barra.
- **A-035-08**: 401 da guarda para usuário do token inexistente/inativo com os textos da biblioteca (`User not found`, `User is inactive`) e `WWW-Authenticate: Bearer realm="api"`; `ApiError` ganhou um 3º parâmetro opcional `headers` (só acrescentado).

## Mudanças em arquivos da 001 (só acréscimo)

- `tests/unit/env.test.ts`: os casos da 001 passam a informar `AUTH_SECRET` (agora obrigatória) e o resultado esperado inclui as variáveis da 035; novo teste "sem AUTH_SECRET nomeia a variável".
- `tests/e2e/app-shell.spec.ts`: cada teste entra antes como administrador de empresa (toda tela exige sessão); o teste de teclado espera o título antes do Tab (o conteúdo chega depois da checagem de sessão em `Suspense`).
- `playwright.config.ts`: `AUTH_SECRET` de teste e `E2E_TEST_PAGES=1`.
- `tests/helpers/setup.ts`: `AUTH_SECRET` padrão de teste.
- Os layouts usam `Suspense` (exigência do `cacheComponents` da 001 para ler cookie).

## Executado

| Comando | Resultado |
|---|---|
| `npx vitest run` | 13 arquivos, **97/97** verdes (34 novos em `tests/api/auth/*`, `tests/unit/public-paths.test.ts`, `tests/unit/env.test.ts`) |
| `npx playwright test` (build de produção + `npm run start`, 1366 e 390 px) | **27 passed**, 5 skipped (cenários de um só viewport), 0 falhas |
| `npm run typecheck` | ok |
| `npx eslint` | ok, 0 avisos |
| `openspec validate 035-auth-and-access --strict` | valid |
| `prisma migrate diff` (migrações × schema) | sem diferença |
| Um teste por `#### Scenario:` com o nome literal | 30/30 |
| Comentários `// RK-…` | RK-41e4971eabe4 (`lib/auth/users.ts`), RK-d7e39dcc3424 (`lib/auth/username.ts`), RK-44f00407de5a e RK-ec0f561f4dbd (`app/auth/actions.ts`); as sete RK de código morto não aparecem no código |

Prints do e2e (não versionados, em `test-results/`): `login-*.png`, `login-error-*.png`, `inicio-1366.png`, `inicio-390*.png`.

## Não executado / não verificado

- **`getRule` pelo MCP da RNC nesta etapa**: 3 falhas seguidas ("Command failed with no output") → não verificado. As quatro RK tinham sido conferidas pela Preparar (`evidencia.md`). Task 6.2 fica **desmarcada** por isso.
- Texto em espanhol das mensagens do simplejwt/DRF (D-035-01, A-035-08): `TODO(review)` no código.
- Formato que o app móvel real envia (D-035-02): não testado com o app; os três formatos são aceitos.
- `npm run create-superuser` usa `tsx` (devDependency): na imagem Docker de produção o script não roda como está; fica para a 034 (deploy) decidir como expor.
- Página `app/(app)/(admin)/prueba-administracion` é só de teste: responde 404 sem `E2E_TEST_PAGES=1`.
