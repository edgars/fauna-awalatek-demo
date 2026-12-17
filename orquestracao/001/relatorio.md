# Relatório — Implementar — 001-project-foundation

## Tentativa 3 — correção da revisão 2 (2026-12-17)

Base: `orquestracao/001/revisao.md` (revisão 2, resultado "corregir", 2 achados bloqueantes). Cada item ganhou teste que falhou antes da correção e passa agora. Achado A-001-14.

| Item da revisão | Teste (falhou antes, passa agora) | Correção |
|---|---|---|
| 1. `/api/health` devolvia 200 com migração falha | `tests/e2e/startup.spec.ts` › "Scenario: Base de datos inaccesible (migración fallida)": cria um SQLite descartável com uma migração falha registrada em `_prisma_migrations` (P3009 no `prisma migrate deploy`) e sobe `npm run start`. Antes (rota antiga, rodado nesta tentativa): `Expected: 503, Received: 200`. Agora: `/api/health` → `503 {"status":"error"}` e `/` → 503. O cenário do arquivo inacessível continua passando. | `app/api/health/route.ts`: com `DB_UNAVAILABLE=1` (qualquer falha de migração no arranque) responde 503 antes do `SELECT 1`. `scripts/start.mjs`: só comentário e mensagem de log atualizados. |
| 2. Seletor mantinha o nome do registro anterior ao trocar o valor | `tests/components/form.test.tsx` › "Lookup con cambio de valor (revisión 2, ítem 2)": (a) mesma instância de `value=1/"Colombia"` para `value=2/"Ecuador"`; (b) escolher "Colombia" e depois o pai trocar o valor para 2 sem rótulo. Antes: os dois mostravam "Colombia". Agora: "Ecuador". | `components/form/lookup.tsx`: o rótulo escolhido fica guardado com o id escolhido e só vale enquanto `value` for esse id; senão usa `selectedLabel` ou busca o nome do valor atual. `MultiSelect` não tem esse estado (é controlado pela lista com rótulos) e não mudou. |

### Executado na tentativa 3

| Comando | Resultado |
|---|---|
| `npm test` | 9 arquivos, 49 testes, todos passando (47 anteriores + 2 novos) |
| `npx playwright test tests/e2e/startup.spec.ts --project desktop-1366` com a rota antiga | 1 passou, 1 falhou (`Received: 200`): prova do item 1 |
| `npm run test:e2e` (com build de produção no webServer) | 8 passaram, 4 pulados de propósito por tamanho de tela |
| `npm run typecheck` · `npm run lint` · `git diff --check` | sem erros |
| `openspec validate 001-project-foundation --strict` | válida |

### Não executado / observações da tentativa 3

- Imagem Docker não reconstruída nesta tentativa (disco com 5 GB livres). O contêiner usa o mesmo `scripts/start.mjs` e a mesma rota cobertos pelo e2e; a checagem de Docker da tentativa 2 continua sendo a última feita.
- D-001-03 (edição parcial persistida em SQLite): mantida como observação não bloqueante, como na revisão 2; fica para a primeira change com tabela (035).

---

## Tentativa 2 — correção da revisão 1 (2026-12-17)

Base: `orquestracao/001/revisao.md` (resultado "corregir", 3 achados bloqueantes). Cada item ganhou um teste que falhava antes da correção.

| Item da revisão | Teste (falhou antes, passa agora) | Correção |
|---|---|---|
| 1. Saúde inacessível com SQLite inacessível no arranque | `tests/e2e/startup.spec.ts` › "Scenario: Base de datos inaccesible": sobe `npm run start` de verdade sobre o build, com `DATABASE_URL=file:/dev/null/fauna-review.db`, e consulta por HTTP. Antes: o servidor saiu com código 1. Agora: `/api/health` → `503 {"status":"error"}` e `/` → `503`. | `scripts/start.mjs` substitui o encadeamento com `&&` (e o `scripts/check-env.mjs`): valida o ambiente, aplica `prisma migrate deploy` antes de servir e sobe sempre; se a migração falha, define `DB_UNAVAILABLE=1` e `proxy.ts` bloqueia as rotas normais com `503 {"detail": "Servicio no disponible."}`, deixando só `/api/health`. `package.json` (`start`) e `Dockerfile` (`CMD … start.mjs standalone`) usam o script. Achado A-001-13. |
| 2. Seletor mostrava o id como nome | `tests/components/form.test.tsx` › "Lookup sin nombre resoluble": registro `{id: 42, header_title: "Columna"}` sem `getLabel`. Antes: o botão e a opção mostravam `42`. Agora: "Sin nombre"; com `getLabel={(r) => r.header_title}` mostra "Columna" e envia `42`. | `components/form/use-options.ts`: `defaultLabel` usa só `name`/`label`/`title` em texto e cai em `MISSING_LABEL = "Sin nombre"`; `resolveLabel` garante rótulo não vazio para opções e para o registro escolhido (vale para `Lookup` e `MultiSelect`). O id fica só no valor enviado. |
| 3. Linhas de um ponto passavam na validação | `tests/unit/geo.test.ts` › "rechaza líneas con menos de dos posiciones": `MultiLineString` e `LineString` de um ponto, anel de polígono com 3 posições e anel aberto. Antes: `ok: true`. Agora: rejeitados com mensagem; linha válida dá distância finita. | `lib/geo.ts`: validação por tipo (`checkLine` exige ≥ 2 posições; `checkRing` exige ≥ 4 posições e anel fechado), antes de qualquer cálculo. |

### Executado na tentativa 2

| Comando | Resultado |
|---|---|
| `npm test` | 9 arquivos, 47 testes, todos passando (44 anteriores + 3 novos) |
| `npm run test:e2e` | 7 passaram, 3 pulados de propósito por tamanho de tela; inclui o build de produção (`npm run build`) no webServer |
| `npm run typecheck` · `npm run lint` · `git diff --check` | sem erros |
| `docker compose up --build`, base válida | `/api/health` → `200 {"status":"ok"}`, `/` → 200 |
| `docker compose up`, `DATABASE_URL="file:/dev/null/fauna.db"` | contêiner fica de pé; `/api/health` → `503 {"status":"error"}`, `/` → 503 |
| `node scripts/start.mjs` sem `DATABASE_URL` | sai com 1 nomeando `DATABASE_URL` |
| `openspec validate 001-project-foundation --strict` | válida |

### Não executado / observações da tentativa 2

- Observação da revisão sobre D-001-03 (edição parcial persistida em SQLite): não bloqueante e não alterada. A 001 não tem tabela; a rota em memória é a que a task 3.1 pede. A primeira change com tabela (035) deve cobrir o `PATCH` contra o banco.
- `npm run start` local ainda usa `next start` com `output: "standalone"` e o Next mostra um aviso recomendando `server.js`; funciona (e2e verde). O contêiner usa `server.js`.
- Para reconstruir a imagem, apaguei caches de build e imagens Docker antigas deste projeto (o disco tinha enchido); nada do repositório foi apagado.

---

## Tentativa 1

- Data: 2026-12-17 · Branch: `change/001` · Tentativa: 1 (sem reprovação anterior)
- Commit de partida: `2cde14e` (Preparar)

## O que foi construído

| Task | Entrega |
|---|---|
| 1.1 | App Next.js 16.5.3 (App Router, TypeScript estrito, ESLint, Tailwind 4, sem `src/`), `npm`, `package-lock.json`; `.gitignore` com `.env`, `data/`, `node_modules/`, `.next/`, `generated/`, saídas de teste. `next.config.ts`: `output: "standalone"`, `agentRules: false` (o Next não reescreve o `AGENTS.md`). |
| 1.2 | shadcn/ui 4.24.1 (estilo `base-nova`): button, input, textarea, select, command, popover, calendar, switch, table, pagination, alert-dialog, sonner, sidebar, sheet, breadcrumb, dropdown-menu, badge, skeleton, card, label, checkbox + `field` no lugar de `form` (A-001-10). `<html lang="es">`, `<Toaster/>` e `TooltipProvider` em `app/layout.tsx`. Textos acessíveis em inglês dos componentes gerados traduzidos (menu, fechar, paginação). |
| 1.3 | Prisma 7.10.1 + sqlite (A-001-11): `prisma/schema.prisma` sem `model`, `prisma.config.ts` com `DATABASE_URL`, `lib/db.ts` (cliente único por URL, adaptador `better-sqlite3`). `npm run start` = valida o ambiente → `prisma migrate deploy` → `next start`. |
| 1.4 | Vitest 5 (`npm test`, jsdom por arquivo nos testes de componente) com `tests/helpers/db.ts` (sqlite descartável + `migrate deploy`); Playwright 1.66 (`npm run test:e2e`) constrói e sobe a app com sqlite temporário novo, projetos 1366 px e 390 px. |
| 1.5 | `GET /api/health`: `SELECT 1` → `200 {"status":"ok"}`; falha → `503 {"status":"error"}`. |
| 2.1–2.2 | `components/app-shell/` (`AppShell`, `AppSidebar` com marca "Chilasi", `PageHeader`, `Breadcrumbs`); `app/(app)/layout.tsx`; `app/(app)/(admin)/layout.tsx` vazio para a 035; `/` "Inicio" provisório. Título do documento `"<título> · Chilasi"`. Barra lateral vira `Sheet` abaixo de 768 px. |
| 2.3 | `lib/navigation.ts` (`NavItem`, `NAV_GROUPS`, `NAV_ITEMS = []`, `getNavigation(user, items?)`). |
| 2.4 | `components/states/` (`LoadingState`, `EmptyState`, `ErrorState` com "Reintentar", `ForbiddenState` com `// RK-44f00407de5a`). |
| 2.5 | `components/data/` (`DataTable`, `ResourceTable` com estados e paginação "Página X de Y" + total, `ListFilters`, `PaginationBar`); `components/form/` (`Field`, `Lookup`, `MultiSelect`, `DateField`, `DateTimeField`, `ReadonlyField`, `useEntityForm`/`EntityForm`: Guardar desabilitado durante o envio, confirmação com `sonner`, edição envia só o diff — `lib/form/diff.ts`). |
| 3.1–3.2 | `lib/api/` (`handler.ts` `withApi`/`readJson`, `errors.ts` forma DRF, `pagination.ts` + `page.ts` size 100/máx. 100, `patch.ts` parcial+estrito sem preencher `default`, `request-guard.ts` Origin/415, `client.ts` para as telas). Mensagens do zod em espanhol (`lib/zod.ts`). |
| 4.1 | `lib/env.ts` (zod: `DATABASE_URL`, `APP_BASE_URL`, `PORT`), `.env.example` comentado, `instrumentation.ts` e `scripts/start.mjs` falham nomeando a variável. Nenhum segredo versionado. |
| 4.2 | `Dockerfile` multi-etapa (`node:22-slim`, OpenSSL para o motor de migração do Prisma, saída `standalone`) e `docker-compose.yml` com um serviço `app`, `env_file: .env`, volume `fauna-data` em `/app/data`. |
| 5.1–5.2 | `lib/format.ts` (`formatDate` em UTC, `formatDateTime` em America/Bogota, `formatNumber`, `formatMoney` `COL`, `parseDateInput`, `parseDateTimeInput`, máscaras); `DateField` com máscara `DD/MM/YYYY`, `Calendar` em espanhol e "Fecha inválida. Use DD/MM/YYYY.". |
| 5.3 | `lib/geo.ts` com `@turf/turf` (`parseGeometry`, `pointInGeometry`, `distanceToGeometryMeters`, `centroid`). |
| 6.1–6.2 | Um teste por `#### Scenario:` com o nome literal (tabela abaixo); `openspec validate --strict` passa. |

## Executado (com resultado observado)

| Comando | Resultado |
|---|---|
| `npm test` | 9 arquivos, 44 testes, todos passando |
| `npm run test:e2e` | 6 passaram, 2 pulados de propósito (cenário só de 1366 px ou só de 390 px em cada projeto) |
| `npm run typecheck` | sem erros |
| `npm run lint` | sem erros nem avisos |
| `npm run build` | verde; `/` estática, `/api/health` dinâmica |
| `docker compose up --build` | contêiner sobe, `prisma migrate deploy` → "No pending migrations", `/app/data/fauna.db` criado no volume, `GET /api/health` → `200 {"status":"ok"}`, `GET /` → 200 |
| `node scripts/start.mjs` sem `DATABASE_URL` (tentativa 2) | sai com 1 e mensagem que nomeia `DATABASE_URL` |
| `openspec validate 001-project-foundation --strict` | `Change '001-project-foundation' is valid` |

Prints conferidos a olho (gerados pelo e2e em `test-results/`, não versionados): Inicio a 1366 px com barra lateral e marca; a 390 px com a barra oculta e o menu aberto pelo botão.

## Cenários e testes

| Cenário | Teste |
|---|---|
| Arrancar con la base vacía | `tests/api/health.test.ts` + `tests/e2e/app-shell.spec.ts` |
| Base de datos inaccesible | `tests/api/health.test.ts` |
| Página inicial | `tests/e2e/app-shell.spec.ts` (1366 px) |
| Pantalla estrecha | `tests/e2e/app-shell.spec.ts` (390 px) |
| Lista vacía · Error al cargar | `tests/components/states.test.tsx` |
| Usuario sin rol de personal · Usuario de personal | `tests/unit/navigation.test.ts` |
| Registro vacío | `tests/components/sidebar.test.tsx` (+ unidade em `navigation.test.ts`) |
| Cuerpo inválido · Tamaño de página fuera de rango · Edición parcial · Origen ajeno · Formulario HTML simple | `tests/api/conventions.test.ts` (rota de teste em memória só em `tests/helpers/memory-route.ts`) |
| Variable obligatoria ausente | `tests/unit/env.test.ts` |
| Punto dentro de una zona · GeoJSON inválido | `tests/unit/geo.test.ts` (+ distância e centróide de caso conhecido) |
| Se muestran una fecha y un importe · Instante cerca de medianoche · Fecha guardada a medianoche UTC | `tests/unit/format.test.ts` |
| Fecha inexistente · Máscara al escribir | `tests/components/form.test.tsx` (+ `Lookup` mostra nome/envia id e formulário base envia só o diff) |

## Achados e decisões desta etapa

Registrados em `orquestracao/001/decisoes.md` antes do commit: A-001-10 (`form` → `field`), A-001-11 (Prisma 7.10.1 estável, `prisma.config.ts` + adaptador), A-001-12 (fontes do sistema, build sem rede para fontes). Nenhuma decisão `D-001-NN` nova.

## Não executado / limites

- O cenário "Arrancar con la base vacía" pelo caminho `cp .env.example .env` + `docker compose up` foi verificado manualmente (tabela acima), não por teste automatizado.
- `npm audit --omit=dev` aponta 3 avisos "high" na mesma cadeia: `effect@3.20.0` (ReDoS em `Schema.TemplateLiteral`) dentro de `@prisma/config` do CLI `prisma@7.10.1`. É usado só pelo CLI ao ler a configuração, sem entrada de usuário; a única correção oferecida é rebaixar para Prisma 6 (major). Não alterado.
- `@vitejs/plugin-react` não foi instalado (conflito de peer com `@babel/core` 8); o Vitest transforma JSX sozinho. `@types/node` fixado em 22, a versão do Node do ambiente e do contêiner.
- A imagem `runner` leva o `node_modules` completo para ter o CLI do Prisma no arranque; enxugar a imagem fica para a 034.
- Sem tabela de domínio: `prisma generate` funciona sem modelos; a primeira migração chega com a 035.
