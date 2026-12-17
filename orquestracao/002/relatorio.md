# Relatório — Implementar 002-main-configurations (tentativa 1)

Data: 2026-12-17 · Branch: `change/002` · Primeira implementação (não havia reprovação).

## O que foi construído

| Tarefa | Arquivos |
|---|---|
| 1.1 Modelo e migração | `prisma/schema.prisma` (só o modelo `MainConfiguration`, `@@map("main_configuration")`, sem `@unique`), `prisma/migrations/20261217225759_002_main_configuration/` |
| 2.1 Leitor de chaves | `lib/configuration.ts` (`getConfigurationValue`, `isZoneRestrictionEnabled`, `getProximityDistanceMeters`, constantes; `TODO(review)` D-17, D-002-02, D-002-03) |
| 3.1 Ponto de acesso | `lib/api/admin-guard.ts#assertAdminApi` — lança `ApiError` (401/403) que o `withApi` converte; hoje não bloqueia (`TODO(review): D-002-01`) |
| 3.2–3.3 API de tela | `app/api/main_configurations/route.ts`, `app/api/main_configurations/[id]/route.ts`; validação em `lib/main-configurations/schema.ts` (obrigatório, `trim`, máx. 200) |
| 3.4 API pública | `app/api/main/configurations/route.ts`, `app/api/main/configurations/[id]/route.ts` (só GET, sem guarda, sem `id`, 404 para inexistente/não numérico) |
| 4.1 Navegação | uma linha em `NAV_ITEMS` de `lib/navigation.ts` |
| 4.2–4.4 Telas | `app/(app)/(admin)/main_configurations/page.tsx`, `new/page.tsx`, `[id]/edit/page.tsx`, `_components/configuration-list.tsx`, `_components/configuration-form.tsx` |

A change não tem `RK-…` (A-002-06), então não há comentário `// RK-` nem `getRule`.

## Achados e decisões novos (em `decisoes.md`)

- **A-002-07** — `tests/unit/navigation.test.ts` da 001 exigia `NAV_ITEMS` vazio; trocada só essa asserção por uma que vale para todas as changes. Observação para o Juntar: 003/035 podem ter tocado a mesma linha.
- **D-002-04** — `export const instant = false` na página de edição: a barra lateral da 001 lê `usePathname` fora de `Suspense` e o `next build` falhava na primeira rota com parâmetro. Sugestão para o Planejar: corrigir na fundação depois do grupo.

## Executado (com resultado)

| Verificação | Resultado |
|---|---|
| `npx vitest run` (suíte inteira) | 14 arquivos, 77 testes, todos verdes |
| Testes da change | `tests/api/main-configurations.test.ts`, `tests/api/main-configurations-public.test.ts`, `tests/api/main-configurations-reader.test.ts`, `tests/components/main-configurations.test.tsx`, `tests/unit/main-configurations-navigation.test.ts` — 28 testes |
| `npm run typecheck` | ok |
| `npm run lint` | ok, sem avisos |
| `prisma migrate dev` + `prisma migrate diff --from-migrations --to-schema` | "No difference detected." |
| `npm run build` | ok |
| `openspec validate 002-main-configurations --strict` | "Change '002-main-configurations' is valid" |
| Smoke no servidor de produção (`npm run start`, sqlite descartável) | `POST /api/main_configurations` 201; `GET /api/main/configurations/` → 308 para sem barra e `[{"key","value"}]`; `/api/main/configurations/abc` 404; `POST /api/main/configurations` 405; `/main_configurations`, `/new`, `/1/edit` 200 com título certo |

Cada `#### Scenario:` do spec (16) tem um teste com o nome literal. Os testes de tela passam pelas rotas reais e por um sqlite descartável (o `fetch` da tela é despachado ao handler da rota, `tests/helpers/main-configurations.ts`); só o `useRouter` e o `sonner` são simulados. "Guardar sin un campo obligatorio" tem a parte do formulário no teste de componente e a parte da API no teste de API.

## Não executado / limites

- **Prints a 1366 px e 390 px**: não feitos; são da etapa Verificar.
- **E2E Playwright**: não rodado (os cenários estão cobertos por testes de componente com a API real).
- **Bloqueio real 401/403**: não existe ainda; depende da 035 (D-002-01). O teste "Todas las rutas pasan por el punto de acceso" prova só que as cinco rotas passam pelo ponto único.
- **`/main_configurations/99/edit`**: mostra a página "não encontrado", mas com HTTP 200, porque o `notFound()` roda dentro do `Suspense` em streaming. Sem impacto para quem usa a tela; registro para o Revisor.
- MCP da RNC não consultado nesta etapa: a evidência do legado já estava em `evidencia.md` (Preparar) e nenhuma dúvida nova dependia do legado.
