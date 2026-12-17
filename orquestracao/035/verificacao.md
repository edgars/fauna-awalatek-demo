# Verificação de 035-auth-and-access

Resultado: **aprovada**. Data: 2026-12-17. Branch `change/035`, commit verificado `222a147`.
Máquina: 4 vCPU, 7,8 GiB de RAM, Node v22.24.0, npm 10.9.9.
Clone limpo (`git clone --branch change/035`) em pasta nova, sem reaproveitar `node_modules`.

## Comandos e resultados

| Comando | Resultado |
|---|---|
| `npm ci` | exit 0 |
| `npm test` (Vitest) | 15 arquivos, 105 testes passaram |
| `npm run typecheck` | exit 0 |
| `npm run lint` | exit 0, sem avisos |
| `openspec validate 035-auth-and-access --strict` | `Change '035-auth-and-access' is valid` |
| `git diff --check 682ae76..HEAD` | exit 0 |
| `prisma migrate deploy` em banco novo + `prisma migrate diff` contra `schema.prisma` | migração `20261217225931_035_auth_and_access` aplicada; "No difference detected" |
| `npm run test:e2e` (build de produção + SQLite temporário novo) | 27 passaram, 5 omitidos por perfil (previsto no `playwright.config.ts`) |
| Cobertura dos cenários | 30 `#### Scenario:` das specs, todos com título literal em `tests/`, nenhum sem teste |
| RK nas tarefas | RK-41e4971eabe4, RK-d7e39dcc3424, RK-44f00407de5a e RK-ec0f561f4dbd têm comentário `// RK-…` no código |
| Tarefas | 26 de 27 marcadas `[x]`; a 6.2 segue aberta (ver Não verificado) |

## Smoke (build de produção, `DATABASE_URL=file:/tmp/v35/smoke.db` descartável)

- `/api/health` 200 `{"status":"ok"}`.
- Superusuário criado por `npm run create-superuser`.
- `GET /` sem sessão: 307 para `/auth?next=%2F`.
- `POST /api/main/login/` com credencial certa: 200 com `access` e `refresh`; com senha errada: 401 `No active account found with the given credentials`.
- No navegador, a 1366 px e a 390 px: login com senha errada mostra "Usuario o contraseña inválidos."; login certo leva a `/` com o título "Inicio". Largura do documento igual à da janela (sem rolagem horizontal).
- Prints em `orquestracao/035/smoke/`: `login-1366.png`, `login-390.png`, `login-erro-1366.png`, `login-erro-390.png`, `inicio-logado-1366.png`, `inicio-logado-390.png`.

## Observação

Depois de um erro de login o formulário limpa o campo de usuário (o campo de senha mantém o valor). Não viola nenhum cenário da spec; fica como ponto de usabilidade para quem revisa.

## Não verificado

- Tarefa 6.2, parte `getRule` no MCP da RNC: não há MCP nesta máquina. A revisão (`revisao.md`) registra a conferência das quatro RK no legado; aqui só foi refeita a validação `--strict`. A tarefa continua `[ ]` no `tasks.md` (só a etapa de implementação o altera).
- Concorrência da biblioteca do legado (SimpleJWT) na rotação de refresh e traduções do despliegue legado: sem acesso ao legado.
- `docker compose up --build`: não executado nesta verificação.
- Contraste de cor e navegação por teclado além do que os testes e2e cobrem: sem auditoria automatizada.
- Telas de lista e de formulário de entidade: não existem nesta change (só login e início).
