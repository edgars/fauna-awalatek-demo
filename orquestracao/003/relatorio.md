# Relatório — Implementar — 003-main-emergencytypes

## Tentativa 3 — correção da revisão 2 (2026-12-17)

Base: `orquestracao/003/revisao.md` (segunda revisão, "corrigir", 1 achado P2). Nenhuma decisão nova,
nenhum spec alterado. A guarda de pessoal continua pendente da 035 (D-003-05), sem mudança.

| Item da revisão | Teste (falhou antes, passa agora) | Correção |
|---|---|---|
| P2 — o "Guardar" da lista recarregava a página capturada antes do envio e o paginador seguia ativo: trocar para a página 2 durante o `PATCH` voltava para a página 1 | `tests/e2e/emergency-types.spec.ts` › "Revisión 2 — guardar en la lista con más de una página" › "la página elegida se mantiene tras el guardado": 101 tipos (2 páginas), `PATCH` segurado com `page.route`, tentativa de ir à página 2 durante o envio. Antes: falhou (`getByText('Página 1 de 2')` não encontrado: a página tinha mudado durante o envio). Agora: a página fica na 1 durante o envio, o valor salvo aparece, depois o paginador volta e a página 2 se mantém (1 linha). Segundo teste: salvar, ir à página 2 e conferir que ela se mantém e que a última consulta pediu `page=2` | `components/data/pagination-bar.tsx`: prop opcional `disabled` (só acréscimo; padrão igual ao anterior). `components/emergency-types/emergency-types-list.tsx`: paginador `disabled` e `onPageChange` ignorado enquanto salva; a recarga só aplica a resposta se a página pedida ainda é a visível (`currentPage` em ref), então nenhuma resposta atrasada de outra página sobrescreve a lista |

### Executado na tentativa 3

| Comando | Resultado |
|---|---|
| `npx playwright test tests/e2e/emergency-types.spec.ts --project desktop-1366 -g "Revisión 2"` antes da correção | 1 falhou (página mudou durante o envio): prova do achado |
| o mesmo depois da correção | 2 passaram |
| `npm test` | 92 passaram, 3 pulados (acesso da API, até a 035) |
| `npm run test:e2e` (com build de produção) | 29 passaram, 25 pulados (por tamanho de tela e o teste de 401 até a 035) |
| `npm run typecheck` · `npm run lint` · `git diff --check` | sem erros |
| `openspec validate 003-main-emergencytypes --strict` | válida |

### Não executado / observações da tentativa 3

- O teste de componente temporário da revisão não está no repositório; reproduzi o achado pelo e2e acima. Com o paginador bloqueado, a sequência páginas 1, 2, 1 da revisão não é mais alcançável pela tela; a checagem da página atual na recarga cobre a resposta atrasada.
- Guarda de pessoal: igual à tentativa 2 (pendente da 035).

---

## Tentativa 2 — correção da revisão 1 (2026-12-17)

Base: `orquestracao/003/revisao.md` (resultado "corrigir", 3 achados). `lib/auth/guards.ts` ainda não
existe na branch (a 035 está em Preparar), então a guarda continua pendente por D-003-05. Nenhuma decisão
nova; nenhum spec alterado.

| Item da revisão | Teste (falhou antes, passa agora) | Correção |
|---|---|---|
| 1. P1 — acesso só testava GET da lista e POST, com a guarda simulada; e2e sem sessão de pessoal | `tests/api/emergency-types-access.test.ts` reescrito: "Scenario: Usuario sin rol de personal" (403 nos 5 handlers, base intacta), "Scenario: Sin sesión" (401 nos 5, base intacta) e "personal y superusuario acceden a los cinco handlers", todos com a **guarda real** e **sessões reais** (`tests/helpers/staff-session.ts`: usuário em `users_user`, linha em `auth_session` com SHA-256 do token, cookie `fauna_session`, conforme design/tasks da 035). Ficam pulados enquanto `lib/auth/guards.ts` não existe. **Prova numa cópia descartável com a 035 simulada** (modelos `UsersUser`/`AuthSession` do design e `requireApiStaff` pelo contrato, nada commitado): com o ponto de guarda vazio, os 2 cenários falharam (`GET lista: expected 200 to be 403` / `to be 401`); ligado, `tests/api` inteiro passou (42); tirando a guarda só do `DELETE`, falharam apontando `DELETE: expected 204 to be 403/401`. O e2e da change também passou na cópia (18 ok, incluindo o 401 sem sessão) | Os 5 handlers chamam `requireEmergencyTypesStaff(request)` (`lib/emergency-types-access.ts`, `// D-06`) antes de qualquer leitura; o `TODO(035)` fica num só lugar (`await requireApiStaff(request)` e `/media/` em `PUBLIC_PATHS`). Testes de API mandam a sessão de pessoal por padrão quando as tabelas da 035 existem. E2E: `page` e `request` levam a sessão de pessoal (criada por `tests/helpers/create-session-cli.ts` no banco do e2e); rotas públicas (`/api/main/emergencies`, `/media`, `/static`) usam o contexto `anon`, sem cookie; teste novo de 401 sem sessão na API de tela, que roda quando a 035 existir |
| 2. P2 — "Guardar" da lista podia descartar o que se digitava durante o envio | e2e "no se pierde lo tecleado mientras se guarda" (segura o `PATCH` com `page.route`). Antes: `expect(locator).toBeDisabled() failed — Received: enabled` | `components/emergency-types/emergency-types-list.tsx`: células `disabled` enquanto salva; ao terminar, só os rascunhos das linhas enviadas e salvas são descartados |
| 3. P2 — falha depois de criar o arquivo deixava carga parcial | `tests/api/emergency-types-cleanup.test.ts`: (a) `storeUpload` com conteúdo que faz `writeFile` falhar depois do `open(..., "wx")`; (b) alta em que o segundo arquivo falha. Antes: os dois com `expected [ Array(1) ] to deeply equal []` (arquivo parcial no disco). Agora: nenhum arquivo, fila revertida, 500 | `lib/media.ts#storeUpload`: se a escrita ou o fechamento falham, remove o arquivo que criou antes de propagar o erro; o serviço já removia os anteriores e revertia a transação |

### Executado na tentativa 2

| Comando | Resultado |
|---|---|
| `npm test` | 15 arquivos, 92 passaram, 3 pulados (acesso da API, até a 035) |
| `npm run test:e2e` (com `npm run build` de produção) | 27 passaram, 23 pulados (por tamanho de tela e o teste de 401 até a 035) |
| `npx playwright test tests/e2e/emergency-types.spec.ts --project desktop-1366 -g "ítem 2"` antes da correção | 1 falhou (`Received: enabled`): prova do item 2 |
| Cópia descartável com a 035 simulada | descrito no item 1 |
| `npm run typecheck` · `npm run lint` · `git diff --check` | sem erros |
| `openspec validate 003-main-emergencytypes --strict` | válida |

### Não executado / observações da tentativa 2

- A guarda real não está ligada: depende da 035 (D-003-05). Ao juntar, trocar o corpo de
  `requireEmergencyTypesStaff` por `await requireApiStaff(request)` e acrescentar `/media/` a `PUBLIC_PATHS`.
- Os helpers de sessão seguem o contrato escrito da 035 (nomes `UsersUser`/`AuthSession`, colunas e cookie
  `fauna_session`). Se a implementação da 035 mudar algum desses nomes, os testes falham de forma explícita
  e o ajuste fica em `tests/helpers/staff-session.ts`.
- A simulação da 035 provou o mecanismo, não a 035 real.

---

## Tentativa 1 — implementação inicial (2026-12-17)

Branch `change/003`, base `8d0012a` (Preparar). Merge de `origin/build/volund` no início: já estava em dia
(`Already up to date`). `lib/auth/guards.ts` **não existe** (035 ainda não juntada): aplicado o ramo
"sem guarda" de D-003-05. Sem reprovação anterior. Todas as 18 tarefas de `tasks.md` marcadas.

### O que foi construído

| Parte | Arquivos |
|---|---|
| Tabela `main_emergencytypes` (A-17) e migração | `prisma/schema.prisma` (`EmergencyType`), `prisma/migrations/20261217230119_003_main_emergencytypes/` |
| `MEDIA_ROOT` opcional (padrão `./data/media`) | `lib/env.ts`, `.env.example` |
| Armazenamento de arquivos (D-003-01, D-003-02) | `lib/media.ts` (firma de bytes PNG/JPEG/GIF/WEBP, 5 242 880 bytes, nome saneado, sufixo `_`+7 em colisão, caminho seguro), `lib/media-url.ts` (URLs e constantes sem Node), `app/media/[...path]/route.ts` (`nosniff`, `Cache-Control`, 404 fora da pasta) |
| Regras, mensagens do Django, cores (D-003-04), `markerUrl`/`defaultMarkerUrl` (A-003-01) | `lib/emergency-types.ts` |
| Alta em transação com arquivos em `emergencies/<id>/` e limpeza se falhar (A-003-04); `PATCH` JSON ou multipart só com o enviado; exclusão | `lib/emergency-types-service.ts` |
| API de tela | `app/api/main_emergencytypes/route.ts`, `app/api/main_emergencytypes/[id]/route.ts` (cada handler com `// TODO(035): requireStaff — D-06`) |
| API pública do legado (A-13, D-10, A-003-01) | `app/api/main/emergencies/route.ts`, `app/api/main/emergencies/[id]/route.ts` (7 campos, URLs absolutas, 405 nos outros métodos) |
| 7 marcadores padrão 48×48 (D-003-03) | `public/static/images/markers/*.png`, gerados por `scripts/generate-markers.mjs` (sem dependência nova) |
| Telas (Administración) | `app/(app)/(admin)/main_emergencytypes/` (lista, `new`, `[id]/edit`), `components/emergency-types/` (lista com edição em linha e "Guardar" único — A-003-03; formulário com `file (imagen)`; edição com `AlertDialog`) |
| Menu | `lib/navigation.ts`: uma linha `main_emergencytypes` em "administracion", `requiresStaff: true` |
| Fundação (A-003-07) | `components/app-shell/app-shell.tsx` e `app-sidebar.tsx`: barra lateral lê a URL dentro de `<Suspense>` |

### Achado novo nesta etapa

- **A-003-07** (registrado em `decisoes.md`): o `next build` falhava em qualquer rota com segmento dinâmico
  porque a barra lateral da 001 chama `usePathname()` fora de `<Suspense>` com `cacheComponents`.
  Correção na raiz (`AppShell` com `Suspense` e `AppSidebarView` sem item ativo como fallback). Nenhuma
  decisão nova `D-003-NN` foi necessária.

### Testes por cenário (`specs/main-emergencytypes/spec.md`)

| Cenário | Onde | Resultado |
|---|---|---|
| Valores por defecto | `tests/api/emergency-types.test.ts` | passa |
| Color fuera de la lista | `tests/api/emergency-types.test.ts` | passa |
| Abrir la lista | `tests/e2e/emergency-types.spec.ts` (1366 e 390) | passa |
| Lista vacía | e2e | passa |
| Guardar cambios en la lista | e2e (conta 1 `PATCH` `{"area1":50}`) | passa |
| Error en una celda | e2e | passa |
| Guardar un tipo válido | API + e2e | passa |
| Guardar sin un campo obligatorio | API + e2e | passa |
| Archivo que no es imagen | API | passa |
| Archivo demasiado grande | API | passa |
| Servir un archivo subido | API (`tests/api/emergency-types-public.test.ts`) + e2e | passa |
| Ruta fuera de la carpeta | API + e2e (HTTP real `/media/..%2F..%2F.env`) | passa |
| Modificar un tipo | API + e2e (`PATCH` só `{"markerColor":"orange"}`) | passa |
| Reemplazar el icono | API + e2e | passa |
| Eliminar con confirmación | API + e2e | passa |
| Cancelar la eliminación | e2e (nenhuma requisição de escrita) | passa |
| Búsqueda por nombre | API | passa |
| Edición parcial por JSON | API | passa |
| Tipo inexistente | API | passa |
| Usuario sin rol de personal | parte de navegação: `tests/api/emergency-types-access.test.ts` e `tests/unit/emergency-types.test.ts` (passa); parte da API (403): **pulada** (`describe.skipIf(!existsSync("lib/auth/guards.ts"))`) | navegação passa; API pulada |
| Sin sesión | `tests/api/emergency-types-access.test.ts` | **pulado** (sem `lib/auth/guards.ts`) |
| Lista pública | API + e2e (com e sem barra final) | passa |
| Detalle inexistente | API + e2e | passa |
| Escritura en la API pública | API + e2e | passa |
| Marcador por defecto | unit + e2e (`GET /static/images/markers/orange.png` → 200 `image/png`) | passa |

Os 2 testes pulados viram vermelhos depois do merge com a 035 até cada handler chamar a guarda (D-003-05).
O de 403 substitui só `lib/auth/guards` (usuário sem personal) e exige que o handler responda 403; o de
401 é real (sem sessão nenhuma). Os nomes das funções da 035 usados no `doMock` (`requireApiUser`,
`requireStaff`) vêm do `design.md` da 035; se ela exportar outros nomes, ajustar ali junto com a fiação.

### Executado

| Comando | Resultado |
|---|---|
| `npm test` | 14 arquivos, 90 passaram, 2 pulados (os de acesso da API, D-003-05) |
| `npx playwright test tests/e2e/emergency-types.spec.ts` | 18 passaram, 16 pulados de propósito (cenários só de 1366 px) |
| `npm run test:e2e` (suíte toda, com `npm run build` de produção no webServer) | 26 passaram, 20 pulados de propósito por tamanho de tela |
| `npx next build` | verde (rotas `/main_emergencytypes/[id]/edit` como prerender parcial) |
| `npm run typecheck` · `npm run lint` · `git diff --check` | sem erros |
| `openspec validate 003-main-emergencytypes --strict` (via `npx @fission-ai/openspec`) | `Change '003-main-emergencytypes' is valid` |
| `prisma migrate dev --name 003_main_emergencytypes` em sqlite temporário | migração criada; os testes aplicam com `migrate deploy` |

Prints em `orquestracao/003/`: `lista-1366.png`, `lista-390.png`, `formulario-1366.png`, `formulario-390.png`.

### Não executado / observações

- Guarda de pessoal não aplicada (035 não juntada): cada handler da API de tela tem `// TODO(035): requireStaff`;
  a lista de rotas públicas da 035 (`/api/main/emergencies`, `/media/`) também fica para quando ela existir.
  O item de menu não aparece na tela hoje porque o layout chama `getNavigation(null)` até a 035.
- RNC MCP não consultado nesta etapa: a evidência do legado já estava em `orquestracao/003/evidencia.md`
  (Preparar) e nenhuma regra `RK-…` é desta change.
- Barra final na API pública: o e2e confirma o mesmo corpo com e sem `/`, mas não verifiquei se o Next
  responde com redirecionamento 308 antes (o cliente de teste segue redirecionamentos).
- `q` usa `contains` do Prisma no sqlite (`LIKE`): sem distinção de maiúsculas só para letras ASCII.
- O texto do seletor de arquivo ("Choose File") é do navegador e segue o idioma dele.
- Imagem Docker não reconstruída nesta change (o `MEDIA_ROOT` como volume é da 034).
- `tests/unit/navigation.test.ts` da 001: a asserção `NAV_ITEMS` vazio virou "sem itens proibidos" porque a
  003 acrescenta o primeiro item.
