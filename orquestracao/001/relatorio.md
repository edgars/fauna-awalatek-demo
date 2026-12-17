# Relatório — Implementar — 001-project-foundation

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
| 4.1 | `lib/env.ts` (zod: `DATABASE_URL`, `APP_BASE_URL`, `PORT`), `.env.example` comentado, `instrumentation.ts` e `scripts/check-env.mjs` falham nomeando a variável. Nenhum segredo versionado. |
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
| `node scripts/check-env.mjs` sem `DATABASE_URL` | sai com 1 e mensagem que nomeia `DATABASE_URL` |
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
