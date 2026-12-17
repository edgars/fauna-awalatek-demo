# Relatório — Implementar 002-main-configurations (tentativa 2)

Data: 2026-12-17 · Branch: `change/002` · Corrige a revisão 1 (`orquestracao/002/revisao.md`).
O relatório da tentativa 1 está no histórico do git (commit `2c6126a`).

## Itens da revisão

| Item | Teste que falhava antes | Correção |
|---|---|---|
| 1 (alta) — acesso administrativo sem autorização efetiva | `tests/api/main-configurations-access.test.ts` "D-002-05: sin identidad verificada las cinco rutas responden 401 y nada cambia" (antes: `[200, 201, 200, 500, 204]`) e "las pantallas no tienen acceso…" (antes: `hasAdminAccess` não existia); `tests/components/main-configurations-access.test.tsx` (lista, alta e edição com a guarda real) | `lib/api/admin-guard.ts`: `hasAdminAccess()` devolve `false` e `assertAdminApi` lança `401 {"detail": "Las credenciales de autenticación no se proveyeron."}` até a change seguinte à 035 ligar `requireStaff` nesse ponto único. Telas de alta e edição (`_components/guarded-forms.tsx`) mostram "No tienes acceso a esta sección." antes de ler o registro; a lista mostra o mesmo pelo 401 da API. A API pública continua sem login (teste "la API pública sigue sin login"). Decisão **D-002-05**, que substitui a D-002-01. |
| 2 (média) — inteiros aceitos pelo legado viravam 50 | `tests/api/main-configurations-reader.test.ts` "A-002-08: enteros que acepta int() de Python…" (antes: `+120` → 50) | `lib/configuration.ts#parsePythonInt` segue a sintaxe de `int(str)` do Python: espaços nas pontas, sinal `+`/`-`, dígitos decimais (inclusive Unicode) com `_` simples entre eles. `+120` → 120, `1_200` → 1200; `1__200`, `12.5`, `1e3`, `0x10`, vazio → 50. Achado **A-002-08**; a linha do `design.md` foi alinhada (spec intocado). |

Os testes do caminho autorizado (`tests/api/main-configurations.test.ts`, `tests/components/main-configurations.test.tsx`) agora simulam explicitamente um administrador verificado com `vi.mock("@/lib/api/admin-guard")`; o cenário "Todas las rutas pasan por el punto de acceso" continua trocando a guarda por uma que rejeita com 403.

Ajuste ligado à D-002-04: a edição lê `params` antes da guarda para o segmento continuar por requisição (sem isso o `next build` volta a falhar pela barra lateral da 001); o registro só é lido depois da guarda.

## Executado (com resultado)

| Verificação | Resultado |
|---|---|
| `npx vitest run` (suíte inteira) | 16 arquivos, 82 testes, todos verdes |
| `npm run typecheck` | ok |
| `npm run lint` | ok |
| `npm run build` | ok |
| `openspec validate 002-main-configurations --strict` | válida |
| `git diff --check` | ok |
| Smoke no servidor de produção | `POST` e `GET /api/main_configurations` → 401 com a mensagem acima; `GET /api/main/configurations` → 200; `/main_configurations/new` e `/1/edit` mostram "No tienes acceso a esta sección." |

## Não executado / limites

- Acesso **permitido** com a guarda real e o 403 de quem não é staff: dependem da 035; ficam para a change que ligar `requireStaff` (registrado na D-002-05).
- Até a 035, ninguém usa as telas de Configuraciones na `build/volund`; por isso os prints do Verificar mostram o estado "sem acesso", a menos que a verificação simule um administrador.
- E2E Playwright e prints: não rodados (etapa Verificar).
- Observação da revisão não bloqueante: o teste de edição monta o formulário direto, sem navegar da lista para a rota dinâmica; mantido.
