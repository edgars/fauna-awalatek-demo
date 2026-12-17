# Relatório — Implementar 002-main-configurations (tentativa 3)

Data: 2026-12-17 · Branch: `change/002` · Corrige a revisão 2 (`orquestracao/002/revisao.md`, "Hallazgos del intento 2").
Relatórios anteriores no histórico do git (`2c6126a`, `c515498`).

## Itens da revisão 2

| Item | Teste que falhava antes | Correção |
|---|---|---|
| 1 (média) — espaços nas pontas da distância diferentes do legado | `tests/api/main-configurations-reader.test.ts` "A-002-08: enteros que acepta int() de Python…": `"\u0085120\u0085"` dava 50 (esperado 120); acrescentados `"\uFEFF120"`, `"120\uFEFF"`, `"\u200b120"` e `"\u001c120\u001f"` (todos 50) e `"\u00a0\u3000120\u2028"` (120) | `lib/configuration.ts#parsePythonInt` não usa mais `String.trim()`: aceita nas pontas só `\p{White_Space}`. Levantei com Python 3.11 todos os code points que o `int()` remove nas pontas: são exatamente os 25 da propriedade Unicode `White_Space`; o mesmo levantamento com a regex no Node dá os mesmos 25. Atenção: `str.isspace()` inclui U+001C–U+001F, que o `int()` recusa; o teste segue o `int()`. Achado **A-002-09**. |
| 2 (baixa) — documentos ainda descreviam acesso aberto | — (documentação) | `design.md`, `tasks.md` (3.1) e `proposal.md` alinhados à D-002-05: 401 provisório em toda rota de administração, telas com "No tienes acceso a esta sección.", API pública sem sessão. **`spec.md` não foi editado**: a regra do pipeline e desta etapa proíbe alterar spec fora do Preparar. O requisito continua correto quanto ao comportamento; só a referência "(D-002-01, D-06)" deve ler-se "(D-002-05, D-06)". Pedido registrado em `decisoes.md` para o Planejar/Preparar. |

## Executado (com resultado)

| Verificação | Resultado |
|---|---|
| `npx vitest run` (suíte inteira) | 16 arquivos, 82 testes, todos verdes |
| Teste do leitor (sqlite descartável) | 4/4, com os casos novos |
| `npm run typecheck` | ok |
| `npm run lint` | ok |
| `npm run build` | ok |
| `openspec validate 002-main-configurations --strict` | válida |
| `git diff --check` | ok |

## Não executado / limites

- `spec.md` com a referência antiga à D-002-01 (motivo acima).
- Acesso permitido com a guarda real e o 403 de não-staff: dependem da 035 (D-002-05).
- E2E Playwright e prints: etapa Verificar.
