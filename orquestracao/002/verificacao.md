# Verificação de 002-main-configurations

Resultado: **aprovada**. Data: 2026-12-17. Branch `change/002`, commit verificado `9ced980`.
Máquina: 4 vCPU, 7,8 GiB de RAM, Node v22.24.0. Clone limpo (`git clone --branch change/002`) em pasta nova, sem reaproveitar `node_modules`. CLI do OpenSpec instalada em pasta temporária (não estava na máquina).

## Comandos e resultados

| Comando | Resultado |
|---|---|
| `npm ci` | exit 0 |
| `npm test` (Vitest) | 16 arquivos, 82 testes passaram |
| `npm run typecheck` | exit 0 |
| `npm run lint` | exit 0, sem avisos |
| `openspec validate 002-main-configurations --strict` | `Change '002-main-configurations' is valid` |
| `git diff --check 682ae76..HEAD` | exit 0 |
| `prisma migrate deploy` em SQLite novo + `prisma migrate diff --from-config-datasource --to-schema` | migração `20261217225759_002_main_configuration` aplicada; "No difference detected" (exit 0) |
| `npx playwright test` (instala Chromium; build de produção + SQLite temporário) | 8 passaram, 4 omitidos por perfil (previsto no `playwright.config.ts`); o build de produção do Next compilou |
| Smoke: `npm run start` com `DATABASE_URL=file:/tmp/v/smoke.db` descartável, 2 linhas semeadas | ver abaixo |

- Tarefas de `tasks.md`: 12 marcadas `[x]`, nenhuma aberta.
- Cenários: os 18 `#### Scenario:` de `specs/main-configurations/spec.md` têm o nome literal nos testes (checagem por script, nenhum faltando).
- A change não cita RK em `tasks.md` (declarado na tarefa 5.2; `searchKnowledge` do pacote trouxe 0 regras). `lib/configuration.ts` guarda os comentários de rastreio.

## Smoke (app construída, banco descartável)

| Chamada | Resultado |
|---|---|
| `GET /api/health` | 200 `{"status":"ok"}` |
| `GET /api/main/configurations` (pública, sem login) | 200, devolve as 2 linhas semeadas (`PROXIMITY_DISTANCE`=120, `ONLY_EMERGENCIES_WITHIN_ZONE`=OFF) |
| `GET /api/main_configurations` (administração, sem identidade) | 401 |
| `POST /api/main_configurations` e `DELETE /api/main_configurations/1` sem identidade | 401 nos dois, comportamento provisório da D-002-05 até a 035 |
| `GET /main_configurations`, `/new`, `/1/edit` | 200 (página renderiza) |

## Prints (smoke)

`orquestracao/002/smoke/`: `lista-`, `formulario-` e `edicao-` a `1366.png` e `390.png`. Nos seis, a estrutura comum aparece (menu lateral, caminho "Administración > Configuraciones", título e ação "Nuevo") e o corpo mostra "No tienes acceso a esta sección.", porque sem a 035 não há sessão de pessoal autorizado (D-002-05). A largura do documento é 1366 e 390, sem rolagem horizontal da página. A tabela da lista e o formulário preenchido **não foram vistos no navegador** (ver abaixo).

## Não verificado

- Lista com dados, formulário (validação, salvar, excluir) e fluxo de edição **no navegador**: dependem de sessão de pessoal da 035, ainda não juntada. Cobertos só pelos testes de componente (jsdom) com handlers reais e SQLite descartável. O guia visual (filtros, paginação, foco, contraste) a 1366/390 não pôde ser auditado nessas telas.
- Autorização efetiva do pessoal com a guarda real da 035: pendente da 035 (registrado na revisão).
- `docker compose up --build`: não executado nesta verificação (herdado da 001).
- Contraste e navegação por teclado: sem auditoria automatizada.
