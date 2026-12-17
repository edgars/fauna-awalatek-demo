# Achados e decisões — 001-project-foundation

Etapa Preparar, 2026-12-17, branch `change/001` a partir de `build/volund` (77096c3). Evidência em
`orquestracao/001/evidencia.md`.

## Achados do Conferir aplicados

| Achado | O que foi feito no pacote |
|---|---|
| A-01 | Requisito "Datos de referencia de solo lectura" removido; todos os requisitos com SHALL e cenário. `openspec validate --strict` passa. |
| A-02 | Seção "Relaciones probables" removida do `design.md`. |
| A-03 | Lista "Pendientes — reglas sin lugar" removida do `proposal.md`; o "Out of scope" aponta as changes donas. |
| A-06 | Login, sessão e guardas fora da 001 (035); a 001 cria os grupos de rotas `(app)` e `(admin)` onde a 035 põe `requireUser()`/`requireStaff()` e o estado "sem permissão". |
| A-07 / D-06 | Os 32 itens técnicos saíram; registro de navegação com o grupo de operação (ordem do legado) e "Administración" só para staff; sem "Reportes", "Products", "Configuración", "Perfil". |
| A-08 | Empresa ativa fica na 036; a 001 só deixa a marca padrão e o lugar na cabeceira do menu. |
| A-09 | As 16 tabelas "de referência" (tasks 3.1-3.16 e modelo no design) saíram da 001. |
| A-10 | Rótulos em espanhol; `NavItem.label` usa o verbose_name do legado. |
| A-11 / D-07 | Convenção de geometria GeoJSON em texto + `lib/geo.ts` com `@turf/turf`. |
| A-12 / D-08 | es-MX e "COL" mantidos; fuso America/Bogota para instantes; datas só-data formatadas em UTC. |

## Achados novos

### A-001-01 — O design da 001 repetia o modelo de dados inteiro, com os erros já corrigidos nas changes donas
- Tipo: modelo · Impacto: médio
- Evidência: `design.md` original, "Modelo de datos completo abajo; cada change de entidad repite solo su tabla" (32 entidades + 16 "de referência"); A-05, A-09, A-10, A-11 corrigem essas tabelas nas changes donas, não aqui.
- Pacote: modelo completo na fundação, sem task que o use.
- Legado: cada tabela pertence a um app Django; a 001 não tem modelo.
- Correção: `design.md` da 001 sem modelo de dados; cada change é a única fonte da sua tabela. Prisma da 001 sem `model`.

### A-001-02 — Faltava o mapa de componentes genéricos que todas as changes citam
- Tipo: tela · Impacto: médio
- Evidência: 017 `design.md:5-6` ("nombres genéricos mapeados a shadcn/ui en el diseño de la fundación"); contagem da coluna Componente em todas as changes (evidência § 8).
- Correção: tabela "Mapa de componentes" no `design.md` (input, textarea, select, lookup, multiselect, toggle/switch, date, date-time, file, read-only).

### A-001-03 — Máscaras e serviços de endereço brasileiros não se aplicam
- Tipo: tela · Impacto: baixo
- Evidência: coluna Máscara de todas as changes (só `DD/MM/YYYY HH:mm` e limites de tamanho); dados colombianos (DANE, NIT) em `settings/common.py` e modelos.
- Pacote: `proposal.md` citava "máscaras de entrada y servicios de dirección según design.md § Máscaras de campo y servicios", seção que não existia; `AGENTS.md` cita ViaCEP/IBGE de forma genérica.
- Correção: `locale-and-formats` cobre só data, data-hora, número e moeda; sem ViaCEP/IBGE nem máscara de documento.

### A-001-04 — Forma do erro de validação: a do DRF do legado
- Tipo: regra · Impacto: baixo
- Evidência: `settings/common.py` `EXCEPTION_HANDLER = main.exceptions.custom_exception_handler`; `main/exceptions.py` só muda o caso de token inválido (452) e mantém o handler padrão do DRF: `400 {"<campo>": ["<mensagem>"]}`.
- Pacote: "400 con mensaje por campo", sem forma.
- Correção: `{"<campo>": ["<mensagem>"]}` e `non_field_errors`, a mesma forma que a API do app móvel (D-10) precisa reproduzir.

### A-001-05 — "CORS solo para el origen del frontend" não protege a escrita
- Tipo: regra · Impacto: médio
- Evidência: D-23 (um processo só, mesma origem); armadilha da build: CORS não barra escrita.
- Pacote: task 2.3 pedia CORS.
- Correção: guarda de escrita por `Origin` igual a `APP_BASE_URL` e tipo de conteúdo `application/json` (ou multipart declarado); sem CORS.

### A-001-06 — Datas só-data apareciam um dia antes
- Tipo: regra · Impacto: médio
- Evidência: `USE_TZ = True`, `TIME_ZONE = 'America/Bogota'`; armadilha da build (meia-noite UTC aparece um dia antes em São Paulo/Bogotá).
- Correção: `formatDate` formata em UTC; `formatDateTime` em America/Bogota; cenários dos dois casos na spec.

### A-001-07 — Marca e título sem empresa
- Tipo: tela · Impacto: baixo
- Evidência: `main/templates/base.html` (`<title>` = alias da empresa ou "Chilasi"); `sidebar.html` (logo "CHILASI" sem empresa).
- Correção: marca padrão "Chilasi" na 001; a 036 troca pela da empresa ativa.

### A-001-08 — Contêiner da fundação alinhado à D-23
- Tipo: dependência · Impacto: baixo
- Evidência: D-23; `docker-compose.yml` do legado (app, celery, rabbitmq, postgis, redis).
- Pacote: task 1.1 exigia `docker compose up --build` sem dizer quais serviços.
- Correção: um serviço `app` + volume `fauna-data` para o sqlite; o resto na 034.

### A-001-09 — Dashboard do legado fica em `/`
- Tipo: tela · Impacto: baixo
- Evidência: `main/urls.py` (`path('', dashboard)`, `geo-viewer/`); 042 e 043 usam essas rotas.
- Correção: a 001 entrega `/` como "Inicio" provisório que a 042 substitui; hrefs previstos no registro de navegação: `/`, `/geo-viewer/`, `/emergencies/`.

### A-001-10 — `form` saiu do registro do shadcn; o substituto é `field`
- Tipo: dependência · Impacto: baixo · Etapa: Implementar, 2026-12-17
- Evidência: `npx shadcn@latest add form` (shadcn 4.24.1, estilo `base-nova`) termina sem criar arquivo; `npx shadcn@latest docs form` → "No documentation links available for form"; `shadcn view field` existe e é o componente de formulário atual.
- Pacote: task 1.2 lista `form`.
- Correção: `components/ui/field.tsx` (`Field`, `FieldLabel`, `FieldError`…) no lugar de `form`; o formulário base (`components/form/entity-form.tsx`) controla valores, erros e envio sem `react-hook-form`.

### A-001-11 — Versão estável do Prisma é a 7.10.1, com config e adaptador de driver
- Tipo: dependência · Impacto: baixo · Etapa: Implementar, 2026-12-17
- Evidência: `npm view prisma dist-tags` → `latest: 8.0.0-rc.45` (pré-lançamento), `prev: 7.10.1` (última estável); `prisma init` da 7.10.1 gera `prisma.config.ts` e o gerador `prisma-client`; a referência de sqlite da 7 exige `@prisma/adapter-better-sqlite3`.
- Pacote: design já previa "si la versión estable exige adaptador de driver o `prisma.config.ts`, se usa lo que su documentación indique".
- Correção: `prisma@7.10.1`, `@prisma/client@7.10.1`, `@prisma/adapter-better-sqlite3@7.10.1`; `prisma.config.ts` lê `DATABASE_URL`; cliente gerado em `generated/prisma` (fora do git, gerado no `postinstall` e no build). `DATABASE_URL` não muda.

### A-001-12 — Fontes do sistema em vez de fontes baixadas no build
- Tipo: dependência · Impacto: baixo · Etapa: Implementar, 2026-12-17
- Evidência: o scaffold do Next 16.5.3 usa `next/font/google` (Geist), que baixa as fontes da internet no `next build` e no build da imagem Docker.
- Pacote: design cita "fuentes" no `app/layout.tsx` sem dizer quais; o legado não define fonte própria além do tema.
- Correção: `--font-sans`/`--font-mono` com a pilha de fontes do sistema em `app/globals.css`; o build não depende de rede para fontes.

### A-001-13 — O arranque encadeado deixava o porto fechado com a base inacessível
- Tipo: regra · Impacto: médio · Etapa: Implementar (tentativa 2, revisão 1 item 1), 2026-12-17
- Evidência: `revisao.md` item 1; `npm run start` com `DATABASE_URL=file:/dev/null/fauna-review.db` saía com código 1 (reproduzido por `tests/e2e/startup.spec.ts` antes da correção); spec app-shell "Base de datos inaccesible" exige `503` por HTTP.
- Correção: `scripts/start.mjs` (npm run start e contêiner) valida o ambiente, aplica `prisma migrate deploy` e serve sempre; se a migração falha, define `DB_UNAVAILABLE=1` e `proxy.ts` responde `503 {"detail": "Servicio no disponible."}` em toda rota exceto `/api/health`, que responde `503 {"status":"error"}`. Variável ausente continua parando o arranque com o nome dela.

### A-001-14 — A saúde dizia "ok" com a migração falha e o seletor guardava o nome anterior
- Tipo: regra · Impacto: médio · Etapa: Implementar (tentativa 3, revisão 2 itens 1 e 2), 2026-12-17
- Evidência: `revisao.md` (revisão 2) itens 1 e 2. Reproduzido: SQLite descartável com uma migração falha registrada em `_prisma_migrations` → `prisma migrate deploy` sai com 1 (P3009), mas `/api/health` respondia `200 {"status":"ok"}` porque só fazia `SELECT 1`. `Lookup` com `value=1, selectedLabel="Colombia"` re-renderizado com `value=2, selectedLabel="Ecuador"` seguia mostrando "Colombia".
- Correção: `/api/health` responde `503 {"status":"error"}` sempre que `DB_UNAVAILABLE=1` (qualquer falha de migração), antes do `SELECT 1`; completa A-001-13. `Lookup` guarda o rótulo escolhido junto do id escolhido e só o usa enquanto `value` for esse id; fora disso vale `selectedLabel` ou o nome buscado do valor atual.

## Decisões

### D-001-01 — Edição manda só o que mudou, por PATCH

- Change: 001-project-foundation · Achados: — · Data: 2026-12-17
- Impacto: alto · Confiança: média
- Depende de: nenhuma · Commit: (preenchido ao arquivar)

**Cenário:** A administradora Ana abre a empresa "Parex" para trocar o telefone. Ao mesmo tempo, Bruno muda o logo da mesma empresa e salva. Ana salva depois. Se o formulário dela mandar o objeto inteiro, o logo antigo volta e o trabalho do Bruno some.

**Evidência:** pacote 001 (`PUT /:id`); Django admin do legado manda o formulário inteiro; DRF do legado aceita `PATCH` (UpdateModelMixin `partial_update`); armadilha da build: "formulário de edição que manda o objeto inteiro desfaz a gravação de outra pessoa".

**Opções**
- [x] **A (recomendo):** `PATCH /:id` com só os campos alterados; o formulário compara com os valores carregados ← **escolhida**
- [ ] **B:** `PUT /:id` com o objeto inteiro, como o pacote e o Django admin
- [ ] **C:** `PUT /:id` aceitando corpo parcial

**Por que A:** é o único caminho que não apaga a gravação concorrente e usa o verbo HTTP certo para atualização parcial. O custo é diferir do Django admin (que regrava tudo) e exigir que cada formulário calcule o diff, feito uma vez no formulário base da 001.

**Se trocar depois:** trocar o método no `withApi` e no formulário base; as rotas de cada change mudam de `PATCH` para `PUT`.

**Revisão do João:** pendente

### D-001-02 — Tamanho de página das listas: 100, como o admin do legado

- Change: 001-project-foundation · Achados: — · Data: 2026-12-17
- Impacto: baixo · Confiança: média
- Depende de: nenhuma · Commit: (preenchido ao arquivar)

**Cenário:** O administrador abre a lista de municípios (cerca de 1.100 linhas). No legado, o Django admin mostra 100 por página. O pacote pede paginação sem dizer o tamanho.

**Evidência:** `main/admin.py` sem `list_per_page` (vale o padrão do Django admin, 100); `REST_FRAMEWORK` sem paginação padrão.

**Opções**
- [x] **A (recomendo):** `size` padrão 100, máximo 100 ← **escolhida**
- [ ] **B:** `size` padrão 20, máximo 100
- [ ] **C:** sem paginação, como a API DRF do legado

**Por que A:** reproduz o que o administrador via no legado e limita a carga. O custo são listas longas no celular, resolvidas pela rolagem interna da tabela.

**Se trocar depois:** só a constante em `lib/api/pagination.ts` e os testes de paginação.

**Revisão do João:** pendente

### D-001-03 — Ferramentas de teste: Vitest e Playwright

- Change: 001-project-foundation · Achados: — · Data: 2026-12-17
- Impacto: médio · Confiança: média
- Depende de: nenhuma · Commit: (preenchido ao arquivar)

**Cenário:** Toda change precisa de um teste por cenário, inclusive "a página abre a 390 px". Sem um executor definido na fundação, cada change escolheria o seu.

**Evidência:** nenhum documento do pacote nem diretiva do autor define executor de testes; o legado usa testes Django, sem equivalente em Node.

**Opções**
- [x] **A (recomendo):** Vitest (unidade e API com sqlite descartável) + Playwright (smoke e e2e) ← **escolhida**
- [ ] **B:** Jest + Playwright
- [ ] **C:** só Vitest, sem e2e de navegador

**Por que A:** Vitest roda TypeScript e ESM sem configuração extra e Playwright cobre os prints a 1366 px e 390 px que o Verificador exige. O custo é um navegador headless no ambiente de testes (não no contêiner de produção).

**Se trocar depois:** reescrever a configuração de testes e os helpers; os testes em si mudam pouco.

**Revisão do João:** pendente

## Linhas para o `config.yaml` (Planejar copia ao juntar)

```text
D-001-01 Edição parcial: APIs de tela usam PATCH /:id com só os campos alterados; o formulário base envia o diff.
D-001-02 Paginação: size padrão 100 (padrão do Django admin do legado), máximo 100; resposta {items,total,page,size}.
D-001-03 Testes: Vitest (unidade e API com sqlite descartável) e Playwright (smoke e e2e, prints a 1366 e 390 px).
```
