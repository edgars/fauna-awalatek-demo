# Verificação de 003-main-emergencytypes

Resultado: **aprovada**. Data: 2026-12-17. Branch `change/003`, commit verificado `33e8e33`. Tentativa de implementação: 3 de 3 (a verificação passou, não há devolução).
Máquina: 4 vCPU, 7,8 GiB de RAM, Node v22.24.0.
Clone limpo (`git clone --branch change/003`) em pasta nova, `npm ci` sem reaproveitar `node_modules`.

## Comandos e resultados

| Comando | Resultado |
|---|---|
| `npm ci` | exit 0 |
| `npm test` (Vitest) | 15 arquivos, 92 passaram, 3 omitidos (acesso, condicionados à 035: D-003-05) |
| `npm run typecheck` | exit 0 |
| `npm run lint` | exit 0, sem avisos |
| `openspec validate 003-main-emergencytypes --strict` | `Change '003-main-emergencytypes' is valid` |
| `git diff --check 682ae76..HEAD` | exit 0 |
| `prisma migrate diff --from-migrations --to-schema --exit-code` | `No difference detected` (migração `20261217230119_003_main_emergencytypes`) |
| `npm run test:e2e` (`next build` de produção + SQLite temporário novo) | 29 passaram, 25 omitidos por perfil (cenários de desktop só no desktop-1366, de celular só no mobile-390, e o de 401 que depende da 035), 0 falhas |
| Smoke: o próprio e2e sobe `npm run start` com banco descartável; `/api/health` 200 | ok |

- `tasks.md`: 18 tarefas `[x]`, 0 abertas.
- Cada `#### Scenario:` aparece com o nome literal na saída do Playwright ou do Vitest (lista vazia, abrir a lista, guardar na lista, erro em célula, alta válida e sem obrigatório, modificar, trocar ícone, cancelar e confirmar exclusão, marcador padrão, lista pública, detalhe inexistente, escrita na API pública, rota fora da pasta).
- Paginação ao guardar (revisão 2) coberta por 2 casos e2e com mais de uma página: passaram.

## Prints (guia visual)

Gerados nesta execução, no clone limpo: `lista-1366.png`, `lista-390.png`, `formulario-1366.png`, `formulario-390.png` em `orquestracao/003/`.

- Lista a 1366 px: caminho "Administración › Tipos de Emergencia", título e ação principal "Nuevo" à direita, colunas ID/Nombre/Areas/Icono/Marcador, números à direita, ícones visíveis, rodapé com Guardar, total e paginação.
- Lista a 390 px: a tabela rola dentro dela mesma (coluna "Area de Incidencia" cortada dentro do quadro) e a página não rola na horizontal (o e2e confere `scrollWidth <= clientWidth`).
- Formulário a 390 px: rótulos acima dos campos, obrigatórios com asterisco, botões Guardar e Volver, sem estouro.
- Idioma dos textos: espanhol, por diretriz do autor (`openspec/config.yaml` linha 5-6, que vence o guia visual); não é desvio.

## Não verificado

- Acesso por sessão real da 035 (3 testes Vitest e 1 e2e de 401): ficam omitidos até a 035 ser juntada (D-003-05). A guarda passa por um único ponto de integração, mas nunca foi exercida com a guarda real.
- Menu lateral sem o item da tela: depende de `getNavigation` do usuário da 035; coberto só em teste unitário.
- `docker compose up --build` e o volume de `MEDIA_ROOT` no contêiner: não rodado.
- Contraste de cor e navegação por teclado além do que o e2e confere: sem auditoria automatizada.
