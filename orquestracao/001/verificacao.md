# Verificação de 001-project-foundation

Resultado: **aprovada**. Data: 2026-12-17. Branch `change/001`, commit verificado `5463739`.
Máquina: 4 vCPU, 7,8 GiB de RAM, Node v22.24.0, npm 10.9.9.
Clone limpo (`git clone --branch change/001`) em pasta nova, sem reaproveitar `node_modules`.

## Comandos e resultados

| Comando | Resultado |
|---|---|
| `npm ci` | exit 0 |
| `npm test` (Vitest) | 9 arquivos, 49 testes passaram |
| `npm run typecheck` | exit 0 |
| `npm run lint` | exit 0, sem avisos |
| `openspec validate 001-project-foundation --strict` | `Change '001-project-foundation' is valid` |
| `git diff --check 77096c3..HEAD` | exit 0 |
| `npm run test:e2e` (build de produção + SQLite temporário novo) | 8 passaram, 4 omitidos por perfil (previsto no `playwright.config.ts`: cenários de desktop só no desktop-1366, de celular só no mobile-390) |
| Smoke: `npm run start` com `DATABASE_URL=file:/tmp/smoke.db` descartável | `/api/health` 200 `{"status":"ok"}`, `/` 200, título "Inicio · Chilasi" |

- Todas as 19 tarefas de `tasks.md` estão marcadas `[x]`, nenhuma aberta.
- Cada `#### Scenario:` coberto pelos testes e2e/Vitest listados acima (nomes literais "Requirement: … › Scenario: …" na saída do Playwright).
- RK-44f00407de5a (única citada em tasks) tem comentário no código (1 arquivo).
- O schema Prisma da 001 não tem `model` (A-001-01), então não há migração a comparar com o schema.

## Prints (smoke)

`orquestracao/001/smoke/inicio-1366.png` e `inicio-390.png`. A 1366 px aparecem a marca "Chilasi", o botão de menu, o caminho "Inicio", o título e a mensagem de boas-vindas. A 390 px o menu lateral fica recolhido atrás do botão e a largura do documento é 390 (sem rolagem horizontal). A fundação não tem tela de lista nem de formulário, então não há print delas; elas nascem nas changes de entidade.
Observação: o menu lateral está sem itens porque os itens de operação dependem das rotas e das guardas das changes seguintes (A-06 e A-07; 035). Não é falha desta change.

## Não verificado

- `docker compose up --build` e o health dentro do contêiner: o cliente Docker local não conecta ao serviço nesta máquina. Foi verificado por quem implementou na tentativa 2 (base válida 200, inacessível 503), mas não refeito aqui nem na tentativa 3.
- Persistência em SQLite de uma rota de entidade (D-001-03): só existe o almacén em memória nos testes; fica para a primeira change de entidade.
- Contraste de cor e navegação por teclado além do foco do botão de menu: sem auditoria automatizada.
