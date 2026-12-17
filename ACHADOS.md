# ACHADOS — Fauna 2.0 (build RNC)

Conferência do pacote OpenSpec contra o legado Django (`chilasi-web`, workspace RNC
`c7083fa3-b257-4814-97b5-0d1ebaeda01f`), feita em 2026-12-17 antes de qualquer change, lendo o
código original pelo MCP da RNC (`getSourceFile`, `getModuleRules`, `getModuleScreens`,
`getErModel`). Relatórios completos, com a evidência por arquivo, em `orquestracao/conferir/`.

- **Regra em vigor (D-01):** erro do pacote contra o legado é corrigido e registrado, nunca motivo
  para parar a change. A etapa Preparar de cada change aplica os achados `A-NN` que citam a change
  antes de implementar.
- **Decisões gerais:** D-01 a D-32, todas na opção A (das changes juntadas: D-001-01 a D-001-03); uma linha por decisão em
  `openspec/config.yaml` › "Decisões do pipeline".
- **Loop:** reordenado pela dependência real em `AGENTS.md` e `orquestracao/estado.json` (D-02).
- **Planejar (rodada 1, 2026-12-17):** nenhuma change juntada, devolvida ou bloqueada ainda, então
  não há decisões nem achados de change para copiar. O texto do Loop no `AGENTS.md` e no
  `config.yaml` passou para o modo em grupos de até 3. Conferidas as linhas de "Decisões do
  pipeline" contra este arquivo: só a D-17 estava cortada (faltava `PROXIMITY_DISTANCE` em metros,
  padrão 50) e foi completada; nenhuma decisão cria duas variáveis para o mesmo valor
  (`AUTH_SECRET` é a mesma chave em 035 e 036, de propósito). Grupo 1 em
  `orquestracao/grupo.json`: só `001-project-foundation`, que roda sozinha.
- **Planejar (rodada 2, 2026-12-17):** juntada e arquivada a `001-project-foundation` (`8384f39`);
  nenhuma devolvida nem bloqueada. Copiados os achados A-001-01 a A-001-14 e as decisões D-001-01 a
  D-001-03 para "Changes juntadas" (abaixo) e as três linhas para o `config.yaml`. Grupo 2 em
  `orquestracao/grupo.json`: `035-auth-and-access` (destrava 13 changes), `002-main-configurations`
  (abre a cadeia dos mapas) e `003-main-emergencytypes` (com a 035, libera a 017); tabelas e telas
  distintas.
- **Changes novas** (o que o legado tem e o pacote não cobria): 035-auth-and-access,
  036-company-context, 037-companies-company-maps, 038-notifications2-notifications,
  039-maps-import, 040-emergencies-reports, 041-emergencies-public-report, 042-dashboard,
  043-geo-viewer, 044-mobile-account-api, 045-emergencies-mobile-api. Pontos que os redatores não
  acharam nos relatórios estão em `## Open Questions` de cada `design.md`, para a Preparar ler no
  legado pelo MCP.

## Índice de revisão

Alto impacto com confiança menor primeiro.

| Id | Decisão | Escolhida | Impacto | Confiança | Revisão |
|---|---|---|---|---|---|
| D-05 | Quem entra no app web | A: o login web aceita quem é "Administrador de Empresa" (telas operacionais) ou `is_staff`/`is_superuser` (grupo Administración); os demais recebem RK-44f00407de5a | alto | média | pendente |
| D-07 | Geometria em sqlite como GeoJSON, cálculo espacial na aplicação | A: geometria guardada como GeoJSON em texto (SRID 4326); ponto-em-polígono, distância, raio e centróide calculados com `@turf/turf` | alto | média | pendente |
| D-09 | Imagens: tabela pai comum MultiImage, como no legado | A: manter `emergencies_multiimage` como pai comum; Emergency e Activity têm PK = FK 1:1 para ele; a 032 cria multiimage, image e o serviço de upload/redimensionamento/miniatura e vem antes de 015 e 033 | alto | média | pendente |
| D-10 | API do app móvel reproduzida nos caminhos do legado | A: reproduzir os endpoints do legado nos mesmos caminhos, com JWT; cada endpoint entra na change da entidade dona; contas em 044 e emergências em 045. Fora de escopo: dispositivos v1 GCM/APNS, endpoints de teste FCM, `/auth/register/` estático, documentação OpenAPI | alto | média | pendente |
| D-18 | Histórico de alterações com o tipo certo e só leitura | A: gravar `client`, `project`, `activity` ou `task`; 016 é lista só leitura + serviço único de gravação | alto | média | pendente |
| D-001-01 | Edição manda só o que mudou, por PATCH | A: `PATCH /:id` com só os campos alterados; o formulário base envia o diff | alto | média | pendente |
| D-01 | Erro do pacote contra o legado não para a change: é corrigido e registrado | A: Conferir registra o achado com a correção; a etapa Preparar da change aplica a correção nos artefatos (proposal, design, spec, tasks) antes de implementar e segue | alto | alta | pendente |
| D-02 | Loop na ordem da dependência real, com changes novas 035 a 045 | A: manter o número das pastas e reordenar só a lista do Loop; o que falta entra como changes novas 035-045; 034-deployment segue a última | alto | alta | pendente |
| D-03 | Ciclo empresa ↔ mapas: empresa antes, ligação aos mapas numa change nova | A: 017 cria a empresa sem `zone` e sem `extra_*`; os mapas (007-010) vêm depois com `owner_id`; a change nova 037 acrescenta `zone_id` (SET_NULL), as M2M `extra_zones/points/lines` e o grupo "Mapa y Zonas" do formulário | alto | alta | pendente |
| D-04 | Autenticação numa change nova logo depois da fundação | A: change nova 035 logo depois da 001 com a tabela de usuário completa (sem a M2M de empresas), grupos, senha com hash, login/logout web, guarda de rotas e JWT do app; a 028 fica com a tela de administração de usuários e a M2M de empresas, depois da 017 | alto | alta | pendente |
| D-06 | Navegação do legado e cadastros só para administrador | A: menu do legado (Dashboard, Geovisor, "{event_name}s", Registrar, seletor de empresa, Salir) + grupo "Administración" com os cadastros, visível e gravável só por `is_staff`/`is_superuser` | alto | alta | pendente |
| D-12 | Notificações v2 (push) numa change nova, chave só por variável de ambiente | A: change nova 038 com tela de envio, log somente leitura, envio FCM e API do app; a chave Firebase vem de variável de ambiente; sem chave não envia e grava o log com o erro | alto | alta | pendente |
| D-14 | Telas de emergência como no legado; Excel e PDF à parte | A: 033 reproduz lista com filtros, detalhe, edição por `form_type` e troca de estado, sem "Nuevo"; Excel e PDF na change nova 040; criação pela 041 (público) e 045 (app) | alto | alta | pendente |
| D-15 | Emergência sai pelo estado "Eliminada", sem exclusão física na web | A: na web, retirar pelo estado "Eliminada"; DELETE físico só na API do app, só pelo criador | alto | alta | pendente |
| D-19 | Só o criador (ou administrador) exclui a atividade | A: só o criador, ou um administrador, exclui | alto | alta | pendente |
| D-11 | Notificações v1: só tabelas e leitura pelo app | A: manter as tabelas e a API de leitura `/api/notifications/items/` do app, sem telas e sem envio | médio | média | pendente |
| D-13 | "¿Enviar a todos?" envia de fato a todos | A: enviar aos dispositivos de todos os usuários, com `// TODO(review)` | médio | média | pendente |
| D-17 | Configuração lida pela chave certa | A: ler `value`; com OFF, aceitar qualquer ponto; `PROXIMITY_DISTANCE` em metros, padrão 50 | médio | média | pendente |
| D-21 | Hash da empresa por gancho central no cliente do banco | A: extensão do cliente Prisma criada na 017 com a lista de modelos do legado; modelos criados depois disparam sem reabrir a 017 | médio | média | pendente |
| D-24 | Registro de dispositivo exige login; desvincular não | A: registro exige JWT; desvincular aceita só o token do dispositivo | médio | média | pendente |
| D-25 | API de contatos lista todos, como o legado | A: listar todos, com `// TODO(review)` do filtro por empresa | médio | média | pendente |
| D-28 | Importação SHP/KMZ em Node | A: `shapefile` para .shp/.dbf (.prj opcional) e `jszip` + `@tmcw/togeojson` para .kmz | médio | média | pendente |
| D-001-03 | Ferramentas de teste: Vitest e Playwright | A: Vitest (unidade e API com sqlite descartável) + Playwright (smoke e e2e) | médio | média | pendente |
| D-30 | Empresa ativa guardada em cookie assinado | A: cookie assinado com o id da empresa, apagado no logout; `set_company` só aceita empresa do próprio usuário (403 nas outras, `// TODO(review)`) | médio | média | pendente |
| D-31 | Sessão web e refresh tokens em tabelas próprias | A: tabela `auth_session` para a sessão web e `auth_refresh_token` com `blacklistedAt`; script `scripts/create-superuser.ts` para o primeiro acesso | médio | média | pendente |
| D-08 | Locale: mantém es-MX e "COL"; fuso America/Bogota | A: manter es-MX e "COL" (diretiva do autor) e exibir datas no fuso America/Bogota | médio | alta | pendente |
| D-16 | Endereço do Nominatim só para exibir | A: não derivar `locationName` ao salvar; mostrar o endereço do Nominatim só no detalhe/edição, sem gravar | médio | alta | pendente |
| D-23 | Deploy com um serviço só e volumes para banco e arquivos | A: um serviço `app` Next.js + volume do sqlite + volume de uploads; sem celery, redis ou rabbitmq | médio | alta | pendente |
| D-27 | Permissões finas do Django fora de escopo | A: acesso por grupo + `is_staff`/`is_superuser`; sem `user_permissions` | médio | alta | pendente |
| D-32 | PWA do formulário público reproduzida com nome configurável | A: manifesto + service worker no escopo `/public/`, nome vindo de variável de ambiente (padrão "Parex Fauna") | baixo | baixa | pendente |
| D-20 | Notificação de atividade com descrição vazia | A: usar "" quando a descrição for nula e notificar | baixo | média | pendente |
| D-001-02 | Tamanho de página das listas: 100, como o admin do legado | A: `size` padrão 100, máximo 100 | baixo | média | pendente |
| D-29 | Excel com `exceljs` e PDF com `@react-pdf/renderer` | A: `exceljs` para o Excel e `@react-pdf/renderer` para o PDF; URL pública do Excel montada com `APP_BASE_URL` | baixo | média | pendente |
| D-22 | Categorias iniciais como seed de desenvolvimento | A: seed opcional `prisma db seed` com a fixture | baixo | alta | pendente |
| D-26 | Itens de menu PECS em lista indentada, sem arrastar | A: lista indentada com escolha do pai no formulário | baixo | alta | pendente |

## Decisões gerais

### D-01 — Erro do pacote contra o legado não para a change: é corrigido e registrado

- Change: todas · Achados: todos · Data: 2026-12-17
- Impacto: alto · Confiança: alta
- Depende de: nenhuma · Commit: —

**Cenário:** O pacote pede que o operador digite o slug de "Meta" ao cadastrar um departamento. No legado o slug `meta` é gerado sozinho a partir do nome. A regra original do pacote mandava anotar a dúvida e parar a change.

**Evidência:** `getSourceFile main/models.py` → `slug = AutoSlugField(populate_from='name')`; `AGENTS.md` (regra "write it under design.md § Open Questions and stop the change").

**Opções**
- [x] **A (recomendo):** Conferir registra o achado com a correção; a etapa Preparar da change aplica a correção nos artefatos (proposal, design, spec, tasks) antes de implementar e segue ← **escolhida**
- [ ] **B:** Conferir corrige todos os artefatos das 34 changes agora
- [ ] **C:** manter a regra do pacote: anotar a dúvida e parar a change

**Por que A:** o legado é a verdade e ninguém responde perguntas durante a execução; parar a change travaria o Loop inteiro. Só a Preparar altera specs (regra da skill), então a correção acontece lá, com o achado como roteiro. O custo é que até a Preparar o artefato da change continua errado: quem ler o pacote cru precisa ler o `ACHADOS.md` junto.

**Se trocar depois:** voltar a regra antiga no `AGENTS.md` e no `config.yaml`; nada de código muda.

**Revisão do João:** pendente

### D-02 — Loop na ordem da dependência real, com changes novas 035 a 045

- Change: todas · Achados: A-04 · Data: 2026-12-17
- Impacto: alto · Confiança: alta
- Depende de: D-03, D-04, D-09 · Commit: —

**Cenário:** A change 007 (zonas) cria `maps_zonemap.owner_id` apontando para a empresa, mas a empresa só nasce na 017. A migração da 007 falharia. O mesmo acontece com 011 (vídeos → usuário da 028) e 015 (atividade → imagens da 032).

**Evidência:** `getSourceFile maps/models.py:33-39`, `files/models.py:22-30`, `activities/migrations/0001_initial.py`; `getErModel` (FKs `maps_* → companies_company`).

**Opções**
- [x] **A (recomendo):** manter o número das pastas e reordenar só a lista do Loop; o que falta entra como changes novas 035-045; 034-deployment segue a última ← **escolhida**
- [ ] **B:** renumerar todas as pastas na ordem nova
- [ ] **C:** manter a ordem numérica e adiar FKs para o fim

**Por que A:** renumerar quebra as referências do pacote e da RNC sem ganho; FKs adiadas deixam o banco sem integridade no meio do build. O custo é que o número da pasta deixa de indicar a ordem: vale só a lista do Loop.

**Se trocar depois:** só a lista do Loop no `AGENTS.md` e no `orquestracao/estado.json`.

**Revisão do João:** pendente

### D-03 — Ciclo empresa ↔ mapas: empresa antes, ligação aos mapas numa change nova

- Change: 017, 007-010, 037-companies-company-maps · Achados: A-05 · Data: 2026-12-17
- Impacto: alto · Confiança: alta
- Depende de: nenhuma · Commit: —

**Cenário:** A empresa "Parex" tem a zona "Bloque Llanos 34" como zona principal, e essa zona tem a Parex como dona. Uma das duas tabelas precisa existir antes da outra.

**Evidência:** `getErModel` → `companies_company.zone_id → maps_zonemap` e `maps_zonemap.owner_id → companies_company`; `maps/models.py:33-39` (owner nulo, PROTECT); `companies/models.py` (`zone` SET_NULL, M2M `extra_zones/points/lines`).

**Opções**
- [x] **A (recomendo):** 017 cria a empresa sem `zone` e sem `extra_*`; os mapas (007-010) vêm depois com `owner_id`; a change nova 037 acrescenta `zone_id` (SET_NULL), as M2M `extra_zones/points/lines` e o grupo "Mapa y Zonas" do formulário ← **escolhida**
- [ ] **B:** cada change de mapa (007/008/009) acrescenta o seu vínculo na empresa
- [ ] **C:** juntar 007 e 017 numa change só

**Por que A:** cada change fica autocontida e a 017 não precisa ser reaberta três vezes. O custo é uma change a mais e um formulário de empresa que ganha o grupo "Mapa y Zonas" só depois dos mapas.

**Se trocar depois:** mover as colunas e M2M de 037 para 007/008/009; o banco final é o mesmo.

**Revisão do João:** pendente

### D-04 — Autenticação numa change nova logo depois da fundação

- Change: 035-auth-and-access, 028 · Achados: A-06, A-59 · Data: 2026-12-17
- Impacto: alto · Confiança: alta
- Depende de: nenhuma · Commit: —

**Cenário:** O vídeo "Rescate de chigüiro" guarda quem o subiu (`user_created`). Notas, contatos, dispositivos, atividades e emergências também. Se a tabela de usuários só nascer na 028, quase todas as changes antes dela ficam sem a FK.

**Evidência:** `settings/common.py` → `AUTH_USER_MODEL = 'users.user'`, JWT `simplejwt` (access 5 min, refresh 1 dia, rotação e blacklist); `users/views.py:10-24`; `main/api.py` (login, refresh, logout); RK-44f00407de5a, RK-ec0f561f4dbd; 001 `proposal.md` lista as RK de login como "sin lugar".

**Opções**
- [x] **A (recomendo):** change nova 035 logo depois da 001 com a tabela de usuário completa (sem a M2M de empresas), grupos, senha com hash, login/logout web, guarda de rotas e JWT do app; a 028 fica com a tela de administração de usuários e a M2M de empresas, depois da 017 ← **escolhida**
- [ ] **B:** autenticação depois da 028, com a 028 movida para antes de todas
- [ ] **C:** tudo na 001 com uma tabela de usuário mínima

**Por que A:** a 028 precisa da empresa (M2M), e a empresa e o resto precisam do usuário; separar a tabela de usuário da tela resolve as duas pontas. O custo é que a 028 do pacote perde parte do seu escopo para a 035.

**Se trocar depois:** mover a tabela de usuário para a 028 e reordenar o Loop; as FKs `user_created` ficariam para depois.

**Revisão do João:** pendente

### D-05 — Quem entra no app web

- Change: 035-auth-and-access · Achados: A-06, A-59 · Data: 2026-12-17
- Impacto: alto · Confiança: média
- Depende de: D-04, D-06 · Commit: —

**Cenário:** Ana é coordenadora ambiental (grupo "Administrador de Empresa"); Luis é técnico de campo sem grupo, que só usa o app do celular; Marta é a administradora do sistema (`is_staff`). No legado, Ana entra na web, Luis recebe "No tienes acceso a esta sección." e Marta usa o `/admin` do Django.

**Evidência:** `users/views.py:17,23` (RK-44f00407de5a, RK-ec0f561f4dbd, `is_company_admin`); `settings/common.py` `COMPANY_ADMIN_GROUPS`; Django admin exige `is_staff`.

**Opções**
- [x] **A (recomendo):** o login web aceita quem é "Administrador de Empresa" (telas operacionais) ou `is_staff`/`is_superuser` (grupo Administración); os demais recebem RK-44f00407de5a ← **escolhida**
- [ ] **B:** só "Administrador de Empresa", e os cadastros ficam sem tela
- [ ] **C:** qualquer usuário ativo entra

**Por que A:** junta num só login as duas portas do legado (web e admin) sem abrir para quem o legado barrava. O custo é que Marta, sendo só `is_staff`, vê o grupo Administración mas não as telas operacionais sem também estar no grupo.

**Se trocar depois:** ajustar a guarda de rotas e os testes de acesso da 035.

**Revisão do João:** pendente

### D-06 — Navegação do legado e cadastros só para administrador

- Change: 001, 002-031 · Achados: A-07 · Data: 2026-12-17
- Impacto: alto · Confiança: alta
- Depende de: D-05 · Commit: —

**Cenário:** O pacote põe 32 itens no menu ("MainStates", "MapsZonemaps"...). No legado a coordenadora vê só Dashboard, Geovisor, Emergencias e Registrar; países, mapas e empresas são mantidos por um administrador no `/admin`.

**Evidência:** `main/templates/includes/sidebar.html`; `*/admin.py` de main, maps, files, companies, pecs, users, zones; `REST_FRAMEWORK DEFAULT_PERMISSION_CLASSES = IsAuthenticated`.

**Opções**
- [x] **A (recomendo):** menu do legado (Dashboard, Geovisor, "{event_name}s", Registrar, seletor de empresa, Salir) + grupo "Administración" com os cadastros, visível e gravável só por `is_staff`/`is_superuser` ← **escolhida**
- [ ] **B:** menu plano por entidade, aberto a qualquer usuário logado, como o pacote
- [ ] **C:** só o menu do legado, sem telas de cadastro

**Por que A:** reproduz o que cada pessoa via no legado e mantém a escrita nos cadastros restrita como no admin. O custo é uma checagem de papel em todas as APIs de escrita.

**Se trocar depois:** mudar a guarda de rota do grupo Administración e o menu da 001.

**Revisão do João:** pendente

### D-07 — Geometria em sqlite como GeoJSON, cálculo espacial na aplicação

- Change: 001, 007-010, 033, 037, 039, 042, 043, 045 · Achados: A-11, A-27 · Data: 2026-12-17
- Impacto: alto · Confiança: média
- Depende de: nenhuma · Commit: —

**Cenário:** Um morador reporta um tamanduá atropelado em lat 4.15, long -73.60. O legado confere se o ponto cai dentro da zona da empresa (`zone.mpoly.contains(point)`) e recusa se estiver fora.

**Evidência:** `settings` → `django.contrib.gis`, engine `postgis`; `maps/models.py:31,103,117` (MultiPolygon, Point, MultiLineString); `emergencies/serializers.py:81` (RK-4849c09b7399); `config.yaml` → banco sqlite (diretiva do autor).

**Opções**
- [x] **A (recomendo):** geometria guardada como GeoJSON em texto (SRID 4326); ponto-em-polígono, distância, raio e centróide calculados com `@turf/turf` ← **escolhida**
- [ ] **B:** extensão SpatiaLite no sqlite
- [ ] **C:** trocar para PostGIS

**Por que A:** respeita a diretiva do autor (sqlite) sem extensão nativa no container. O custo é não ter índice espacial: buscas por raio varrem as geometrias da empresa, aceitável no volume do legado.

**Se trocar depois:** migrar a coluna para tipo espacial e trocar as funções de cálculo por consultas; os dados GeoJSON convertem direto.

**Revisão do João:** pendente

### D-08 — Locale: mantém es-MX e "COL"; fuso America/Bogota

- Change: 001 · Achados: A-12 · Data: 2026-12-17
- Impacto: médio · Confiança: alta
- Depende de: nenhuma · Commit: —

**Cenário:** Uma emergência começou às 23:30 de 14/03/2026 em Puerto Gaitán. Gravada em UTC, sem fuso, ela apareceria como 15/03/2026.

**Evidência:** `settings/common.py` → `LANGUAGE_CODE = 'es-co'`, `TIME_ZONE = 'America/Bogota'`, `USE_TZ = True`; `config.yaml` → "Locale es-MX ... currency symbol COL" (diretiva do autor).

**Opções**
- [x] **A (recomendo):** manter es-MX e "COL" (diretiva do autor) e exibir datas no fuso America/Bogota ← **escolhida**
- [ ] **B:** trocar para es-CO e COP
- [ ] **C:** manter o pacote e exibir em UTC

**Por que A:** a diretiva do autor vence o legado; o fuso o pacote não define, então vale o fato do legado. O custo é a divergência es-MX/es-CO, sem efeito prático (mesmo formato DD/MM/YYYY; nenhum campo monetário no domínio).

**Se trocar depois:** só o formatador da 001.

**Revisão do João:** pendente

### D-09 — Imagens: tabela pai comum MultiImage, como no legado

- Change: 001, 032, 015, 033 · Achados: A-38, A-64, A-66 · Data: 2026-12-17
- Impacto: alto · Confiança: média
- Depende de: D-02 · Commit: —

**Cenário:** A emergência 812 tem 3 fotos da onça e a atividade "Patrulla río Meta" tem 2 fotos do percurso. No legado, as duas são um "MultiImage" e as fotos apontam para ele.

**Evidência:** `emergencies/models.py` → `class Emergency(MultiImage)`, `Image.model = FK(MultiImage, CASCADE)`; `activities/migrations/0001_initial.py` → `multiimage_ptr` primary_key; `activities/api.py` `create_image`.

**Opções**
- [x] **A (recomendo):** manter `emergencies_multiimage` como pai comum; Emergency e Activity têm PK = FK 1:1 para ele; a 032 cria multiimage, image e o serviço de upload/redimensionamento/miniatura e vem antes de 015 e 033 ← **escolhida**
- [ ] **B:** Image com FKs diretas opcionais `emergencyId` e `activityId`
- [ ] **C:** tabela de imagens própria por entidade

**Por que A:** é a estrutura comprovada do legado e mantém um só mecanismo de fotos para as duas entidades. O conferente de emergências preferia B (mais simples); B exige escolher entre duas FKs em toda imagem. O custo de A é criar o MultiImage na mesma transação da emergência ou atividade.

**Se trocar depois:** migrar `image.model_id` para as FKs diretas e apagar `multiimage`.

**Revisão do João:** pendente

### D-10 — API do app móvel reproduzida nos caminhos do legado

- Change: 002, 003, 007-009, 012-015, 017, 023-025, 027, 029, 031, 035, 038, 044, 045 · Achados: A-13, A-82, A-83, A-84 · Data: 2026-12-17
- Impacto: alto · Confiança: média
- Depende de: D-04 · Commit: —

**Cenário:** O app Flutter dos técnicos de campo chama `GET /api/emergencies/` e `POST /api/emergencies/images/812/`. Se o build só tiver `/api/emergencies_emergencies`, o app para de funcionar no dia da troca.

**Evidência:** `asi-backend/urls.py` e `*/urls.py` (rotas `/api/...`); `click_action: FLUTTER_NOTIFICATION_ACTION` em `emergencies/models.py` e `users/signals.py`; JWT em `settings/common.py`.

**Opções**
- [x] **A (recomendo):** reproduzir os endpoints do legado nos mesmos caminhos, com JWT; cada endpoint entra na change da entidade dona; contas em 044 e emergências em 045. Fora de escopo: dispositivos v1 GCM/APNS, endpoints de teste FCM, `/auth/register/` estático, documentação OpenAPI ← **escolhida**
- [ ] **B:** só as telas web; contrato do app como sugestão futura

**Por que A:** o legado é, antes de tudo, o backend do app; deixá-lo de fora é perder comportamento comprovado. O conferente de activities preferia B por não saber se o app continua; registrado como risco. O custo é manter dois conjuntos de rotas (telas e app).

**Se trocar depois:** retirar as rotas `/api/...` do legado das changes; as telas não mudam.

**Revisão do João:** pendente

### D-11 — Notificações v1: só tabelas e leitura pelo app

- Change: 022, 023 · Achados: A-52, A-53, A-54 · Data: 2026-12-17
- Impacto: médio · Confiança: média
- Depende de: D-10 · Commit: —

**Cenário:** O pacote dá ao operador telas para criar, editar e excluir "NotificationLogs". No legado, o admin dessas tabelas está todo comentado e ninguém as edita.

**Evidência:** `notifications/admin.py:1-49` (comentado); `notifications/urls.py` (`items` list/retrieve).

**Opções**
- [x] **A (recomendo):** manter as tabelas e a API de leitura `/api/notifications/items/` do app, sem telas e sem envio ← **escolhida**
- [ ] **B:** fundir a v1 na v2
- [ ] **C:** replicar o envio v1 por GCM/APNS

**Por que A:** é o que o legado ainda expõe, sem reativar um envio que ele abandonou. O custo é manter duas tabelas de notificação.

**Se trocar depois:** apagar 022/023 ou fundi-las na 038.

**Revisão do João:** pendente

### D-12 — Notificações v2 (push) numa change nova, chave só por variável de ambiente

- Change: 038-notifications2-notifications, 027 · Achados: A-60, A-76 · Data: 2026-12-17
- Impacto: alto · Confiança: alta
- Depende de: D-10 · Commit: —

**Cenário:** A coordenadora escreve "Cierre de vía en el km 12" e escolhe 5 técnicos. O sistema manda push aos celulares deles e grava um log por plataforma.

**Evidência:** `notifications2/models.py:33-121`, `admin.py:9-54`, `api.py:66-91`; RK-0a18492a61a5, RK-0d3dbce2d83f, RK-523ee63a032a; pacote trata essas tabelas como referência na 001.

**Opções**
- [x] **A (recomendo):** change nova 038 com tela de envio, log somente leitura, envio FCM e API do app; a chave Firebase vem de variável de ambiente; sem chave não envia e grava o log com o erro ← **escolhida**
- [ ] **B:** só tabelas, sem envio

**Por que A:** é o envio ativo do legado e emergências e atividades dependem dele. O custo é uma integração externa que o teste precisa simular na borda.

**Se trocar depois:** desligar o envio na 038; as tabelas ficam.

**Revisão do João:** pendente

### D-13 — "¿Enviar a todos?" envia de fato a todos

- Change: 038-notifications2-notifications · Achados: A-60, A-76 · Data: 2026-12-17
- Impacto: médio · Confiança: média
- Depende de: D-12 · Commit: —

**Cenário:** A coordenadora marca "¿Enviar a todos?" para avisar uma enchente. No legado, por bug, o envio usa só os destinatários escolhidos (nenhum) e ninguém recebe.

**Evidência:** `notifications2/models.py` (envio lê `recipients` mesmo com `send_to_all`); validação do admin proíbe destinatários quando `send_to_all`.

**Opções**
- [x] **A (recomendo):** enviar aos dispositivos de todos os usuários, com `// TODO(review)` ← **escolhida**
- [ ] **B:** reproduzir o bug (ninguém recebe)

**Por que A:** o próprio legado (rótulo e validação) contradiz o bug. O custo é um comportamento novo em produção: um aviso chega a quem antes não chegava.

**Se trocar depois:** uma condição no serviço de envio da 038.

**Revisão do João:** pendente

### D-14 — Telas de emergência como no legado; Excel e PDF à parte

- Change: 033, 040, 041, 045 · Achados: A-70, A-78, A-79 · Data: 2026-12-17
- Impacto: alto · Confiança: alta
- Depende de: D-10 · Commit: —

**Cenário:** A coordenadora abre "Emergencias", filtra "Bloque Llanos 34" e março, vê a lista com ícone do tipo e estado, abre o detalhe com mapa e fotos, corrige a descrição e baixa o Excel. Ela nunca cria uma emergência pela web autenticada: quem cria é o morador (formulário público) ou o técnico (app).

**Evidência:** `emergencies/urls.py`, `views.py`, templates `list/detail/edit/basic-report`; `getModuleScreens` (11 telas).

**Opções**
- [x] **A (recomendo):** 033 reproduz lista com filtros, detalhe, edição por `form_type` e troca de estado, sem "Nuevo"; Excel e PDF na change nova 040; criação pela 041 (público) e 045 (app) ← **escolhida**
- [ ] **B:** CRUD genérico do pacote + detalhe/PDF/Excel
- [ ] **C:** só o CRUD do pacote

**Por que A:** é o fluxo comprovado; o CRUD com 64 campos em sequência não existe no legado. O custo é reescrever a spec da 033 na Preparar.

**Se trocar depois:** acrescentar o botão "Nuevo" e o formulário de criação na 033.

**Revisão do João:** pendente

### D-15 — Emergência sai pelo estado "Eliminada", sem exclusão física na web

- Change: 033, 045 · Achados: A-71 · Data: 2026-12-17
- Impacto: alto · Confiança: alta
- Depende de: D-14 · Commit: —

**Cenário:** Um reporte duplicado da mesma capivara precisa sair da lista. O pacote apaga o registro. No legado ele vira "Eliminada", o fim é preenchido e os usuários da empresa são avisados.

**Evidência:** `list.html`/`detail.html` sem excluir; `STATUS_CHOICES` com ELIMINATED; RK-04bf061c2527; `DestroyModelOwnerMixin` só na API.

**Opções**
- [x] **A (recomendo):** na web, retirar pelo estado "Eliminada"; DELETE físico só na API do app, só pelo criador ← **escolhida**
- [ ] **B:** exclusão física só para administrador
- [ ] **C:** exclusão como o pacote pede

**Por que A:** preserva o histórico e as notificações como no legado. O custo é que registros errados continuam na base.

**Se trocar depois:** incluir a rota de exclusão e o botão; o banco não muda.

**Revisão do João:** pendente

### D-16 — Endereço do Nominatim só para exibir

- Change: 033 · Achados: A-73 · Data: 2026-12-17
- Impacto: médio · Confiança: alta
- Depende de: nenhuma · Commit: —

**Cenário:** Uma emergência em lat 4.15, long -73.60 é salva. O pacote quer gravar "Puerto Gaitán, Meta" em `locationName`. No legado a função que buscaria isso não tem `return` e nunca grava nada.

**Evidência:** `emergencies/utils.py` `get_location_by_coords` sem `return`; `views.emergencies_edit` busca o Nominatim só para exibir; RK-8b3dd1d75dd7, RK-d04b67ef7764.

**Opções**
- [x] **A (recomendo):** não derivar `locationName` ao salvar; mostrar o endereço do Nominatim só no detalhe/edição, sem gravar ← **escolhida**
- [ ] **B:** gravar `locationName` e o cache pelo geocoding reverso
- [ ] **C:** omitir o Nominatim

**Por que A:** é o comportamento observável do legado. O custo é não ter o endereço gravado para relatórios.

**Se trocar depois:** chamar o geocoding no salvar e preencher os dois campos.

**Revisão do João:** pendente

### D-17 — Configuração lida pela chave certa

- Change: 002, 007, 045 · Achados: A-16 · Data: 2026-12-17
- Impacto: médio · Confiança: média
- Depende de: nenhuma · Commit: —

**Cenário:** O administrador grava `ONLY_EMERGENCIES_WITHIN_ZONE = OFF` para aceitar reportes fora da zona. No legado o código lê `config.values` (com s) e quebra quando a chave existe.

**Evidência:** `maps/models.py:63-80` (`config.values`); `main/models.py` (campo `value`).

**Opções**
- [x] **A (recomendo):** ler `value`; com OFF, aceitar qualquer ponto; `PROXIMITY_DISTANCE` em metros, padrão 50 ← **escolhida**
- [ ] **B:** reproduzir o erro

**Por que A:** o erro não é comportamento defensável. O custo é que, com OFF, o novo aceita pontos que o legado recusava (ou quebrava).

**Se trocar depois:** só a função de leitura.

**Revisão do João:** pendente

### D-18 — Histórico de alterações com o tipo certo e só leitura

- Change: 016, 012, 013, 015 · Achados: A-35, A-42 · Data: 2026-12-17
- Impacto: alto · Confiança: média
- Depende de: nenhuma · Commit: —

**Cenário:** Alguém muda o nome do projeto "Corredor Sur" para "Corredor Sur II". No legado o histórico grava `model_type = 'task'` para projeto e cliente, e a tela que lê por tipo nunca acha a mudança.

**Evidência:** `activities/models.py:310-356`; RK-4d70b8cb460c, RK-2b01ba833c67, RK-591b7248704b, RK-6fac5b471ed1, RK-e14f5aed1ef2, RK-191d17fe1aa3, RK-a5e36e1c2e7a, RK-0fe834dfd0eb; `admin.py` (`ChangeLog` genérico).

**Opções**
- [x] **A (recomendo):** gravar `client`, `project`, `activity` ou `task`; 016 é lista só leitura + serviço único de gravação ← **escolhida**
- [ ] **B:** reproduzir o bug e o CRUD do pacote

**Por que A:** as choices e a leitura do próprio legado só funcionam com o tipo certo; auditoria editável perde valor. O custo é divergir do dado gravado pelo legado.

**Se trocar depois:** uma constante no serviço e reabrir as telas de edição na 016.

**Revisão do João:** pendente

### D-19 — Só o criador (ou administrador) exclui a atividade

- Change: 015 · Achados: A-40 · Data: 2026-12-17
- Impacto: alto · Confiança: alta
- Depende de: D-06 · Commit: —

**Cenário:** O técnico Luis tenta apagar a atividade "Censo de aves" criada pela técnica Paula. No legado a API responde 401.

**Evidência:** `activities/api.py` (`DestroyModelOwnerMixin`); `main/contrib/mixings.py`.

**Opções**
- [x] **A (recomendo):** só o criador, ou um administrador, exclui ← **escolhida**
- [ ] **B:** qualquer usuário da empresa
- [ ] **C:** só administrador

**Por que A:** é o legado (API) mais o acesso do admin. O custo é uma checagem extra na exclusão.

**Se trocar depois:** a guarda da rota DELETE da 015.

**Revisão do João:** pendente

### D-20 — Notificação de atividade com descrição vazia

- Change: 015 · Achados: A-41 · Data: 2026-12-17
- Impacto: baixo · Confiança: média
- Depende de: D-12 · Commit: —

**Cenário:** Paula cria a atividade "Revisión de cámaras" sem descrição. No legado `description[:200]` falha em silêncio e ninguém é avisado.

**Evidência:** `activities/models.py` `Activity.send_notification` (`body=self.description[:200]`).

**Opções**
- [x] **A (recomendo):** usar "" quando a descrição for nula e notificar ← **escolhida**
- [ ] **B:** reproduzir o bug

**Por que A:** o bug é uma exceção engolida, não uma regra. O custo é um push a mais.

**Se trocar depois:** uma condição no serviço de notificação da 015.

**Revisão do João:** pendente

### D-21 — Hash da empresa por gancho central no cliente do banco

- Change: 017 e todas que gravam modelos da lista · Achados: A-45 · Data: 2026-12-17
- Impacto: médio · Confiança: média
- Depende de: D-02 · Commit: —

**Cenário:** O administrador muda a cor da zona "Bloque Llanos 34". O app do técnico consulta `/api/companies/7/hash`, vê o hash novo e recarrega os mapas.

**Evidência:** RK-19f5f47ab7fa, RK-2dea2db73161; `companies/models.py:326-355`; `companies/api.py` (`/hash`).

**Opções**
- [x] **A (recomendo):** extensão do cliente Prisma criada na 017 com a lista de modelos do legado; modelos criados depois disparam sem reabrir a 017 ← **escolhida**
- [ ] **B:** cada change chama `touchCompany` ao gravar
- [ ] **C:** calcular o hash sob demanda

**Por que A:** funciona em qualquer ordem do Loop e concentra a regra num ponto. O custo é um gancho implícito que o Implementador precisa conhecer.

**Se trocar depois:** trocar a extensão por chamadas explícitas.

**Revisão do João:** pendente

### D-22 — Categorias iniciais como seed de desenvolvimento

- Change: 018, 019 · Achados: A-47 · Data: 2026-12-17
- Impacto: baixo · Confiança: alta
- Depende de: nenhuma · Commit: —

**Cenário:** Um ambiente novo começa sem "Mamíferos", "Aves", "Reptiles", "Anfibios" e "Desconocido".

**Evidência:** `companies/fixtures/categories.json` (carregada à mão com `loaddata`).

**Opções**
- [x] **A (recomendo):** seed opcional `prisma db seed` com a fixture ← **escolhida**
- [ ] **B:** migração de dados
- [ ] **C:** nada

**Por que A:** é como o legado carrega e não mistura dado com estrutura. O custo é lembrar de rodar o seed.

**Se trocar depois:** mover o seed para uma migração.

**Revisão do João:** pendente

### D-23 — Deploy com um serviço só e volumes para banco e arquivos

- Change: 034-deployment · Achados: A-14 · Data: 2026-12-17
- Impacto: médio · Confiança: alta
- Depende de: D-07 · Commit: —

**Cenário:** O pacote pede três serviços (web, api, db sqlite). sqlite não é servidor, e frontend e backend são o mesmo Next.js. As fotos das emergências sumiriam a cada recriação do container.

**Evidência:** 034 `proposal.md`; `config.yaml` (stack); legado `MEDIA_ROOT` com imagens, miniaturas, avatares, `magnetic_plans/`.

**Opções**
- [x] **A (recomendo):** um serviço `app` Next.js + volume do sqlite + volume de uploads; sem celery, redis ou rabbitmq ← **escolhida**
- [ ] **B:** dois serviços web/api
- [ ] **C:** como o pacote

**Por que A:** é o mínimo que roda a stack definida e preserva os dados. O custo é não ter fila para envio de push (síncrono).

**Se trocar depois:** acrescentar serviços ao compose.

**Revisão do João:** pendente

### D-24 — Registro de dispositivo exige login; desvincular não

- Change: 027 · Achados: A-58 · Data: 2026-12-17
- Impacto: médio · Confiança: média
- Depende de: D-10 · Commit: —

**Cenário:** O celular de Luis registra o token FCM ao entrar e o desvincula ao sair. No legado as duas rotas são `AllowAny`, mas o registro usa o usuário atual e quebra se anônimo.

**Evidência:** `notifications2/api.py:17-63`; `serializer.py` (`CurrentUserDefault`).

**Opções**
- [x] **A (recomendo):** registro exige JWT; desvincular aceita só o token do dispositivo ← **escolhida**
- [ ] **B:** as duas abertas, como o legado
- [ ] **C:** as duas autenticadas

**Por que A:** o registro já dependia do usuário; desvincular sem login permite limpar após o logout. O custo é nenhum para o app.

**Se trocar depois:** a guarda das duas rotas.

**Revisão do João:** pendente

### D-25 — API de contatos lista todos, como o legado

- Change: 031 · Achados: A-63 · Data: 2026-12-17
- Impacto: médio · Confiança: média
- Depende de: D-10 · Commit: —

**Cenário:** O técnico da empresa A abre "Contactos" no app e vê também os contatos da empresa B.

**Evidência:** `zones/api.py:9-17` (comentário `TODO: Filter by company`).

**Opções**
- [x] **A (recomendo):** listar todos, com `// TODO(review)` do filtro por empresa ← **escolhida**
- [ ] **B:** filtrar pelas empresas do usuário

**Por que A:** é o comportamento comprovado; o filtro é melhoria anunciada mas não feita, registrada como sugestão. O custo é manter a exposição entre empresas.

**Se trocar depois:** um filtro na consulta da API.

**Revisão do João:** pendente

### D-26 — Itens de menu PECS em lista indentada, sem arrastar

- Change: 026 · Achados: A-57 · Data: 2026-12-17
- Impacto: baixo · Confiança: alta
- Depende de: nenhuma · Commit: —

**Cenário:** O administrador põe "Fauna del río" como filho de "Guías". No legado arrasta o item na árvore.

**Evidência:** `pecs/admin.py:12-15` (`DraggableMPTTAdmin`); `pecs/models.py:78-112`.

**Opções**
- [x] **A (recomendo):** lista indentada com escolha do pai no formulário ← **escolhida**
- [ ] **B:** árvore arrastável

**Por que A:** mesmo resultado com menos código. O custo é reordenar por formulário, não por arrastar.

**Se trocar depois:** componente de árvore na 026.

**Revisão do João:** pendente

### D-27 — Permissões finas do Django fora de escopo

- Change: 028, 035 · Achados: A-59 · Data: 2026-12-17
- Impacto: médio · Confiança: alta
- Depende de: D-05 · Commit: —

**Cenário:** O admin do legado permite dar a um usuário só "pode alterar Departamento". Nenhuma tela de negócio usa isso.

**Evidência:** `users/admin.py:7-32` (`user_permissions`); `users/views.py` olha só grupos.

**Opções**
- [x] **A (recomendo):** acesso por grupo + `is_staff`/`is_superuser`; sem `user_permissions` ← **escolhida**
- [ ] **B:** replicar as permissões por modelo

**Por que A:** o app web do legado só olha grupos. O custo é perder a granularidade do admin.

**Se trocar depois:** tabela de permissões e checagem por modelo.

**Revisão do João:** pendente

### D-28 — Importação SHP/KMZ em Node

- Change: 039-maps-import · Achados: A-77 · Data: 2026-12-17
- Impacto: médio · Confiança: média
- Depende de: D-07 · Commit: —

**Cenário:** O administrador sobe `bloques_parex.shp`, `.dbf`, `.shx` e `.prj`; cada polígono vira uma zona da Parex. O legado faz isso com GDAL/ogr.

**Evidência:** `maps/admin.py` (ImportMixin), `maps/forms.py`, `maps/load.py`, `main/management/commands/import_zones.py`.

**Opções**
- [x] **A (recomendo):** `shapefile` para .shp/.dbf (.prj opcional) e `jszip` + `@tmcw/togeojson` para .kmz ← **escolhida**
- [ ] **B:** GDAL no container

**Por que A:** sem dependência nativa no container, compatível com D-07. O custo é aceitar só shapefiles em WGS84 (ou reprojeção simples a partir do .prj).

**Se trocar depois:** trocar o leitor na 039.

**Revisão do João:** pendente

### D-29 — Excel com `exceljs` e PDF com `@react-pdf/renderer`

- Change: 040-emergencies-reports · Achados: A-78 · Data: 2026-12-17
- Impacto: baixo · Confiança: média
- Depende de: D-14, D-23 · Commit: —

**Cenário:** A coordenadora baixa o relatório PDF da emergência 812 em folha Carta, margens de 0,75 pol. O legado gera o PDF a partir de um template HTML.

**Evidência:** `emergencies/views.py` (PDF de `basic-report`, Letter, 0.75in) e export Excel; nenhuma biblioteca definida no pacote.

**Opções**
- [x] **A (recomendo):** `exceljs` para o Excel e `@react-pdf/renderer` para o PDF; URL pública do Excel montada com `APP_BASE_URL` ← **escolhida**
- [ ] **B:** PDF por navegador headless (Playwright/Chromium) a partir de HTML

**Por que A:** não põe um navegador dentro do container de um só serviço (D-23). O custo é redesenhar o template do PDF em componentes, sem reaproveitar o HTML do legado.

**Se trocar depois:** só o gerador de PDF da 040.

**Revisão do João:** pendente

### D-30 — Empresa ativa guardada em cookie assinado

- Change: 036-company-context · Achados: A-08 · Data: 2026-12-17
- Impacto: médio · Confiança: média
- Depende de: D-04 · Commit: —

**Cenário:** Um morador abre `/public/parex-fauna/7` sem login; o legado grava a empresa na sessão para as telas seguintes. A coordenadora troca de "Parex" para "Frontera" no seletor do menu.

**Evidência:** `main/middleware.py` (`SetCompanySessionMiddleware`), `companies/views.py` (`select_company`, `set_company_session`).

**Opções**
- [x] **A (recomendo):** cookie assinado com o id da empresa, apagado no logout; `set_company` só aceita empresa do próprio usuário (403 nas outras, `// TODO(review)`) ← **escolhida**
- [ ] **B:** gravar na tabela de sessão do servidor

**Por que A:** funciona também para o visitante sem login, como a rota pública do legado. O custo é validar a assinatura e a pertença a cada requisição.

**Se trocar depois:** mover a leitura para a sessão da 035.

**Revisão do João:** pendente

### D-31 — Sessão web e refresh tokens em tabelas próprias

- Change: 035-auth-and-access · Achados: A-06 · Data: 2026-12-17
- Impacto: médio · Confiança: média
- Depende de: D-04 · Commit: —

**Cenário:** Luis sai do app; o refresh token dele precisa deixar de valer, como na blacklist do simplejwt. O primeiro administrador precisa existir antes de qualquer login.

**Evidência:** `settings/common.py` (SIMPLE_JWT com rotação e blacklist; sessão Django); `main/api.py` (`LogoutAPIView`).

**Opções**
- [x] **A (recomendo):** tabela `auth_session` para a sessão web e `auth_refresh_token` com `blacklistedAt`; script `scripts/create-superuser.ts` para o primeiro acesso ← **escolhida**
- [ ] **B:** sessão sem estado (JWT em cookie) e blacklist em memória

**Por que A:** a revogação sobrevive a reinício, como a blacklist em banco do legado. O custo são duas tabelas a limpar periodicamente.

**Se trocar depois:** trocar o armazenamento de sessão na 035.

**Revisão do João:** pendente

### D-32 — PWA do formulário público reproduzida com nome configurável

- Change: 041-emergencies-public-report · Achados: A-79 · Data: 2026-12-17
- Impacto: baixo · Confiança: baixa
- Depende de: nenhuma · Commit: —

**Cenário:** O morador instala o formulário "Parex Fauna" na tela do celular para reportar animais na estrada sem procurar o link.

**Evidência:** `assets/manifest.json`, `assets/js/service-worker.js`, settings PWA (nome "Parex Fauna", escopo `/public/parex-fauna/`).

**Opções**
- [x] **A (recomendo):** manifesto + service worker no escopo `/public/`, nome vindo de variável de ambiente (padrão "Parex Fauna") ← **escolhida**
- [ ] **B:** não reproduzir a PWA
- [ ] **C:** PWA fixa só para `/public/parex-fauna/`

**Por que A:** mantém o comportamento instalável do legado sem gravar uma empresa no código. O custo é um escopo mais largo que o do legado (todas as empresas). Confiança baixa: não se leu o conteúdo do service worker.

**Se trocar depois:** remover o manifesto e o service worker da 041.

**Revisão do João:** pendente

# Changes juntadas

## 001-project-foundation

- Juntada em `8384f39` (merge `--no-ff`) e arquivada em 2026-12-17; resultado em
  `orquestracao/juntar.md`. Achados do Conferir aplicados: A-01, A-02, A-03, A-06, A-07, A-08,
  A-09, A-10, A-11, A-12 (detalhe em `orquestracao/001/decisoes.md`).

### Achados da 001

#### A-001-01 — O design da 001 repetia o modelo de dados inteiro, com os erros já corrigidos nas changes donas
- Tipo: modelo · Impacto: médio
- Evidência: `design.md` original, "Modelo de datos completo abajo; cada change de entidad repite solo su tabla" (32 entidades + 16 "de referência"); A-05, A-09, A-10, A-11 corrigem essas tabelas nas changes donas, não aqui.
- Pacote: modelo completo na fundação, sem task que o use.
- Legado: cada tabela pertence a um app Django; a 001 não tem modelo.
- Correção: `design.md` da 001 sem modelo de dados; cada change é a única fonte da sua tabela. Prisma da 001 sem `model`.

#### A-001-02 — Faltava o mapa de componentes genéricos que todas as changes citam
- Tipo: tela · Impacto: médio
- Evidência: 017 `design.md:5-6` ("nombres genéricos mapeados a shadcn/ui en el diseño de la fundación"); contagem da coluna Componente em todas as changes (evidência § 8).
- Correção: tabela "Mapa de componentes" no `design.md` (input, textarea, select, lookup, multiselect, toggle/switch, date, date-time, file, read-only).

#### A-001-03 — Máscaras e serviços de endereço brasileiros não se aplicam
- Tipo: tela · Impacto: baixo
- Evidência: coluna Máscara de todas as changes (só `DD/MM/YYYY HH:mm` e limites de tamanho); dados colombianos (DANE, NIT) em `settings/common.py` e modelos.
- Pacote: `proposal.md` citava "máscaras de entrada y servicios de dirección según design.md § Máscaras de campo y servicios", seção que não existia; `AGENTS.md` cita ViaCEP/IBGE de forma genérica.
- Correção: `locale-and-formats` cobre só data, data-hora, número e moeda; sem ViaCEP/IBGE nem máscara de documento.

#### A-001-04 — Forma do erro de validação: a do DRF do legado
- Tipo: regra · Impacto: baixo
- Evidência: `settings/common.py` `EXCEPTION_HANDLER = main.exceptions.custom_exception_handler`; `main/exceptions.py` só muda o caso de token inválido (452) e mantém o handler padrão do DRF: `400 {"<campo>": ["<mensagem>"]}`.
- Pacote: "400 con mensaje por campo", sem forma.
- Correção: `{"<campo>": ["<mensagem>"]}` e `non_field_errors`, a mesma forma que a API do app móvel (D-10) precisa reproduzir.

#### A-001-05 — "CORS solo para el origen del frontend" não protege a escrita
- Tipo: regra · Impacto: médio
- Evidência: D-23 (um processo só, mesma origem); armadilha da build: CORS não barra escrita.
- Pacote: task 2.3 pedia CORS.
- Correção: guarda de escrita por `Origin` igual a `APP_BASE_URL` e tipo de conteúdo `application/json` (ou multipart declarado); sem CORS.

#### A-001-06 — Datas só-data apareciam um dia antes
- Tipo: regra · Impacto: médio
- Evidência: `USE_TZ = True`, `TIME_ZONE = 'America/Bogota'`; armadilha da build (meia-noite UTC aparece um dia antes em São Paulo/Bogotá).
- Correção: `formatDate` formata em UTC; `formatDateTime` em America/Bogota; cenários dos dois casos na spec.

#### A-001-07 — Marca e título sem empresa
- Tipo: tela · Impacto: baixo
- Evidência: `main/templates/base.html` (`<title>` = alias da empresa ou "Chilasi"); `sidebar.html` (logo "CHILASI" sem empresa).
- Correção: marca padrão "Chilasi" na 001; a 036 troca pela da empresa ativa.

#### A-001-08 — Contêiner da fundação alinhado à D-23
- Tipo: dependência · Impacto: baixo
- Evidência: D-23; `docker-compose.yml` do legado (app, celery, rabbitmq, postgis, redis).
- Pacote: task 1.1 exigia `docker compose up --build` sem dizer quais serviços.
- Correção: um serviço `app` + volume `fauna-data` para o sqlite; o resto na 034.

#### A-001-09 — Dashboard do legado fica em `/`
- Tipo: tela · Impacto: baixo
- Evidência: `main/urls.py` (`path('', dashboard)`, `geo-viewer/`); 042 e 043 usam essas rotas.
- Correção: a 001 entrega `/` como "Inicio" provisório que a 042 substitui; hrefs previstos no registro de navegação: `/`, `/geo-viewer/`, `/emergencies/`.

#### A-001-10 — `form` saiu do registro do shadcn; o substituto é `field`
- Tipo: dependência · Impacto: baixo · Etapa: Implementar, 2026-12-17
- Evidência: `npx shadcn@latest add form` (shadcn 4.24.1, estilo `base-nova`) termina sem criar arquivo; `npx shadcn@latest docs form` → "No documentation links available for form"; `shadcn view field` existe e é o componente de formulário atual.
- Pacote: task 1.2 lista `form`.
- Correção: `components/ui/field.tsx` (`Field`, `FieldLabel`, `FieldError`…) no lugar de `form`; o formulário base (`components/form/entity-form.tsx`) controla valores, erros e envio sem `react-hook-form`.

#### A-001-11 — Versão estável do Prisma é a 7.10.1, com config e adaptador de driver
- Tipo: dependência · Impacto: baixo · Etapa: Implementar, 2026-12-17
- Evidência: `npm view prisma dist-tags` → `latest: 8.0.0-rc.45` (pré-lançamento), `prev: 7.10.1` (última estável); `prisma init` da 7.10.1 gera `prisma.config.ts` e o gerador `prisma-client`; a referência de sqlite da 7 exige `@prisma/adapter-better-sqlite3`.
- Pacote: design já previa "si la versión estable exige adaptador de driver o `prisma.config.ts`, se usa lo que su documentación indique".
- Correção: `prisma@7.10.1`, `@prisma/client@7.10.1`, `@prisma/adapter-better-sqlite3@7.10.1`; `prisma.config.ts` lê `DATABASE_URL`; cliente gerado em `generated/prisma` (fora do git, gerado no `postinstall` e no build). `DATABASE_URL` não muda.

#### A-001-12 — Fontes do sistema em vez de fontes baixadas no build
- Tipo: dependência · Impacto: baixo · Etapa: Implementar, 2026-12-17
- Evidência: o scaffold do Next 16.5.3 usa `next/font/google` (Geist), que baixa as fontes da internet no `next build` e no build da imagem Docker.
- Pacote: design cita "fuentes" no `app/layout.tsx` sem dizer quais; o legado não define fonte própria além do tema.
- Correção: `--font-sans`/`--font-mono` com a pilha de fontes do sistema em `app/globals.css`; o build não depende de rede para fontes.

#### A-001-13 — O arranque encadeado deixava o porto fechado com a base inacessível
- Tipo: regra · Impacto: médio · Etapa: Implementar (tentativa 2, revisão 1 item 1), 2026-12-17
- Evidência: `revisao.md` item 1; `npm run start` com `DATABASE_URL=file:/dev/null/fauna-review.db` saía com código 1 (reproduzido por `tests/e2e/startup.spec.ts` antes da correção); spec app-shell "Base de datos inaccesible" exige `503` por HTTP.
- Correção: `scripts/start.mjs` (npm run start e contêiner) valida o ambiente, aplica `prisma migrate deploy` e serve sempre; se a migração falha, define `DB_UNAVAILABLE=1` e `proxy.ts` responde `503 {"detail": "Servicio no disponible."}` em toda rota exceto `/api/health`, que responde `503 {"status":"error"}`. Variável ausente continua parando o arranque com o nome dela.

#### A-001-14 — A saúde dizia "ok" com a migração falha e o seletor guardava o nome anterior
- Tipo: regra · Impacto: médio · Etapa: Implementar (tentativa 3, revisão 2 itens 1 e 2), 2026-12-17
- Evidência: `revisao.md` (revisão 2) itens 1 e 2. Reproduzido: SQLite descartável com uma migração falha registrada em `_prisma_migrations` → `prisma migrate deploy` sai com 1 (P3009), mas `/api/health` respondia `200 {"status":"ok"}` porque só fazia `SELECT 1`. `Lookup` com `value=1, selectedLabel="Colombia"` re-renderizado com `value=2, selectedLabel="Ecuador"` seguia mostrando "Colombia".
- Correção: `/api/health` responde `503 {"status":"error"}` sempre que `DB_UNAVAILABLE=1` (qualquer falha de migração), antes do `SELECT 1`; completa A-001-13. `Lookup` guarda o rótulo escolhido junto do id escolhido e só o usa enquanto `value` for esse id; fora disso vale `selectedLabel` ou o nome buscado do valor atual.

### Decisões da 001

#### D-001-01 — Edição manda só o que mudou, por PATCH

- Change: 001-project-foundation · Achados: — · Data: 2026-12-17
- Impacto: alto · Confiança: média
- Depende de: nenhuma · Commit: 8384f39

**Cenário:** A administradora Ana abre a empresa "Parex" para trocar o telefone. Ao mesmo tempo, Bruno muda o logo da mesma empresa e salva. Ana salva depois. Se o formulário dela mandar o objeto inteiro, o logo antigo volta e o trabalho do Bruno some.

**Evidência:** pacote 001 (`PUT /:id`); Django admin do legado manda o formulário inteiro; DRF do legado aceita `PATCH` (UpdateModelMixin `partial_update`); armadilha da build: "formulário de edição que manda o objeto inteiro desfaz a gravação de outra pessoa".

**Opções**
- [x] **A (recomendo):** `PATCH /:id` com só os campos alterados; o formulário compara com os valores carregados ← **escolhida**
- [ ] **B:** `PUT /:id` com o objeto inteiro, como o pacote e o Django admin
- [ ] **C:** `PUT /:id` aceitando corpo parcial

**Por que A:** é o único caminho que não apaga a gravação concorrente e usa o verbo HTTP certo para atualização parcial. O custo é diferir do Django admin (que regrava tudo) e exigir que cada formulário calcule o diff, feito uma vez no formulário base da 001.

**Se trocar depois:** trocar o método no `withApi` e no formulário base; as rotas de cada change mudam de `PATCH` para `PUT`.

**Revisão do João:** pendente

#### D-001-02 — Tamanho de página das listas: 100, como o admin do legado

- Change: 001-project-foundation · Achados: — · Data: 2026-12-17
- Impacto: baixo · Confiança: média
- Depende de: nenhuma · Commit: 8384f39

**Cenário:** O administrador abre a lista de municípios (cerca de 1.100 linhas). No legado, o Django admin mostra 100 por página. O pacote pede paginação sem dizer o tamanho.

**Evidência:** `main/admin.py` sem `list_per_page` (vale o padrão do Django admin, 100); `REST_FRAMEWORK` sem paginação padrão.

**Opções**
- [x] **A (recomendo):** `size` padrão 100, máximo 100 ← **escolhida**
- [ ] **B:** `size` padrão 20, máximo 100
- [ ] **C:** sem paginação, como a API DRF do legado

**Por que A:** reproduz o que o administrador via no legado e limita a carga. O custo são listas longas no celular, resolvidas pela rolagem interna da tabela.

**Se trocar depois:** só a constante em `lib/api/pagination.ts` e os testes de paginação.

**Revisão do João:** pendente

#### D-001-03 — Ferramentas de teste: Vitest e Playwright

- Change: 001-project-foundation · Achados: — · Data: 2026-12-17
- Impacto: médio · Confiança: média
- Depende de: nenhuma · Commit: 8384f39

**Cenário:** Toda change precisa de um teste por cenário, inclusive "a página abre a 390 px". Sem um executor definido na fundação, cada change escolheria o seu.

**Evidência:** nenhum documento do pacote nem diretiva do autor define executor de testes; o legado usa testes Django, sem equivalente em Node.

**Opções**
- [x] **A (recomendo):** Vitest (unidade e API com sqlite descartável) + Playwright (smoke e e2e) ← **escolhida**
- [ ] **B:** Jest + Playwright
- [ ] **C:** só Vitest, sem e2e de navegador

**Por que A:** Vitest roda TypeScript e ESM sem configuração extra e Playwright cobre os prints a 1366 px e 390 px que o Verificador exige. O custo é um navegador headless no ambiente de testes (não no contêiner de produção).

**Se trocar depois:** reescrever a configuração de testes e os helpers; os testes em si mudam pouco.

**Revisão do João:** pendente

# Achados

## Índice dos achados

| Id | Change | Achado | Impacto | Decisão |
|---|---|---|---|---|
| A-01 | 001 | 001 não passa em `openspec validate --strict` | baixo | nenhuma |
| A-02 | 001 | Fundação inventa relações por slug/daneCode/companyId | médio | nenhuma |
| A-03 | 001 | Regras do legado deixadas como "sin lugar / Pendientes" na 001 | alto | nenhuma |
| A-04 | todas | Ordem numérica quebra as dependências reais | alto | D-02 |
| A-05 | 007-010, 017, 037 | Ciclo de FK empresa <-> mapas | alto | D-03 |
| A-06 | 001, 035, 028, 044 | Nenhuma change tem autenticação nem controle de acesso | alto | D-04, D-05, D-27 |
| A-07 | 001, 002-031 | Navegação inventada; cadastros do admin abertos a qualquer usuário | alto | D-06 |
| A-08 | 001, 036 | Falta empresa ativa na sessão (multiempresa) | alto | nenhuma |
| A-09 | 001 e donas | Tabelas M2M e entidades reais tratadas como "referência" | alto | D-03, D-09, D-11, D-12 |
| A-10 | 001-033 | Rótulos crus em inglês e nomes técnicos | médio | nenhuma |
| A-11 | 001, 007-010, 033 | Geometria tratada como texto digitado | alto | D-07 |
| A-12 | 001 | Locale e fuso horário | médio | D-08 |
| A-13 | várias | API do app móvel ausente | alto | D-10 |
| A-14 | 034 | Deploy com serviços errados e sem volume de uploads | médio | D-23 |
| A-15 | 033, 043, 034 | Token do Mapbox fixo no template do legado | médio | nenhuma |
| A-16 | 002 | Configuration: API pública e chaves usadas pelas regras | médio | D-17 |
| A-17 | 003 | icon/market são imagens; áreas com default 0; cor do marcador | médio | nenhuma |
| A-18 | 003 | API pública de tipos de emergência com URL do marcador | baixo | D-10 |
| A-19 | 004, 005, 006 | slug é gerado, não digitado | médio | nenhuma |
| A-20 | 005 | País opcional e tamanhos | baixo | nenhuma |
| A-21 | 006 | geo_location nunca é gravado; não digitar ponto | baixo | nenhuma |
| A-22 | 007, 008, 009 | Falta created_at nas geometrias | médio | nenhuma |
| A-23 | 007, 008, 009 | Tipos e tamanhos herdados de ElementMap errados | médio | nenhuma |
| A-24 | 007 | backgroundColor marcado como "origem desconhecida" | baixo | nenhuma |
| A-25 | 007, 008, 009, 010 | Listas, filtros, ação em lote e import/export do admin | baixo | nenhuma |
| A-26 | 007, 008, 009, 010 | Exclusão protegida (PROTECT) não modelada | médio | nenhuma |
| A-27 | 007, 008, 009 | API GeoJSON de mapas para o app | médio | D-10 |
| A-28 | 010 | Filtros dos selects de Corredor Vial | médio | nenhuma |
| A-29 | 011 | userCreatedId "origem desconhecida"; created/updated com origem errada | médio | nenhuma |
| A-30 | 011 | size/fileType nunca calculados; thumbnails é arquivo | baixo | nenhuma |
| A-31 | 011 | Lista e filtros do admin de vídeos | baixo | nenhuma |
| A-32 | 012-021 | Tamanhos, choices, defaults e on_delete perdidos | alto | nenhuma |
| A-33 | 012, 013, 014, 015 | Datas automáticas e "Creado por" vindo da sessão | médio | nenhuma |
| A-34 | 012, 013, 014, 015 | Listas e APIs de atividades não filtram por empresa | médio | nenhuma |
| A-35 | 012, 013, 015, 016 | Histórico de alterações (ChangeLog) mal descrito | alto | D-18 |
| A-36 | 013 | Regra cliente XOR empresa do projeto fora da change | alto | nenhuma |
| A-37 | 015 | activities_task é entidade, não referência | alto | nenhuma |
| A-38 | 015 | PK herdada de MultiImage e imagens da atividade ausentes | alto | D-09 |
| A-39 | 015 | Prioridade, progresso, lista e filtros da atividade | médio | nenhuma |
| A-40 | 015 | Só o criador (ou administrador) exclui a atividade | alto | D-19 |
| A-41 | 015 | Notificação push ao criar e alterar atividade | alto | D-20 |
| A-42 | 016 | ChangeLog não pode ter criar/editar/excluir | alto | D-18 |
| A-43 | 017 | Campos faltando no formulário e no modelo da empresa | alto | nenhuma |
| A-44 | 017 | Colunas da lista de empresas erradas | baixo | nenhuma |
| A-45 | 017 | Regras de slug e hash/updated_at da empresa | alto | D-21 |
| A-46 | 017 | API da empresa para o app (leitura por membro + /hash) | médio | D-10 |
| A-47 | 018 | Dados iniciais de tipos e categorias | baixo | D-22 |
| A-48 | 018 | Exclusão de tipo apaga categorias (CASCADE) | baixo | nenhuma |
| A-49 | 019 | Categoria: ícone, zonas, import/export, ação por zona, endpoint | médio | nenhuma |
| A-50 | 020 | Tipos de incidente: campos faltando | médio | nenhuma |
| A-51 | 021 | Configuração Excel 1:1 com empresa e colunas em linha | médio | nenhuma |
| A-52 | 022, 023 | notifications v1 não tem tela no legado | alto | D-11 |
| A-53 | 022 | Log de notificação v1: tipos e tela errados | baixo | D-11 |
| A-54 | 023 | Notificação v1: campos e regras errados | médio | D-11 |
| A-55 | 024 | Páginas PECS: imagens, tipos, editor rico, página pública | médio | D-10 |
| A-56 | 025 | API móvel do menu PECS | baixo | D-10 |
| A-57 | 026 | Itens de menu: árvore, link, vídeo | médio | D-26 |
| A-58 | 027 | Dispositivos: endpoints móveis e tipos | médio | D-24 |
| A-59 | 028, 035 | Modelo de usuário incompleto e campos tratados errado | alto | D-04, D-27 |
| A-60 | 028, 038 | Sinal de notificação ao associar empresa sem change | médio | D-12 |
| A-61 | 029 | Notas: API e tela divergentes | médio | D-10 |
| A-62 | 030 | Zonas (zones_zone): nome único e tamanho | baixo | nenhuma |
| A-63 | 031 | Contatos: "Subido por" da sessão, API sem escopo, inline na empresa | médio | D-25 |
| A-64 | 032 | Imagens são anexos da emergência/atividade, não CRUD | médio | D-09 |
| A-65 | 032 | RK-339f49ce3eaf: anexar imagem notifica | médio | nenhuma |
| A-66 | 033 | PK da emergência herdada de MultiImage | alto | D-09 |
| A-67 | 033 | extraCategory é texto (256), não FK | alto | nenhuma |
| A-68 | 033 | Campos com tipo trocado, inventados, tamanhos e defaults | médio | nenhuma |
| A-69 | 033 | Choices de status, nível e fonte ausentes | médio | nenhuma |
| A-70 | 033 | Emergência não é CRUD: telas do legado | alto | D-14 |
| A-71 | 033 | Exclusão física que o legado não tem na web | alto | D-15 |
| A-72 | 033 | Regras de validação da emergência estacionadas na 001 | alto | D-17 |
| A-73 | 033 | Endereço Nominatim nunca é gravado no legado | médio | D-16 |
| A-74 | 033 | Regra de notificação da emergência sem conteúdo | alto | D-12 |
| A-75 | 033 | RK-f4a9b8365670 (avatar) agrupada errado | baixo | nenhuma |
| A-76 | 038 (nova) | notifications2: tela de envio, log e push FCM sem change | alto | D-12, D-13 |
| A-77 | 039 (nova) | Importação SHP/KMZ sem change | alto | D-28 |
| A-78 | 040 (nova) | Relatórios Excel e PDF da emergência sem change | alto | D-14 |
| A-79 | 041 (nova) | Formulário público de reporte sem change | alto | D-14 |
| A-80 | 042 (nova) | Dashboard sem change | alto | nenhuma |
| A-81 | 043 (nova) | Geovisor sem change | alto | D-07 |
| A-82 | 044 (nova) | API móvel de conta do usuário sem change | médio | D-10 |
| A-83 | 045 (nova) | API móvel de emergências e upload sem change | alto | D-10, D-15 |
| A-84 | fora de escopo | Dispositivos v1, endpoints de teste, /auth/register/, OpenAPI | baixo | D-10 |
| A-85 | 033, 035, 024 | Rotas do legado sem destino: /emergencies/json/, /accounts/, /tinymce/ | baixo | nenhuma |
| A-001-01 | 001 | Design da 001 repetia o modelo de dados inteiro | médio | nenhuma |
| A-001-02 | 001 | Faltava o mapa de componentes genéricos | médio | nenhuma |
| A-001-03 | 001 | Máscaras e serviços de endereço brasileiros não se aplicam | baixo | nenhuma |
| A-001-04 | 001 | Forma do erro de validação: a do DRF do legado | baixo | nenhuma |
| A-001-05 | 001 | CORS não protege a escrita; guarda por Origin e tipo de conteúdo | médio | nenhuma |
| A-001-06 | 001 | Datas só-data apareciam um dia antes | médio | nenhuma |
| A-001-07 | 001 | Marca e título sem empresa | baixo | nenhuma |
| A-001-08 | 001 | Contêiner da fundação alinhado à D-23 | baixo | nenhuma |
| A-001-09 | 001 | Dashboard do legado fica em / | baixo | nenhuma |
| A-001-10 | 001 | `form` saiu do shadcn; substituto `field` | baixo | nenhuma |
| A-001-11 | 001 | Prisma estável 7.10.1 com config e adaptador | baixo | nenhuma |
| A-001-12 | 001 | Fontes do sistema em vez de baixadas no build | baixo | nenhuma |
| A-001-13 | 001 | Arranque deixava o porto fechado com a base inacessível | médio | nenhuma |
| A-001-14 | 001 | Saúde dizia ok com migração falha; seletor guardava nome anterior | médio | nenhuma |

---

## Transversais

### A-01 — 001-project-foundation não passa em `openspec validate --strict`
- Change: 001-project-foundation · Tipo: regra · Impacto: baixo
- Evidência: `openspec validate 001-project-foundation --strict` (verificado agora): o requisito "Datos de referencia de solo lectura" de `specs/app-shell/spec.md` não tem SHALL/MUST.
- Pacote: requisito "Datos de referencia de solo lectura" escrito sem SHALL/MUST.
- Legado: não se aplica (é erro de formato do pacote).
- Correção: remover o requisito "Datos de referencia de solo lectura" de `specs/app-shell/spec.md`, já que as tabelas de referência saem da 001 (ver A-09). Se algum requisito dessa natureza ficar, reescrevê-lo com SHALL e com ao menos um "#### Scenario:". Rodar de novo `openspec validate 001-project-foundation --strict` até passar sem erro nem warning.
- Decisão: nenhuma

### A-02 — A fundação inventa relações "prováveis" por coluna de mesmo nome
- Change: 001-project-foundation · Tipo: modelo · Impacto: médio
- Evidência: fundação design.md linhas 843-848 ("MainCountry ↔ MainState comparten slug — probablemente unidas…", City/Company slug, State/City daneCode); main/models.py não tem nenhuma relação por slug ou dane_code.
- Pacote: relações prováveis por slug/daneCode/companyId.
- Legado: só as FKs declaradas nos modelos.
- Correção: remover essas "relações prováveis" do design.md da 001; nenhuma FK além das declaradas no legado.
- Decisão: nenhuma

### A-03 — Regras do legado deixadas como "sin lugar / Pendientes" na 001
- Change: 001-project-foundation, 013, 015, 017, 023, 028, 030, 033, 035, 038, 044 · Tipo: regra · Impacto: alto
- Evidência: 001 proposal.md:36-61 ("Pendientes — el modelo models/forms/serializers/views/signals no está en este build"); getModuleRules de activities, companies, main, users, zones, notifications, emergencies.
- Pacote: as regras abaixo ficam numa lista de pendências da 001, sem change.
- Legado: todas existem e estão ativas no código.
- Correção: tirar a lista de pendências da 001 e levar cada RK para a change dona como requisito com cenário:
  - 013: RK-039f74535fdb, RK-d559973ea438 (cliente XOR empresa — A-36).
  - 015: RK-2b01ba833c67, RK-191d17fe1aa3 (log de mudança de tarefa — A-37).
  - 017: RK-986c9c7f8e97, RK-7e6fa25fe9b9, RK-19f5f47ab7fa, RK-2dea2db73161 (slug e hash — A-45).
  - 023: RK-5d093963c272, RK-f18cbc2a94e7 (registrar como não implementadas, com motivo — A-54).
  - 028/035: RK-41e4971eabe4 (email único), RK-d7e39dcc3424 (username derivado) — A-59.
  - 030: RK-7027b13485ca (nome único — A-62).
  - 033: RK-3ebeb972384f, RK-e94bd5dbd6d7, RK-290699b827e7, RK-1076a72b3148, RK-4849c09b7399 (A-72).
  - 035: RK-44f00407de5a, RK-ec0f561f4dbd (login web) e RK-92b568055324, RK-e67e9b592d44, RK-b4230d8bfe1d (credenciais/token JWT) — A-06.
  - 044: RK-d86c9b8f4409, RK-cadf2748d6bb, RK-5981af974822, RK-d4ed04e09be7 (conta: ativação, operar só sobre si, senhas, link de verificação) — A-82.
  - 038: RK-523ee63a032a, RK-0a18492a61a5, RK-0d3dbce2d83f (A-60, A-76).
- Decisão: nenhuma

### A-04 — Ordem numérica do Loop quebra as dependências reais
- Change: todas (001-045) · Tipo: dependência · Impacto: alto
- Evidência: g1 "Dependencias" (007-011 criam FK para 017 e 028 que ainda não existem); g2 "Dependencias" (016 antes de 012/013/015 por causa dos signals em activities/models.py:310-356; 015 depende de 032 e notifications2); g3 "Dependencias" (tudo depende de User; 026 depende de 024/025; 022 logicamente após 023); g4 "Dependencias" (033 depende de 003, 006, 007, 008, 010, 012, 013, 015, 017, 018, 019, 021, 028, notifications2).
- Pacote: Loop em ordem numérica 001..034; migrações de 007-011, 012-016 e outras criam FK para tabelas que ainda não existem.
- Legado: dependências por FK, M2M e uso em código conforme os relatórios.
- Correção: reordenar o Loop pela dependência real, mantendo os números das pastas existentes e numerando as novas 035-045, com 034 por último. Ordem proposta: 001 → 035 → 002 → 003 → 004 → 005 → 006 → 017 → 018 → 028 → 036 → 016 → 012 → 013 → 014 → 020 → 021 → 007 → 008 → 009 → 010 → 037 → 039 → 019 → 011 → 027 → 038 → 023 → 022 → 029 → 031 → 024 → 025 → 026 → 030 → 032 → 015 → 033 → 040 → 041 → 042 → 043 → 044 → 045 → 034. Cada proposal.md ganha "Depende de:" explícito: 011 (017, 028); 012 (017, 016); 013 (012, 017, 016); 014 (017, 013, 012, 028); 015 (014, 028, 016, 032, 038); 016 (028); 019 (018, 017, 007); 020 (017, 003); 021 (017); 022 (023); 023 (028); 024/025 (017); 026 (024, 025); 027 (028, 035); 029 (028); 030 (nenhuma); 031 (017, 028); 032 (028); 033 (003, 006, 007, 008, 010, 012, 013, 015, 017, 018, 019, 021, 028, 032, 036, 038); 034 (todas). Se o 032 for posto depois da 033 como sugeria g4, vale a D-09: 032 vem antes de 015 e 033.
- Decisão: D-02

### A-05 — Ciclo de FK entre empresa e mapas não tratado
- Change: 007-maps-zonemaps, 008-maps-pointmaps, 009-maps-linemaps, 010-maps-roads, 017-companies-companies, 037-companies-company-maps · Tipo: dependência · Impacto: alto
- Evidência: maps/models.py:33-39 (ZoneMap.owner FK companies.Company null=True PROTECT); getErModel: FK companies_company -> maps_zonemap (zone_id BIGINT nulo) e maps_zonemap/pointmap/linemap/road.owner_id -> companies_company; M2M extra_zones/extra_points/extra_lines; context_processors.py usa company.zone / zone_centroid.
- Pacote: 007-010 vêm antes de 017 e fazem lookup de `ownerId` em `/api/companies_companies`, que ainda não existe; 017 tem `zoneId` apontando para maps_zonemap; as M2M extra_* ficam como "referência" na 001.
- Legado: as duas direções existem; as FKs são nulas.
- Correção: 017 vem antes dos mapas e cria companies_company SEM `zone_id` e SEM `extra_zones`/`extra_points`/`extra_lines`. 007-010 criam suas tabelas com `owner_id` (FK companies_company, PROTECT). Change nova 037-companies-company-maps (depois de 010) acrescenta `companies_company.zone_id` (nulo, FK maps_zonemap, onDelete SetNull), as M2M `extraZones`, `extraPoints`, `extraLines` e o grupo "Mapa y Zonas" (zone, extra_zones, extra_points, extra_lines) no formulário da empresa. Tirar essas M2M da 001.
- Decisão: D-03

### A-06 — Nenhuma change tem autenticação nem controle de acesso
- Change: 001-project-foundation, 035-auth-and-access, 028-users-users, 044-mobile-account-api · Tipo: lacuna · Impacto: alto
- Evidência: settings/common.py `AUTH_USER_MODEL = 'users.user'`, `LOGIN_URL='main-login'`, REST_FRAMEWORK `JWTAuthentication` + `IsAuthenticated`, SIMPLE_JWT (access 5 min, refresh 1 dia, rotate + blacklist; production 1 h/5 dias); senhas Argon2; users/views.py:10-24 login web; users/urls.py (`/auth/`, `/auth/logout/`, `/auth/register/`); main/urls.py `login/`, `refresh/`, `logout/`, `current/`, `register/`, `user/<username>/`; main/api.py TokenObtainAPIView, LogoutAPIView (blacklist), RegisterAPIView, CurrentUserAPIView, UserDetailAPIView; RK-44f00407de5a, RK-ec0f561f4dbd (users/views.py:17,23); RK-92b568055324, RK-d86c9b8f4409, RK-cadf2748d6bb, RK-5981af974822, RK-d4ed04e09be7, RK-e67e9b592d44, RK-b4230d8bfe1d (main/serializers.py).
- Pacote: nenhuma tela de login, sessão, logout nem controle de acesso; 001 proposal.md:40-46 e 57-58 descarta as RK ("el modelo views/serializers no está en este build"); 028 trata User como CRUD comum.
- Legado: login web por email + senha (USERNAME_FIELD='email'; o form posta `username` mas autentica pelo email); só entra quem está no grupo "Administrador de Empresa" (`COMPANY_ADMIN_GROUPS`, `is_company_admin`), senão "No tienes acceso a esta sección." (RK-44f00407de5a); credencial errada "Usuario o contraseña inválidos." (RK-ec0f561f4dbd); logout volta ao login; toda tela web exige login (`@login_required`); Django admin exige is_staff. API móvel: JWT obter/refresh/logout com blacklist do refresh.
- Correção: criar a change 035-auth-and-access logo depois da 001 com: tabela `users_user` completa (AbstractUser + email único usado no login, avatar, send_notifications default true, created/modified automáticos; SEM a M2M companies, que fica na 028); grupos (`auth_group`, `users_user_groups`) com semeadura de "Administrador de Empresa" e "admin"; hash de senha argon2; login/logout web; guarda de rota em todas as telas; login aceito para quem está no grupo "Administrador de Empresa" (telas operacionais) ou é is_staff/is_superuser (grupo Administración); qualquer outro recebe "No tienes acceso a esta sección." (RK-44f00407de5a); credencial errada "Usuario o contraseña inválidos." (RK-ec0f561f4dbd); JWT do app (obter access 5 min / refresh 1 dia, rotação e blacklist; logout invalida o refresh) com RK-92b568055324, RK-e67e9b592d44, RK-b4230d8bfe1d. As RK de conta (RK-d86c9b8f4409, RK-cadf2748d6bb, RK-5981af974822, RK-d4ed04e09be7) vão para a 044 (A-82). A 028 vira tela de administração de usuários + M2M companies, depois da 017. Permissões finas (`user_permissions`) ficam fora de escopo.
- Decisão: D-04, D-05, D-27

### A-07 — Navegação inventada e cadastros do admin abertos a qualquer usuário
- Change: 001-project-foundation, 002 a 031 (telas de cadastro) · Tipo: tela · Impacto: alto
- Evidência: main/templates/includes/sidebar.html; todas as entidades de main/maps/files/companies/pecs/users/notifications/zones só aparecem em */admin.py (Django admin, só staff); DEFAULT_PERMISSION_CLASSES IsAuthenticated nas APIs.
- Pacote: um item de menu por entidade (32 itens com nomes técnicos como "MainConfigurations", "EmergenciesEmergencies"); CRUD aberto a "operador".
- Legado: sidebar com logo e cores da empresa selecionada (`sidebar_background`, `text_color`, `logo`), seletor de empresa (POST `select-company`, empresas do usuário) e itens: Dashboard, Geovisor, "{event_name}s" (ou "Emergencias") -> lista, Registrar (abre `/public/<slug>/` em nova aba, só se `allow_create_emergencies_by_web`), Salir. "Reportes" e "Products" ocultos (`d-none`); "Configuración" e "Perfil" são links "#" sem tela. Cadastros de apoio só no `/admin/`, onde só is_staff cria/edita/exclui; usuários comuns só leem via API/mapa.
- Correção: menu do app = Dashboard, Geovisor, "{event_name}s"/Emergencias, Registrar (condicional a `allow_create_emergencies_by_web`), seletor de empresa, Salir; sidebar com logo, fundo e cor de texto da empresa ativa. Não criar "Reportes", "Products", "Configuración" nem "Perfil". Grupo "Administración" com os cadastros que no legado viviam no Django admin (002-031 e os de 037/038), visível e gravável só por is_staff/is_superuser; a API de escrita desses cadastros exige is_staff/is_superuser.
- Decisão: D-06

### A-08 — Falta a empresa ativa na sessão (multiempresa)
- Change: 001-project-foundation, 036-company-context · Tipo: lacuna · Impacto: alto
- Evidência: main/context_processors.py `companies_info` (empresa da sessão `selected_company_id` ou a primeira do usuário; lista de empresas do usuário; centro do mapa = centróide da zona da empresa ou DEFAULT_LATITUDE 4.145152 / DEFAULT_LONGITUDE -73.613312 / zoom 6; cache 15 min); main/middleware.py `SetCompanySessionMiddleware` (rota `/public/<slug>/<id>` grava a empresa na sessão) e `ClearCacheMiddleware` (`?nocache=true`); companies/views.py `select_company` (POST `set_company/`, grava `selected_company_id`, limpa cache `selected_company_{user}`, volta ao referer ou ao dashboard) e `set_company_session` (POST `set_company-session/`, 200).
- Pacote: nada; listas globais sem filtro.
- Legado: dashboard, geovisor, emergências e demais listas web são filtrados pela empresa ativa da sessão; o seletor mostra só as empresas do usuário; rótulo de evento vem de `company.event_name`.
- Correção: change 036-company-context (depois de 017 e 028, antes de 033): empresa ativa por usuário na sessão (padrão = primeira empresa do usuário); seletor no menu com as empresas do usuário (POST que grava a empresa e volta à página de origem ou ao dashboard); rota `/public/<slug>/<id>` fixa a empresa na sessão; dados de contexto disponíveis às telas: empresa ativa, lista de empresas, logo, fundo, cor de texto, `event_name`, centro do mapa (centróide da zona da empresa, zoom 13, ou 4.145152 / -73.613312, zoom 6). Toda tela operacional (033, 040, 042, 043 e listas de 012-015) filtra pela empresa ativa. Cache de 15 min e `?nocache=true` são opcionais (otimização do legado).
- Decisão: nenhuma

### A-09 — Tabelas M2M e entidades reais tratadas como "tabelas de referência" na 001
- Change: 001-project-foundation, 014, 015, 017, 019, 020, 021, 023, 028, 032, 037, 038 · Tipo: modelo · Impacto: alto
- Evidência: fundação design.md 694-778 e tasks.md 3.1-3.15 (16 tabelas); legado: `ManyToManyField` em ActivityList.assigned_to, Activity.assigned_to, Company.emergencies_allowed/extra_zones/extra_points/extra_lines, Category.zones, Incident.emergency_types, User.companies (users/models.py:26), Notification.recipients (v1 e v2), todas com `filter_horizontal` no admin; `class Task` em activities/models.py; ExcelColumnConfig em companies/models.py; `Emergency(MultiImage)` e Activity com `multiimage_ptr`; notifications2/admin.py:26-54.
- Pacote: cada tabela de junção e algumas entidades são tabelas próprias com API GET só leitura e colunas BigInt, criadas na 001 antes das tabelas que ligam; campos `assignedTo`, `extraZones`, `emergenciesAllowed`, `zones`, `emergencyTypes`, `recipients`, `companies` são "input" de texto.
- Legado: M2M são relações editadas no formulário do dono (seletor duplo), sem tela própria, com FK para as duas pontas. `activities_task`, `companies_excelcolumnconfig`, `emergencies_multiimage`, `notifications2_notification` (tela ativa de envio) e `notifications2_notificationlog` (log só leitura) são entidades com escrita.
- Correção: tirar as 16 tabelas (tasks 3.1-3.15 e o requisito "Datos de referencia de solo lectura") da 001. Cada change dona declara a M2M no Prisma (implícita ou tabela explícita com FK nas duas pontas e unique do par) e um multi-select no formulário: 014 `assigned_to` -> usuários (obrigatório, sem blank); 015 `assigned_to` (opcional); 017 `emergencies_allowed` -> tipos de emergência; 037 `extra_zones`, `extra_points`, `extra_lines`; 019 `zones` -> ZoneMap; 020 `emergency_types`; 023 `recipients` (v1); 028 `users_user_companies` (obrigatório); 038 `recipients` (v2). Entidades: `activities_task` -> 015 (A-37); `companies_excelcolumnconfig` -> 021 (A-51); `emergencies_multiimage` -> 032 (A-64); `notifications2_notification` e `notifications2_notificationlog` -> 038 (A-76). Notifications v1 (tabelas + leitura) fica em 022/023 (A-52).
- Decisão: D-03, D-09, D-11, D-12

### A-10 — Rótulos crus em inglês e nomes técnicos no lugar dos verbose_name do legado
- Change: 001 e 002 a 033 · Tipo: tela · Impacto: médio
- Evidência: verbose_name em main/models.py, maps/models.py, files/models.py, activities/models.py, companies/models.py, users/models.py, zones/models.py, emergencies/models.py; admin.py fieldsets; emergencies/forms.py layouts.
- Pacote: rótulos "Name", "Dane Code", "Owner Id", "Zone Id", "Company Id", "User Created Id", "Activity List Id", "Wiki Url", "Model Id", "Width", "Description", "Case Number", "Emergency Type Id"; títulos "MainStates", "MapsZonemaps", "MainConfigurations", "EmergenciesEmergencies".
- Legado: rótulos em espanhol e lookups pelo nome do registro.
- Correção: trocar a coluna Etiqueta de cada design.md e os títulos de tela pelos verbose_name do legado; lookups mostram o nome (`__str__`), nunca o id. Listas por change:
  - 002: "Configuración"/"Configuraciones"; "Clave", "Valor".
  - 003: "Tipo de Emergencia"/"Tipos de Emergencia"; "Nombre", "Icono", "Marcador", "Color del marcador", "Area de Incidencia 1", "Area de Incidencia 2", "Area de Incidencia 3".
  - 004: "País"/"Paises"; "Nombre de País".
  - 005: "Departamento"/"Departamentos"; "Nombre del Departamento", "Código DANE", "Código GeoNames".
  - 006: "Municipios"; "Nombre del Municipio"; campo de departamento com rótulo "Departamento" (o legado usa "Municipios" por erro). Lookup de cidade = "Nome, Departamento".
  - 007-010: "Mostrar en el mapa", "Color del Borde", "Color de Fondo", "Es un Bloque", "Color de la línea", "Object ID"; owner = "Empresa"; "Corredor Vial"/"Corredores Viales". Lookup de ZoneMap = "nome, empresa"; de Company = name.
  - 011: "Tamaño", "Tipo de archivo", "Subido por".
  - 012-021: verbose_name dos modelos (ex.: "Nombre del Cliente", "Compañía", "Fecha de Inicio", "Prioridad", "Nombre Corto", "Página Web", "Tipo Incidente"); lookups mostram `name`/`title`; Category mostra "<tipo>: <nombre>" (`Category.__str__`).
  - 028: "Correo Electrónico", "Fecha de creación", "Fecha de la última modificación", "Imagen", "Compañías", "Enviar notificaciones"; "Usuario"/"Usuarios".
  - 032: "Nombre", "Imagen", "Thumbnail", "Por defecto", "Fecha de Registro", "Subido por".
  - 033: "Descripción", "Número Expediente", "Tipo de Emergencia", "Nivel de Emergencia", "Estado", "Categoría", "Punto de control más cercano", "Subido por", "Fuente de Reporte", "Nombre y Apellidos", "Teléfono de contacto", "Zona del Incidente" (no form da empresa: "Bloque"), "Corredor Vial", "Vereda", "Fecha de Inicio". Rótulos dinâmicos por empresa viram requisito: `company_event_name` em "Tipo de {event}", "Fecha y hora del {event}", "Descripción del {event}"; `category_label` para Especie; item de menu "{event_name}s".
  - Os rótulos de 017, 020, 022, 023, 024, 029, 031 estão nos achados próprios (A-43, A-50, A-53, A-54, A-55, A-61, A-63).
- Decisão: nenhuma

### A-11 — Geometria tratada como texto digitado; legado é PostGIS
- Change: 001-project-foundation, 007-maps-zonemaps, 008-maps-pointmaps, 009-maps-linemaps, 010-maps-roads, 033 · Tipo: modelo · Impacto: alto
- Evidência: maps/models.py:31 `mpoly` MultiPolygonField, :103 `point` PointField, :117 `line` MultiLineStringField; settings common.py `django.contrib.gis`, `rest_framework_gis`; production.py engine `postgis`; docker-compose `postgis/postgis:11-3.2`; maps/serializers.py GeoFeatureModelSerializer; maps/api.py `contains`/`distance_lte`; serializers.py RK-4849c09b7399 `zone.mpoly.contains(Point(lon, lat))`; context_processors `zone_centroid`.
- Pacote: stack sqlite; `mpoly`/`point`/`line` `String` obrigatório, componente `input`, digitado pelo operador.
- Legado: geometria SRID 4326 que nunca é digitada; entra por importação SHP/KMZ e sai como GeoJSON para o Leaflet. Consultas: ponto dentro de zona, distância de linha (PROXIMITY_DISTANCE, default 50 m), busca por raio em km, centróide.
- Correção: manter sqlite; guardar geometria como GeoJSON em texto (SRID 4326); ponto-em-polígono, distância, raio e centróide calculados na aplicação com @turf/turf; registrar que não há índice espacial. No formulário, campo de geometria somente leitura (mostrar no mapa), alimentado pela importação 039 (A-77).
- Decisão: D-07

### A-12 — Locale e fuso horário
- Change: 001-project-foundation · Tipo: modelo · Impacto: médio
- Evidência: settings/common.py `LANGUAGE_CODE = 'es-co'`, `TIME_ZONE = 'America/Bogota'`, `USE_TZ = True`; dados colombianos (DANE, MAGNA-SIRGAS, SNGRD).
- Pacote: locale es-MX, moeda "COL"; sem fuso definido.
- Legado: es-CO, fuso America/Bogota; nenhum campo monetário verificado ("COL" não é código ISO; o peso colombiano é COP).
- Correção: manter es-MX e "COL" (diretiva do autor no config.yaml) e registrar a divergência; fixar o fuso de exibição de datas em America/Bogota no design da 001.
- Decisão: D-08

### A-13 — API do app móvel ausente: o legado é o backend do app Flutter
- Change: 002, 003, 007, 008, 009, 012-015, 017, 023, 024, 025, 027, 029, 031, 035, 038, 044, 045 · Tipo: lacuna · Impacto: alto
- Evidência: rotas em asi-backend/urls.py e includes (tabela de rotas do g4); `click_action: FLUTTER_NOTIFICATION_ACTION` nas notificações; activities/api.py, companies/api.py, maps/api.py, pecs/api.py, users/api.py, zones/api.py, notifications/urls.py, notifications2/api.py, main/api.py, emergencies/api.py.
- Pacote: CRUD genérico com nome de tabela (`/api/activities_clients`, `/api/companies_companies`); nenhum endpoint do app.
- Legado: endpoints REST por app, autenticados por JWT (exceto os AllowAny citados), com filtros por empresa do usuário.
- Correção: reproduzir os endpoints do legado nos caminhos do legado (`/api/...`), autenticados por JWT, cada um na change da entidade dona: 002 `GET /api/main/configurations/` (público); 003 `GET /api/main/emergencies/` (público); 007/008/009 `/api/maps/...` (A-27); 012-015 `/api/company/...` clients, projects, activities (com add-task, update-task, delete-task), activity-list, activity-image (A-34, A-37, A-38); 017 `/api/companies/` + `/hash` (A-46); 023 `/api/notifications/items/` (A-52); 024 `/api/pec/page/{id}/`; 025 `/api/pec/menu/{company_id}/`; 027 `/api/notifications2/device/` e `/unlink-device/`; 029 `/api/user/notes/`; 031 `/api/zones/contacts/`; 035 login/refresh/logout JWT; 038 `/api/notifications2/items/`; 044 conta do usuário (A-82); 045 emergências e upload de imagens (A-83). Fora de escopo: A-84.
- Decisão: D-10

### A-14 — Deploy com serviços errados e sem volume de uploads
- Change: 034-deployment · Tipo: modelo · Impacto: médio
- Evidência: 034 proposal ("frontend (`web`), backend (`api`), base de datos (`db`, sqlite)", portas 3000 e 5000); stack: front e back ambos nextjs; legado: docker-compose com Django (8000), celery worker, rabbitmq, postgis, redis; Procfile `gunicorn` + `celery --beat` (app "pqrs"); celery.py só tem `debug_task`; `MEDIA_ROOT` com imagens de emergência, miniaturas, avatares, `magnetic_plans/`, `maps/<id>_map.png`.
- Pacote: três serviços (web, api, db sqlite); só volume do banco; 034 sem design.md.
- Legado: sem tarefa celery real verificada; arquivos enviados em disco.
- Correção: um serviço `app` Next.js (front + API no mesmo processo); volume nomeado para o arquivo sqlite; volume de uploads (`media`: imagens, miniaturas, avatares, planos magnéticos, mapas estáticos) com a variável do caminho em `.env.example`; sem serviço `db`, sem celery/redis/rabbitmq. Criar o design.md da 034 na Preparar.
- Decisão: D-23

### A-15 — Token do Mapbox fixo no template do legado
- Change: 033-emergencies-emergencies, 043-geo-viewer, 034-deployment · Tipo: regra · Impacto: médio
- Evidência: emergencies/templates/emergencies/detail.html contém token `pk.` do Mapbox literal no JS; settings usa `MAPBOX_TOKEN` por segredo.
- Pacote: nada.
- Legado: token em texto no template.
- Correção: token do Mapbox só por variável de ambiente (`MAPBOX_TOKEN`, `MAPBOX_API_URL`) em `.env.example` da 034; nunca copiar o token do legado.
- Decisão: nenhuma

## Por change

### A-16 — Configuration é lida publicamente pela API e alimenta regras de emergência
- Change: 002-main-configurations · Tipo: tela · Impacto: médio
- Evidência: main/api.py ConfigurationView ReadOnlyModelViewSet AllowAny em `/api/main/configurations/`; maps/models.py:63-80 lê ONLY_EMERGENCIES_WITHIN_ZONE e PROXIMITY_DISTANCE (default 50); maps/models.py:66 `config.values`.
- Pacote: CRUD genérico; nada sobre API pública nem sobre as chaves.
- Legado: admin com list_display key, value; API de leitura sem login usada pelo app; leitura com `values` (bug) gera erro quando a chave existe.
- Correção: incluir na 002 o GET público de leitura (lista e detalhe) em `/api/main/configurations/`; documentar as chaves ONLY_EMERGENCIES_WITHIN_ZONE (ON/OFF) e PROXIMITY_DISTANCE (metros, default 50); lista com "Clave", "Valor"; a leitura usa a chave `value`; com ONLY_EMERGENCIES_WITHIN_ZONE=OFF aceita qualquer ponto; `// TODO(review)` sobre o comportamento ON/OFF.
- Decisão: D-17

### A-17 — Tipo de emergência: icon e market são imagens; áreas com default 0; cor do marcador
- Change: 003-main-emergencytypes · Tipo: modelo · Impacto: médio
- Evidência: main/models.py:39-56 icon/market FileField (upload `emergencies/<id>/<arquivo>`), marker_color CharField(6) choices blue/green/orange/purple/red/sky/yellow default 'red', area_1..3 IntegerField default 0; admin list_display id, name, area_1..3, icon_tag, market_tag (miniatura 48px); market_tag cai em `/static/images/markers/<cor>.png` sem arquivo; comentário `# Todo fix market name`.
- Pacote: icon e market `input` obrigatórios; area1..3 obrigatórios sem default; markerColor select sem valores nem default.
- Legado: arquivos obrigatórios, áreas default 0, 7 cores com default red.
- Correção: icon e market como upload de imagem obrigatório, com miniatura de 48px na lista; area1, area2, area3 numéricos com default 0; markerColor select com blue, green, orange, purple, red, sky, yellow, default red; rótulos "Nombre", "Icono", "Marcador", "Color del marcador", "Area de Incidencia 1/2/3"; manter o nome de coluna `market` com rótulo "Marcador"; lista: id, Nombre, áreas 1-3, Icono, Marcador.
- Decisão: nenhuma

### A-18 — Tipos de emergência têm API pública de leitura com URL do marcador
- Change: 003-main-emergencytypes · Tipo: tela · Impacto: baixo
- Evidência: main/api.py EmergencyTypesView ReadOnlyModelViewSet AllowAny (`/api/main/emergencies/`); main/models.py `marker_url` e `default_marker_url` (domínio do site + `/static/images/markers/<cor>.png`).
- Pacote: CRUD genérico autenticado.
- Legado: leitura pública (formulário público e app) com marker_url/default_marker_url.
- Correção: GET público de leitura em `/api/main/emergencies/` devolvendo `marker_url` e `default_marker_url`; imagens padrão de marcador por cor (7 cores) como asset estático.
- Decisão: D-10

### A-19 — slug de país, departamento e município é gerado, não digitado
- Change: 004-main-countries, 005-main-states, 006-main-cities · Tipo: modelo · Impacto: médio
- Evidência: main/models.py:103,121,144 `slug = AutoSlugField(populate_from='name')`.
- Pacote: slug `input` obrigatório nas três.
- Legado: slug gerado do nome, único, não editável.
- Correção: slug somente leitura, gerado no servidor a partir do nome (minúsculas, sem acento, hífens; sufixo numérico se repetir), único; fora do formulário.
- Decisão: nenhuma

### A-20 — Departamento: país é opcional; tamanhos
- Change: 005-main-states · Tipo: modelo · Impacto: baixo
- Evidência: main/models.py:110-118 country FK null=True CASCADE; dane_code max 3; geonames_code max 10 null/blank.
- Pacote: countryId obrigatório (design 005 e spec "Campos obligatorios").
- Legado: país pode ficar vazio.
- Correção: countryId opcional; name maxLength 255; daneCode maxLength 3; geonamesCode maxLength 10 opcional; ao excluir país, a tela avisa que exclui seus departamentos (CASCADE).
- Decisão: nenhuma

### A-21 — Município: geo_location nunca é gravado; o formulário não deve digitar ponto
- Change: 006-main-cities · Tipo: regra · Impacto: baixo
- Evidência: main/models.py:160-164 `save(): if self.coords_lat: self.location = Point(...)` (atribui a `location`, o campo é `geo_location`); admin CityAdmin list_display name, state, dane_code, slug, coords_lat, coords_long; list_filter state; search name.
- Pacote: geoLocation `input` texto e coluna de lista.
- Legado: geo_location sempre vazio; coordenadas vêm de coords_lat/coords_long.
- Correção: geoLocation fora do formulário e da lista; derivar do par lat/long no servidor fica como sugestão, não requisito. Lista: Nombre, Departamento, Código DANE, Slug, Latitud, Longitud; filtro por departamento; busca por nome; `__str__` "Nome, Departamento".
- Decisão: nenhuma

### A-22 — Campo created_at ausente em todas as geometrias
- Change: 007-maps-zonemaps, 008-maps-pointmaps, 009-maps-linemaps · Tipo: modelo · Impacto: médio
- Evidência: maps/models.py:10 `created_at = DateTimeField(auto_now_add=True, null=True)` no abstrato ElementMap; maps/load.py usa `created_at__gte=import_start_time`.
- Pacote: maps_zonemap/pointmap/linemap sem created_at.
- Legado: created_at preenchido no insert, nulo permitido.
- Correção: acrescentar `createdAt DateTime? @default(now())` nas três tabelas; somente leitura, fora do formulário.
- Decisão: nenhuma

### A-23 — Tipos e tamanhos herdados de ElementMap errados
- Change: 007-maps-zonemaps, 008-maps-pointmaps, 009-maps-linemaps · Tipo: modelo · Impacto: médio
- Evidência: maps/models.py:9-25.
- Pacote: timestamp/begin/end como DateTime; name sem limite; displayInMap sem default.
- Legado: timestamp, begin, end DateField (só data); name max_length 50; altitudeMode 50; icon, snippet, tag, filename 255; description TextField; display_in_map default False, rótulo "Mostrar en el mapa".
- Correção: timestamp/begin/end tipo data sem hora, exibidos DD/MM/YYYY; maxLength name 50, altitudeMode 50, icon/snippet/tag/filename 255; description textarea; displayInMap default false com rótulo "Mostrar en el mapa".
- Decisão: nenhuma

### A-24 — backgroundColor marcado como "origem desconhecida"
- Change: 007-maps-zonemaps · Tipo: modelo · Impacto: baixo
- Evidência: maps/models.py:46-50 `background_color` CharField(7) default '#FFFFFF' "Color de Fondo"; maps/admin.py ZoneMapAdmin list_display/list_editable com background_color; RK-834514cda0c0, RK-4cf67e927d9b.
- Pacote: coluna obrigatória fora do formulário, Open Question de origem.
- Legado: campo editável com default #FFFFFF, igual a border_color (default #000000).
- Correção: remover a Open Question; backgroundColor no formulário (seletor de cor, default #FFFFFF); borderColor default #000000; opacity default 0.0 com ajuda "Establece la opacidad entre 0 (transparente) y 1 (opaco)." e mensagens "El valor mínimo es 0." / "El valor máximo es 1." (RK-834514cda0c0, RK-4cf67e927d9b).
- Decisão: nenhuma

### A-25 — Listas, filtros, ação em lote e import/export do admin de mapas
- Change: 007-maps-zonemaps, 008-maps-pointmaps, 009-maps-linemaps, 010-maps-roads · Tipo: tela · Impacto: baixo
- Evidência: maps/admin.py.
- Pacote: colunas genéricas (altitudeMode, icon, snippet), sem filtros, sem ação em lote, sem import/export.
- Legado: ZoneMap: list_display id, filename, name, is_block, description, tag, owner, display_in_map, border_color, background_color, opacity; list_editable quase todos; filtros tag, owner; busca name, description. PointMap: id, filename, name, description, tag, owner, display_in_map; filtros tag, owner; busca name. LineMap: id, filename, name, description, tag, display_in_map, color; filtros tag, owner; busca name, filename; 10 por página; ação em lote "Borrar nombres de líneas seleccionadas" (name=''). Road: id, name, owner, line_map, zone; filtros owner, zone; busca name; import/export CSV/XLSX (django-import-export, FKs por nome).
- Correção: ajustar colunas, filtros e busca de cada change como acima; 009 ganha a ação em lote "Borrar nombres de líneas seleccionadas" e paginação de 10; 010 ganha importar/exportar CSV/XLSX com colunas id, name, line_map (por nome), owner (por nome), zone (por nome).
- Decisão: nenhuma

### A-26 — Exclusão protegida (PROTECT) não modelada nos mapas
- Change: 007-maps-zonemaps, 008-maps-pointmaps, 009-maps-linemaps, 010-maps-roads · Tipo: exclusão · Impacto: médio
- Evidência: maps/models.py owner/zone/line_map `on_delete=models.PROTECT` em todas as FKs.
- Pacote: eliminar sempre com confirmação.
- Legado: o banco recusa excluir empresa, zona ou linha referenciada.
- Correção: `onDelete: Restrict` nessas FKs; excluir registro referenciado responde 409 e a tela explica o motivo; teste de exclusão bloqueada.
- Decisão: nenhuma

### A-27 — API GeoJSON de mapas para o app
- Change: 007-maps-zonemaps, 008-maps-pointmaps, 009-maps-linemaps · Tipo: lacuna · Impacto: médio
- Evidência: maps/api.py + maps/urls.py; bug LineSearchView filtra `mpoly` em LineMap.
- Pacote: nada.
- Legado: GET `/api/maps/zones|points|lines` (GeoJSON; com company_id devolve só display_in_map=True da empresa; sem ele, só das empresas do usuário); GET `/api/maps/inside/<id>/?latitude&longitude` (ponto dentro da zona); GET `/api/maps/search/zones|lines|points?company_id&latitude&longitude&radius` (km, default 1) `&tag`. A busca de linhas quebra (filtra `mpoly` inexistente em LineMap).
- Correção: cada change expõe sua API GeoJSON: 007 `/api/maps/zones`, `/api/maps/inside/<id>/`, `/api/maps/search/zones`; 008 `/api/maps/points`, `/api/maps/search/points`; 009 `/api/maps/lines`, `/api/maps/search/lines` implementada sobre `line`, com `// TODO(review)` do bug do legado. Cálculos espaciais conforme A-11. Depende de 017 e 028.
- Decisão: D-10

### A-28 — Filtros dos selects de Corredor Vial
- Change: 010-maps-roads · Tipo: regra · Impacto: médio
- Evidência: maps/admin.py RoadForm (line_map filtrado por owner da road) e formfield_for_foreignkey (zone só ZoneMap is_block=True); maps/views.py load_roads (GET `/maps/ajax/load-categories/?zone_id=` devolve [{id,name}] ordenado por nome); Road.line_map OneToOne.
- Pacote: lookups sem filtro; lineMapId como FK simples.
- Legado: como acima.
- Correção: lineMapId único (uma linha pertence a um só corredor); select de zona só com isBlock=true; select de linha filtrado pela empresa do corredor; endpoint de corredores por zona `GET /maps/ajax/load-categories/?zone_id=` devolvendo [{id, name}] por nome (usado por 033 e 041); rótulos "Corredor Vial"/"Corredores Viales".
- Decisão: nenhuma

### A-29 — Vídeos: userCreatedId "origem desconhecida"; created/updated com origem errada
- Change: 011-files-videos · Tipo: modelo · Impacto: médio
- Evidência: files/admin.py `save_model: obj.user_created = request.user`; files/models.py:22-30 created auto_now_add, updated auto_now, user_created FK users.User CASCADE verbose "Subido por".
- Pacote: userCreatedId origem desconhecida (Open Question); created/updated "usuario autenticado".
- Legado: user_created = usuário logado a cada gravação; created = data/hora do insert; updated = data/hora de cada gravação.
- Correção: userCreatedId preenchido pelo servidor com o usuário da sessão a cada gravação (somente leitura, "Subido por"); created/updated preenchidos pelo servidor; remover a Open Question; dependência de 028.
- Decisão: nenhuma

### A-30 — Vídeos: tamanho e tipo nunca calculados; thumbnails é arquivo
- Change: 011-files-videos · Tipo: modelo · Impacto: baixo
- Evidência: files/models.py:18-21 thumbnails FileField(max_length=300) null; size BigInteger default 0 "Tamaño"; file_type "Tipo de archivo"; admin readonly_fields size, file_type; RK-d8888fc0481c.
- Pacote: thumbnails `input`; size e fileType somente leitura.
- Legado: thumbnails upload opcional; size fica 0 e file_type vazio.
- Correção: thumbnails como componente de arquivo opcional; size (default 0) e fileType somente leitura; preencher size/fileType no upload só como sugestão; upload em `Videos/<companyId>/<arquivo>`; apagar o arquivo físico depois de excluir o registro (RK-d8888fc0481c).
- Decisão: nenhuma

### A-31 — Vídeos: lista e filtros do admin
- Change: 011-files-videos · Tipo: tela · Impacto: baixo
- Evidência: files/admin.py: list_display (id, title, file_type, link), list_filter (user_created, file_type, company), date_hierarchy created, ordering -created, search_fields (title, username do autor), fieldsets [company, title, file, thumbnails, tags] + "Metadata" [size, file_type]; tags help "Una Lista separada por comas".
- Pacote: colunas title, companyId, file, thumbnails, tags; busca genérica.
- Legado: como acima.
- Correção: colunas Título, Tipo de archivo, Link; filtros por quem subiu, tipo e empresa; busca por título e usuário; ordem -created; formulário em dois grupos (company, title, file, thumbnails, tags / "Metadata": size, file_type); ajuda de tags "Una Lista separada por comas".
- Decisão: nenhuma

### A-32 — Grupo activities/companies: tamanhos, choices, defaults e on_delete perdidos
- Change: 012 a 021 · Tipo: modelo · Impacto: alto
- Evidência: activities/models.py e companies/models.py; fundação design.md 229-420.
- Pacote: só `String`/`Int`, sem tamanho, default nem regra de exclusão.
- Legado:
  - max_length 255: Client.name, Project.name, ActivityList.name, Activity.name, ChangeLog.field_name, Company.project_name, Company.alias, Company.tag, Incident.link. 60: Company.name, CategoryType.name, Category.name. 100: Company.full_name, Incident.title, ExcelConfig.report_name, ExcelColumnConfig.header_title/column_name/processing_method. 50: Company.website, wiki_title, public_title_form, event_name, category_label. 40: Company.city. 20: Company.nit. 15: Company.phone. 7: Company.text_color. 10: Activity.priority, ChangeLog.model_type. 32: company_registration. 16: form_type. 64: hash.
  - Formato: Activity.wiki_url, Company.website e Incident.link são URL; Company.email é e-mail; Company.slug é slug único.
  - Defaults: Activity.progress 0; Activity.priority MEDIUM; Task.is_completed false; Task.task_order 0; Company.active true; form_type SMALL_FORM; company_registration EMERGENCIES; display_public_detail, required_emergency_control_point, allow_create_emergencies_by_web false; ExcelColumnConfig.position 1.
  - on_delete: Client.company PROTECT; Project.client CASCADE, Project.company PROTECT; ActivityList.company PROTECT, .project CASCADE, .client CASCADE, .user_created CASCADE; Activity.activity_list CASCADE, .user_created CASCADE; Task.activity CASCADE, .user_created CASCADE; ChangeLog.user CASCADE; Company.zone SET_NULL; Category.type CASCADE, .company CASCADE; Incident.company CASCADE, .main_emergency CASCADE; ExcelConfig.company CASCADE; ExcelColumnConfig.excel_config CASCADE.
- Correção: o design.md de cada change ganha coluna Tamanho/Default com os valores acima e uma seção "Exclusão" com o on_delete; tasks 1.x pedem `onDelete: Restrict` (PROTECT), `Cascade` ou `SetNull` no Prisma e teste de exclusão bloqueada para PROTECT (ex.: excluir Company com Client => 409 com mensagem).
- Decisão: nenhuma

### A-33 — Datas automáticas e "Creado por" vindo da sessão em clientes, projetos, listas e atividades
- Change: 012-activities-clients, 013-activities-projects, 014-activities-activitylists, 015-activities-activities · Tipo: modelo · Impacto: médio
- Evidência: activities/models.py `register_date auto_now_add`, `date_modified auto_now`; serializers `user_created = HiddenField(CurrentUserDefault())` em Activity, ActivityList e Task.
- Pacote: Open Questions "Columna obligatoria sin origen" para registerDate/dateModified em 015; `userCreatedId` lookup obrigatório no formulário de 014 e 015 (e coluna de lista em 015); Client, Project e ActivityList sem created_at/updated_at.
- Legado: datas preenchidas pelo servidor na criação e em cada gravação; "Creado por" é o usuário logado, nunca escolhido.
- Correção: fechar as Open Questions com essa origem; tirar `userCreatedId` do formulário de 014 e 015 (preenchido pela sessão, mostrado só leitura como "Creado por"); acrescentar `createdAt` (auto no insert) e `updatedAt` (auto a cada gravação) em Client, Project e ActivityList.
- Decisão: nenhuma

### A-34 — Listas e APIs de atividades não filtram por empresa
- Change: 012-activities-clients, 013-activities-projects, 014-activities-activitylists, 015-activities-activities · Tipo: tela · Impacto: médio
- Evidência: activities/api.py `ClientFilter` (company obrigatório), `ProjectFilter` (company obrigatório = projeto da empresa OU de cliente da empresa; client opcional), `ActivityListViewSet.get_queryset` (sem `company_id` retorna vazio; `client_id` filtra por `project__client`), `ActivityViewSet.get_queryset` (sem company_id = empresas do usuário); admin ActivityList list_display `name`, list_filter `company`.
- Pacote: listas globais com busca textual em todos os campos.
- Legado: tudo escopado pela empresa; o usuário só vê atividades das suas empresas.
- Correção: telas de 012-015 filtram pela empresa ativa (A-08); APIs com os filtros acima (clientes: company obrigatório; projetos: company obrigatório, inclui projetos de clientes da empresa, client opcional; listas: sem company_id retorna vazio, client_id filtra por project.client; atividades: sem company_id usa as empresas do usuário); ActivityList mostra `project_name` e `client_name`; filtro por empresa na lista de ActivityList.
- Decisão: nenhuma

### A-35 — Histórico de alterações (ChangeLog) mal descrito
- Change: 012-activities-clients, 013-activities-projects, 015-activities-activities, 016-activities-changelogs · Tipo: regra · Impacto: alto
- Evidência: RK-4d70b8cb460c, RK-2b01ba833c67, RK-591b7248704b, RK-6fac5b471ed1 (pre_save) e RK-e14f5aed1ef2, RK-191d17fe1aa3, RK-a5e36e1c2e7a, RK-0fe834dfd0eb (post_save); activities/models.py:310-356; usuário de `crum.get_current_user` (activities/middleware.py define outro thread-local que os signals não leem).
- Pacote: "Store old values"/"Log changes" opacos, NEEDS REVIEW; em 012/013 "por definir".
- Legado: ao ATUALIZAR (não ao criar) Activity, Task, Project ou Client grava um ChangeLog por campo alterado (`field_name`, `old_value`, `new_value` como texto, `object_id`, usuário, timestamp); não grava sem usuário logado; bug: `model_type` 'activity' para Activity e 'task' para todo o resto.
- Correção: 016 cria um serviço único de histórico; 012, 013 e 015 chamam o serviço com o requisito "Ao salvar alteração, registrar campo, valor anterior e novo, objeto, usuário e data; não registrar na criação nem sem usuário"; gravar `model_type` correto (`client`, `project`, `activity`, `task`); o histórico aparece no detalhe (API expõe `change_logs` de Activity e Task, ordem `-timestamp`). Citar as 8 RK acima nas changes respectivas.
- Decisão: D-18

### A-36 — Regra cliente XOR empresa do projeto fora da change
- Change: 013-activities-projects · Tipo: regra · Impacto: alto
- Evidência: RK-039f74535fdb, RK-d559973ea438 (activities/models.py:67-69, `Project.clean`, chamado em `save` via `full_clean`).
- Pacote: as duas regras estão nas pendências da 001; `clientId` e `companyId` opcionais sem vínculo.
- Legado: projeto pertence a um cliente OU a uma empresa, nunca aos dois e nunca a nenhum.
- Correção: 013 ganha os dois requisitos com cenários e as mensagens exatas do legado (RK-039f74535fdb, RK-d559973ea438); tirar das pendências da 001.
- Decisão: nenhuma

### A-37 — activities_task é entidade, não tabela de referência
- Change: 015-activities-activities, 001-project-foundation · Tipo: modelo · Impacto: alto
- Evidência: activities/models.py `class Task` (description TextField, is_completed, created_at, updated_at, task_order, user_created FK CASCADE, ordering `task_order`); admin `TaskInline`; activities/api.py `POST activities/{id}/add-task`, `PUT activities/{id}/update-task/{task_id}` (parcial), `DELETE activities/{id}/delete-task/{task_id}`; RK-2b01ba833c67, RK-191d17fe1aa3.
- Pacote: `activities_task` só leitura na 001 (tasks 3.3), sem created_at/updated_at; RKs nas pendências.
- Legado: tarefas criadas, editadas, reordenadas e excluídas dentro da atividade; `tasks_progress` = concluídas/total*100 (0 sem tarefas).
- Correção: mover `activities_task` para 015 com description (texto), isCompleted (default false), taskOrder (default 0), createdAt, updatedAt, userCreatedId (da sessão, CASCADE), activityId (CASCADE); requisitos: lista de tarefas na atividade ordenada por taskOrder; criar/editar/concluir/excluir tarefa; progresso calculado; RK-2b01ba833c67 e RK-191d17fe1aa3 (log de mudança de tarefa); endpoints add-task, update-task (parcial), delete-task.
- Decisão: nenhuma

### A-38 — Atividade: PK herdada de MultiImage e imagens ausentes
- Change: 015-activities-activities, 032-emergencies-images · Tipo: modelo · Impacto: alto
- Evidência: activities/migrations/0001_initial.py (`multiimage_ptr` OneToOne primary_key -> `emergencies.multiimage`, `bases=('emergencies.multiimage',)`); activities/api.py `ImageViewSet.create_image` (POST multipart `activity-image/{activity_id}`, `serializer.save(model=activity, user_created=request.user)`); `images` em ActivitySerializer.
- Pacote: `id Int (PK, auto)`; nenhuma imagem; `emergencies_multiimage` como referência.
- Legado: a atividade é um MultiImage; imagens apontam para o MultiImage, compartilhado com emergências.
- Correção: manter a tabela pai `emergencies_multiimage` (criada pela 032); Activity tem PK = FK 1:1 para multiimage (criar o multiimage na mesma transação); 015 depende de 032; requisito "Anexar imagem à atividade" (POST multipart `/api/.../activity-image/{activity_id}`, usuário da sessão) e lista de imagens no detalhe.
- Decisão: D-09

### A-39 — Atividade: prioridade, progresso, lista e filtros
- Change: 015-activities-activities · Tipo: modelo · Impacto: médio
- Evidência: activities/models.py PRIORITY_CHOICES; RK-551fdec90f82, RK-cae6bf3fb31f.
- Pacote: `priority` select sem opções; `progress` input obrigatório.
- Legado: LOW "Baja", MEDIUM "Media" (default), HIGH "Alta", URGENT "Urgente", CRITICAL "Crítica"; progress inteiro 0-100 default 0, não obrigatório; admin lista nome, início, fim, progresso, criado por; filtros início, fim, prioridade, lista.
- Correção: design.md com as 5 opções e default MEDIUM; progress 0-100 default 0 (RK-551fdec90f82, RK-cae6bf3fb31f); colunas `name, start_date, end_date, progress, user_created`; filtros `start_date, end_date, priority, activity_list`; Badge com texto para prioridade.
- Decisão: nenhuma

### A-40 — Só o criador (ou administrador) exclui a atividade
- Change: 015-activities-activities · Tipo: regra · Impacto: alto
- Evidência: activities/api.py `ActivityViewSet(... DestroyModelOwnerMixin)`; main/contrib/mixings.py `DestroyModelOwnerMixin.destroy` (só `request.user == instance.user_created`, senão 401).
- Pacote: qualquer operador exclui.
- Legado: na API só quem criou exclui; o admin permite a staff.
- Correção: requisito "Somente o criador (ou administrador is_staff/is_superuser) exclui a atividade" com cenário de recusa (sugerir 403 e registrar a diferença com o 401 do legado); citar `main/contrib/mixings.py DestroyModelOwnerMixin` (regra sem RK).
- Decisão: D-19

### A-41 — Notificação push ao criar e alterar atividade
- Change: 015-activities-activities, 038-notifications2-notifications · Tipo: regra · Impacto: alto
- Evidência: RK-37fe601cb78e (`send_notifications_for_activity`, created -> 'created'); RK-e14f5aed1ef2 (`log_changes` -> `send_notification('updated')` quando houve mudança e há usuário); activities/models.py `Activity.send_notification`.
- Pacote: "Log changes" genérico, sem notificação; Notification2 como referência.
- Legado: cria `notifications2_notification` + destinatários = `assigned_to` com `send_notifications=True`; título "Actividad: <nome>"; corpo = descrição[:200]; data com alertType, alertId, datas `%m/%d/%Y, %H:%M:%S`, progress = tasks_progress, priority, icon `icon_activity`, type, click_action `FLUTTER_NOTIFICATION_ACTION`; com descrição nula a exceção é engolida e não notifica.
- Correção: 015 ganha requisito de notificação (RK-37fe601cb78e, RK-e14f5aed1ef2) com esse payload; depende de 038; descrição nula vira "" e notifica, com `// TODO(review)` registrando a diferença.
- Decisão: D-20

### A-42 — ChangeLog não pode ter criar/editar/excluir
- Change: 016-activities-changelogs · Tipo: exclusão · Impacto: alto
- Evidência: activities/admin.py `@admin.register(ChangeLog) ... pass`; API expõe changelog só aninhado e só leitura (`ChangeLogSerializer` em Activity/Task).
- Pacote: telas Criar, Editar, Eliminar.
- Legado: registros escritos pelo sistema; a tela de negócio só lê.
- Correção: 016 vira lista só leitura (filtros por modelo, objeto, usuário, data) + serviço de gravação (A-35); sem criar/editar/excluir.
- Decisão: D-18

### A-43 — Empresa: campos faltando no formulário e no modelo
- Change: 017-companies-companies · Tipo: modelo · Impacto: alto
- Evidência: companies/models.py `class Company`; companies/admin.py `fieldsets`.
- Pacote: sem `logo`, `background`, `categoryLabel` no formulário; sem `updated_at`; `hash` sem regra; imagens (`logo`, `publicBackground`, `sidebarBackground`, `background`, `wikiIcon`) como "input" texto.
- Legado: imagens são upload (`company_logos/`, `backgrounds/`); `updated_at` auto_now; `hash` não editável.
- Correção: incluir logo, background, categoryLabel, `updatedAt` e `hash` (só leitura); componentes de upload de imagem para logo, background, wiki_icon, public_background, sidebar_background; `textColor` com seletor `#RRGGBB` (7 chars); formulário nos grupos do admin: "Datos de Identificación" (name, slug, project_name, alias, full_name, nit, tag, active, company_registration), "Información de Contacto" (website, email, phone, street, city), "Imágenes y Wiki" (logo, background, wiki_icon, wiki_title, public_background, sidebar_background, text_color), "Opciones de Emergencia" (public_title_form, event_name, category_label, emergencies_allowed, required_emergency_control_point, form_type, allow_create_emergencies_by_web, extra_emergency_categories, display_public_detail, report_sent_text); o grupo "Mapa y Zonas" (zone, extra_zones, extra_points, extra_lines) entra pela 037 (A-05). Choices: form_type FULL_FORM "Formulario Completo", SMALL_FORM "Formulario Reducido" (default); company_registration ACTIVITIES "Registro de Actividades", EMERGENCIES "Registro de Emergencias" (default). Ajuda de `event_name` e `category_label` = help_text do modelo. Tamanhos e defaults em A-32.
- Decisão: nenhuma

### A-44 — Colunas da lista de empresas erradas
- Change: 017-companies-companies · Tipo: tela · Impacto: baixo
- Evidência: companies/admin.py `CompanyAdmin.list_display = ['id','name','project_name','full_name','slug','active']`.
- Pacote: `name, projectName, fullName, wikiTitle, publicTitleForm`.
- Legado: id, nome, nome do projeto, nome completo, slug, estado.
- Correção: colunas `name, projectName, fullName, slug, active` (active como Badge "Activa"/"Inactiva").
- Decisão: nenhuma

### A-45 — Regras de slug e de hash/updated_at da empresa
- Change: 017-companies-companies (e todas as changes dos modelos listados) · Tipo: regra · Impacto: alto
- Evidência: RK-986c9c7f8e97 (slug único), RK-7e6fa25fe9b9 (slug = slugify(name) quando vazio), RK-19f5f47ab7fa (post_save de Category, Incident, Page, Road, LineMap, PointMap, ZoneMap, Video, Menu, MenuItem, User atualiza `updated_at`/hash da empresa dona, via `company` ou `owner`), RK-2dea2db73161 (post_save de EmergencyTypes ou Configuration atualiza todas as empresas); companies/models.py:326-355; `GET companies/{id}/hash`.
- Pacote: as quatro regras nas pendências da 001.
- Legado: hash = sha256 do timestamp de `updated_at`, recalculado em todo save; é a invalidação de cache do app.
- Correção: 017 implementa slug único derivado do nome quando vazio, `hash` (sha256 do timestamp de updatedAt) e um gancho central (extensão do cliente Prisma) com a lista de modelos do legado: Category, Incident, Page, Road, LineMap, PointMap, ZoneMap, Video, Menu, MenuItem (via `company` ou `owner`) tocam a empresa dona; EmergencyTypes e Configuration tocam todas as empresas. Modelos criados depois passam a disparar sem mexer em 017. Registrar que User não acha empresa no legado (trecho comentado com TODO, na prática não dispara) e que MenuItem só dispara se tiver `company`.
- Decisão: D-21

### A-46 — API da empresa para o app: leitura por membro e /hash
- Change: 017-companies-companies · Tipo: tela · Impacto: médio
- Evidência: companies/api.py `CompanyViewSet(ReadOnlyModelViewSet)` filtrado por `users__in=[user]`; serializer com emergencies_allowed, incident_types, organized_categories (`[{group, options}]` por tipo), members, logo_url/background_url/wiki_icon_url absolutos.
- Pacote: CRUD genérico `/api/companies_companies` para qualquer usuário.
- Legado: usuário comum só lê as empresas de que é membro; edição só no admin.
- Correção: `GET /api/companies/` e detalhe escopados por membro, com o payload acima, e `GET /api/companies/{id}/hash`; gestão (CRUD) só administrador (A-07); requisito "usuário só vê empresas de que é membro".
- Decisão: D-10

### A-47 — Dados iniciais de tipos e categorias
- Change: 018-companies-categorytypes, 019-companies-categories · Tipo: modelo · Impacto: baixo
- Evidência: companies/fixtures/categories.json (tipos Mamíferos, Aves, Reptiles, Desconocido, Anfibios; 18 categorias globais `company: null`).
- Pacote: nada.
- Legado: fixture carregada manualmente (`loaddata`).
- Correção: seed opcional de desenvolvimento (`prisma db seed`) com a fixture; não é migração.
- Decisão: D-22

### A-48 — Excluir tipo de categoria apaga suas categorias
- Change: 018-companies-categorytypes · Tipo: tela · Impacto: baixo
- Evidência: admin `CategoryTypeAdmin list_display ['id','name'], list_editable ['name']`; Category.type CASCADE.
- Pacote: CRUD com formulário separado.
- Legado: edição em linha; exclusão apaga as categorias do tipo.
- Correção: manter CRUD; a confirmação de exclusão avisa que apaga as categorias do tipo (CASCADE).
- Decisão: nenhuma

### A-49 — Categoria: ícone, zonas, import/export, ação por zona e endpoint por tipo e zona
- Change: 019-companies-categories · Tipo: tela · Impacto: médio
- Evidência: companies/admin.py `CategoryAdmin(ImportExportModelAdmin)`, `CategoryResource` (id, name, type por nome, company por nome, zones por nomes separados por vírgula), list_display `id,name,type,company,zone_list`, list_editable `name,type,company`, list_filter `company,type`, ações "Agregar a '<zona>'" para cada ZoneMap `is_block=True`; `icon = FileField(upload_to categories/{id}/)`; companies/views.py `load_categories` (GET `ajax/load-categories/?category_type_id&zone_id`).
- Pacote: `zones` e `icon` como texto; sem import/export, ação de zona ou endpoint.
- Legado: como acima; categoria sem empresa é global.
- Correção: upload de ícone; multi-select de zonas; colunas id, name, type, company, zonas; filtros empresa e tipo; importar/exportar CSV/XLSX com colunas id, name, type (nome), company (nome), zones (nomes separados por vírgula); ação em lote "Agregar a '<zona>'" só para zonas isBlock; endpoint `GET ajax/load-categories/?category_type_id&zone_id` (categorias do tipo na zona, por nome), usado por 033 e 041; empresa opcional (categoria global).
- Decisão: nenhuma

### A-50 — Tipos de incidente: campos faltando
- Change: 020-companies-incidents · Tipo: modelo · Impacto: médio
- Evidência: companies/models.py `class Incident` (verbose "Tipo Incidente"/"Tipos de Incidentes"); admin list_display `id,title,company,description,order`, list_filter `company, emergency_types`.
- Pacote: formulário sem `image` e `link`.
- Legado: imagem (upload `topic_images/`), link URL até 255, ordem obrigatória.
- Correção: incluir `image` (upload) e `link` (URL, 255); rótulos "Título", "Imagen", "Descripción", "Orden", "Enlace", "Tipos de Emergencia", "Emergencia Principal", "Empresa"; lista `title, company, description, order`; filtros empresa e tipo de emergência; título da tela "Tipos de Incidentes".
- Decisão: nenhuma

### A-51 — Configuração Excel é 1:1 com a empresa e as colunas são editadas em linha
- Change: 021-companies-excelconfigs · Tipo: modelo · Impacto: médio
- Evidência: companies/models.py `ExcelConfig.company = OneToOneField`, `ExcelColumnConfig` (FK CASCADE, position default 1, header_title, column_name, processing_method); admin `ExcelConfigAdmin(inlines=[ExcelColumnConfigAdmin])`, list_display `report_name, company`.
- Pacote: `companyId` FK comum; colunas como referência na 001 (tasks 3.10).
- Legado: uma configuração por empresa; colunas editadas em linha.
- Correção: `companyId` único; mover `companies_excelcolumnconfig` para 021 com edição em linha (position default 1, header_title 100, column_name 100, processing_method 100); lista `report_name, company`; tirar de 3.10 da 001. O uso na exportação fica na 040 (A-78).
- Decisão: nenhuma

### A-52 — notifications v1 não tem tela no legado
- Change: 022-notifications-notificationlogs, 023-notifications-notifications · Tipo: exclusão · Impacto: alto
- Evidência: notifications/admin.py inteiro comentado (linhas 1-49); notifications/urls.py só registra `items` (NotificationViewSet list/retrieve); envio v1 por GCMDevice/APNSDevice (main/api.py UserDevicesViewSet).
- Pacote: 022 e 023 com CRUD completo.
- Legado: nenhuma tela; só `GET /api/notifications/items/` e `/items/{id}` com as notificações do usuário (recipients=usuário OU send_to_all); log, quando existiu, era só leitura.
- Correção: 022 e 023 viram só tabelas + API de leitura, sem telas e sem POST/PUT/DELETE e sem envio: 023 = tabela notifications_notification + M2M recipients + endpoint list/retrieve filtrado pelo usuário; 022 = tabela de log (gravada pelo sistema).
- Decisão: D-11

### A-53 — Log de notificação v1: tipos e tela errados
- Change: 022-notifications-notificationlogs · Tipo: modelo · Impacto: baixo
- Evidência: notifications/models.py:16-28.
- Pacote: service, parameters, error, success, isTest editáveis; message/notificationId/timestamp só leitura não obrigatórios.
- Legado: timestamp auto_now_add, success default True, is_test default False, service CharField 255, parameters TextField blank, message CharField 255 obrigatório, notification_id IntegerField (sem FK), error TextField blank; ordering -timestamp; verbose "Log de Notificacion".
- Correção: modelo com esses tipos, tamanhos e defaults; notificationId inteiro sem FK; tudo somente leitura, sem tela de criar/editar/excluir (A-52).
- Decisão: D-11

### A-54 — Notificação v1: campos e regras errados
- Change: 023-notifications-notifications, 038-notifications2-notifications · Tipo: modelo · Impacto: médio
- Evidência: notifications/models.py:31-45,97-108; utils.py:7-17; RK-5d093963c272, RK-f18cbc2a94e7, RK-0a18492a61a5 (notifications2/models.py:111).
- Pacote: title, recipients (`input`), sendToAll; sem description, extra, created_at; spec aplica RK-5d093963c272 e RK-0a18492a61a5 juntos; RK-f18cbc2a94e7 fora do build.
- Legado: title CharField 128 "Título"; description TextField "Descripción" obrigatório; extra JSON opcional "Extra data"; created_at auto_now_add "Fecha de creación"; send_to_all "¿Enviar a todos?" default False; recipients M2M User "Usuarios" blank; ordering -created_at.
- Correção: incluir description, extra, createdAt; recipients M2M para User; ordem -created_at; remover RK-0a18492a61a5 da 023 (vai para 038); RK-5d093963c272 e RK-f18cbc2a94e7 registradas como não implementadas (sem envio v1), com motivo.
- Decisão: D-11

### A-55 — Páginas PECS: imagens, tipos, editor rico e página pública
- Change: 024-pecs-pages · Tipo: modelo · Impacto: médio
- Evidência: pecs/models.py:22-61; admin.py:18-35; views.py:7-13; urls.py (`/page/<id>/`); api.py:17-24; serializers.py PageSerializer; templates page/detail.html, detail2.html, detail3.html.
- Pacote: content/moreInformation/links/contacts, video/shakeForms como `input`; faltam image, headerImage, mainImage, footerImage.
- Legado: content, more_information, links, contacts HTMLField (TinyMCE); video FileField; image/header_image/main_image/shake_forms/footer_image ImageField (upload `pages/{id}/`); template com 3 opções ("Default Template" page/detail.html, "Snake Template" page/detail2.html, "Image Template" page/detail3.html), default Default; published default True; title 200, subtitle 255. Admin: (header_image, title, subtitle, main_image, description_name, description, company, published, template) / Contenido / Multimedia (image, video, shake_forms, footer_image) / Palabras Clave; list_display id, title, created, company; list_filter published, company; busca title, content, description, keywords; date_hierarchy created; ordering -id. Página pública `GET /page/<id>/` sem login, 404 se não existe, não filtra published. API `GET /api/pec/page/{id}/` restrita às empresas do usuário.
- Correção: incluir os 4 campos de imagem; content, more_information, links, contacts com editor rico; uploads de vídeo e imagens; select de template com as 3 opções, default "Default Template"; published default true; title 200, subtitle 255; formulário nos 4 grupos do admin; lista, filtros, busca e ordem como acima; página pública `/page/<id>/` com o template escolhido (a Preparar confere os templates pelo MCP); API `/api/pec/page/{id}/` escopada pelas empresas do usuário.
- Decisão: D-10

### A-56 — API móvel do menu PECS
- Change: 025-pecs-menus, 026-pecs-menuitems · Tipo: lacuna · Impacto: baixo
- Evidência: pecs/models.py:64-75; admin.py:7-9; api.py:9-14; serializers.py MenuSerializer/MenuItemSerializer.
- Pacote: nada sobre a API.
- Legado: name max 100, company FK, ordering name; `GET /api/pec/menu/{company_id}/` (autenticado, sem escopo por usuário) devolve o menu com a árvore de itens (id, title, page, description, page_url absoluto de /page/<id>/, video url, menu, parent_id, tree_id, level, children recursivo); com 2 menus na mesma empresa quebra (MultipleObjectsReturned).
- Correção: 025 inclui a API `GET /api/pec/menu/{company_id}/`; 026 define o formato da árvore acima; name maxLength 100; ordem por name; `// TODO(review)` para empresa com mais de um menu.
- Decisão: D-10

### A-57 — Itens de menu: árvore, link e vídeo
- Change: 026-pecs-menuitems · Tipo: modelo · Impacto: médio
- Evidência: pecs/models.py:78-112,116-120; admin.py:12-15 (DraggableMPTTAdmin); RK-00b805cd0929.
- Pacote: title, description, video (`input`), pageId, menuId, parentId (`input` numérico), published; falta `link`.
- Legado: MPTT (lft, rght, tree_id, level) com ordem de inserção por title; link CharField 255 blank; parent = item pai (CASCADE); menu só vale no item raiz (help_text); page SET_NULL; video FileField; admin arrastável. RK-00b805cd0929: ao excluir item, apaga o arquivo de vídeo.
- Correção: incluir link (255, opcional); parentId = lookup do próprio cadastro excluindo o item e seus descendentes; video upload; menu só no item raiz; page SET_NULL; lista em árvore indentada com escolha de pai, sem arrastar; exclusão em cascata dos filhos; RK-00b805cd0929.
- Decisão: D-26

### A-58 — Dispositivos: endpoints móveis e tipos
- Change: 027-notifications2-devices · Tipo: regra · Impacto: médio
- Evidência: notifications2/models.py:24-30, 66-70; admin.py:6; api.py:17-63; serializer.py:5-13; RK-303a992b05a7.
- Pacote: CRUD com userCreatedId lookup, deviceToken, deviceType input livre.
- Legado: device_token CharField 200 unique (RK-303a992b05a7); device_type CharField 20 ('android' vai pelo grupo android, qualquer outro é iOS); `POST /api/notifications2/device/` registra com user_created = usuário atual; `POST /api/notifications2/unlink-device/` apaga por device_token (404 "El dispositivo no existe"); ambos AllowAny, mas o registro quebra sem usuário.
- Correção: deviceToken maxLength 200 único (RK-303a992b05a7); deviceType select android/ios (20); userCreatedId da sessão; `POST /api/notifications2/device/` exige JWT; `POST /api/notifications2/unlink-device/` aceita só o token do dispositivo, sem login, 404 "El dispositivo no existe"; tela de dispositivos no grupo Administración.
- Decisão: D-24

### A-59 — Modelo de usuário incompleto e campos tratados errado
- Change: 035-auth-and-access, 028-users-users · Tipo: modelo · Impacto: alto
- Evidência: users/models.py:9-31,52-56; users/admin.py:7-32; RK-41e4971eabe4, RK-d7e39dcc3424.
- Pacote: username obrigatório, firstName, lastName, email, companies `input` obrigatório, lastLogin, dateJoined obrigatório, sendNotifications, isActive, isStaff, isSuperuser, created, modified; sem avatar, password, groups, user_permissions; RK-41e4971eabe4 "fuera del build"; RK-d7e39dcc3424 "efecto a confirmar".
- Legado: AbstractUser + email unique (msg "A user with that email already exists.") e login por email; REQUIRED_FIELDS username, first_name; created auto_now_add, modified auto_now; avatar ImageField `users/` opcional; companies M2M obrigatório no form; send_notifications default True; ordering ['-created','-modified']; admin list_display email, username, first_name, last_name, is_staff; list_filter is_staff, created, modified; fieldsets (username, password) / Personal info (first_name, last_name, email) / Compañias (companies, send_notifications) / Permissions (is_active, is_staff, is_superuser, groups, user_permissions) / Important dates (created, modified, last_login, date_joined). RK-d7e39dcc3424: só na criação, username = parte local do email; enquanto existir, acrescenta um dígito aleatório 0-9 (`ana@x.co` -> `ana`, depois `ana7`, depois `ana73`).
- Correção: 035 cria a tabela com email obrigatório e único (RK-41e4971eabe4), username derivado na criação (RK-d7e39dcc3424 com o algoritmo acima, sem "a confirmar"), avatar opcional, sendNotifications default true, created/modified automáticos, password com hash, groups. 028 (tela de administração, depois de 017): companies multi-select obrigatório (M2M `users_user_companies`); groups multi-select; senha definida na criação e trocada em ação separada, nunca exibida; dateJoined e lastLogin somente leitura (default agora); created/modified somente leitura; lista email, username, first_name, last_name, is_staff; filtros is_staff, created, modified; ordem -created, -modified; formulário nos grupos do admin (sem user_permissions); rótulos "Correo Electrónico", "Fecha de creación", "Fecha de la última modificación", "Imagen", "Compañías", "Enviar notificaciones", "Usuario/Usuarios". `user_permissions` fora de escopo.
- Decisão: D-04, D-27

### A-60 — Sinal de notificação ao associar usuário a empresa sem change
- Change: 028-users-users, 038-notifications2-notifications · Tipo: regra · Impacto: médio
- Evidência: users/signals.py:9-36 (registrado em users/apps.py ready); RK-523ee63a032a; RK-0d3dbce2d83f.
- Pacote: 001 proposal.md:56 "el modelo `signals` no está en este build".
- Legado: ao adicionar empresas a um usuário (lado User, `post_add`), para cada empresa cria uma Notification v2 com title "Nuevo usuario asignado a {empresa}", body "El usuario {email} ha sido asignado a la compañía {empresa}.", data {alertType:'Company Assignment', alertId, user_email, company_name, icon:'icon_user', status:'added', type:'assigned_company', click_action:'FLUTTER_NOTIFICATION_ACTION'} e adiciona o próprio usuário como destinatário (dispara o push, RK-0d3dbce2d83f); erro só vai para log.
- Correção: requisito com RK-523ee63a032a na 038 (que vem depois de 028), disparado quando empresas são associadas ao usuário pela 028, com o payload acima; erro só registrado em log.
- Decisão: D-12

### A-61 — Notas: API e tela divergentes
- Change: 029-users-notes · Tipo: tela · Impacto: médio
- Evidência: users/models.py:73-84; users/admin.py:35-40; users/api.py:7-14; users/serializers.py.
- Pacote: CRUD com title, body (`input`), userCreatedId lookup obrigatório.
- Legado: title CharField 200 "Título", body TextField "Contenido", register_date auto_now_add "Fecha de Registro", user_created = usuário atual; admin list_display title, body, register_date, user_created; busca title, body, user_created__email; filtros register_date, user_created; date_hierarchy register_date; API `/api/user/notes/`: listar só as do próprio usuário (ordem -id), criar, excluir; sem editar.
- Correção: userCreatedId fora do formulário, da sessão; title 200; body textarea "Contenido"; registerDate somente leitura na lista; colunas, busca e filtros como o admin; API `/api/user/notes/` (list/create/delete escopados ao usuário, ordem -id, sem editar).
- Decisão: D-10

### A-62 — Zonas (zones_zone): nome único e tamanho
- Change: 030-zones-zones · Tipo: modelo · Impacto: baixo
- Evidência: zones/models.py:7-14; RK-7027b13485ca; getErModel (nenhuma FK para zones_zone).
- Pacote: name opcional; RK-7027b13485ca fora do build (001 proposal.md:59).
- Legado: name CharField 50 null/blank, unique_together ["name"]; admin padrão; tabela isolada.
- Correção: name maxLength 50, opcional e único (RK-7027b13485ca); sem dependências, pode ir a qualquer ponto do Loop.
- Decisão: nenhuma

### A-63 — Contatos: "Subido por" da sessão, API sem escopo e inline na empresa
- Change: 031-zones-contacts · Tipo: regra · Impacto: médio
- Evidência: zones/models.py:17-35; zones/admin.py:9-16; zones/api.py:9-17 (`TODO: Filter by company`); zones/serializers.py; companies/admin.py `ContactInline`.
- Pacote: userCreatedId lookup obrigatório; companyId lookup.
- Legado: `save_model` grava `user_created = request.user` a cada salvar; list_display id, first_name, last_name, email, phone, is_active com list_editable; is_active default False ("Activo"); rótulos "Nombres", "Apellidos", "Email", "Teléfono" (max 20), "Dirección", "Descripción", "Subido por"; `GET /api/zones/contacts/` lista todos, só leitura; contatos aparecem dentro do formulário da empresa.
- Correção: userCreatedId fora do formulário, preenchido pela sessão a cada gravação; rótulos acima; phone 20, nomes 255; isActive default false; lista com id, Nombres, Apellidos, Email, Teléfono, Activo; `GET /api/zones/contacts/` lista todos com `// TODO(review)` do filtro por empresa; mostrar os contatos dentro do formulário da empresa (031 depende de 017 e 028).
- Decisão: D-25

### A-64 — Imagens são anexos da emergência/atividade, não um CRUD
- Change: 032-emergencies-images · Tipo: tela · Impacto: médio
- Evidência: emergencies/admin.py `ImageAdmin` (list_display id, name, image, register_date, thumbnail_preview; readonly image_preview); api.py `ImageViewSet` só `POST /api/emergencies/images/<emergency_id>/` (multipart image + name, user_created = usuário logado) e `DELETE`; views.py `EmergencyPublicCreateView` cria Image por arquivo.
- Pacote: CRUD `/emergencies_images` com width, height, thumbnail, modelId (select de MultiImage), userCreatedId editáveis; Open Questions de origem de `image` e `registerDate`.
- Legado: thumbnail, width, height, register_date, user_created calculados; ao salvar redimensiona se > 2 MB (lado maior 2048, JPEG 90, corrige rotação EXIF) e gera miniatura 300x300 (flags RESIZE_IMAGE_ENABLED / GENERATE_THUMBNAIL_ENABLED); ordem -id.
- Correção: 032 cria `emergencies_multiimage` (tabela pai) + `emergencies_image` (FK para multiimage, CASCADE) + serviço de upload, redimensionamento e miniatura com as regras acima; sem formulário de width/height/thumbnail/userCreated/modelId; upload múltiplo, galeria e exclusão dentro da emergência/atividade; fechar as Open Questions (image = arquivo enviado; registerDate automático); rótulos "Nombre", "Imagen", "Thumbnail", "Por defecto", "Fecha de Registro", "Subido por"; 032 vem antes de 015 e 033.
- Decisão: D-09

### A-65 — RK-339f49ce3eaf: anexar imagem notifica
- Change: 032-emergencies-images · Tipo: regra · Impacto: médio
- Evidência: emergencies/models.py:628 post_save Image: se a imagem é de emergência chama `send_image_update_notification(created)` -> `send_notification(exclude_creator=created, 'updated')`; se é de activity não faz nada.
- Pacote: NEEDS REVIEW sem conteúdo.
- Legado: como acima, com a mesma janela de 5 min da emergência.
- Correção: requisito "anexar imagem a uma emergência notifica os usuários da empresa com tipo updated, excluindo o criador quando é criação e respeitando a janela de 5 min; imagem de atividade não notifica" (RK-339f49ce3eaf). Como depende de 033 e 038, a implementação pode ficar na 033 chamando o gancho da 032.
- Decisão: nenhuma

### A-66 — PK da emergência herdada de MultiImage
- Change: 033-emergencies-emergencies · Tipo: modelo · Impacto: alto
- Evidência: emergencies/models.py `class Emergency(MultiImage)`; `Image.model = FK(MultiImage, CASCADE, related_name='images')`; api.py `create_image` grava `serializer.save(model=emergency)`.
- Pacote: `emergencies_emergency.id Int (PK, auto)`; multiimage como referência na 001; `emergencies_image.modelId` escolhido num select.
- Legado: a emergência é um MultiImage; a PK `multiimage_ptr_id` é FK para `emergencies_multiimage.id`.
- Correção: Emergency.id é PK = FK 1:1 para `emergencies_multiimage.id` (criar o multiimage na mesma transação da emergência); imagens ligadas pela tabela pai (032). Não usar a FK direta `emergencyId` sugerida em g4 (a D-09 manteve a tabela pai).
- Decisão: D-09

### A-67 — extraCategory é texto (256), não FK para Category
- Change: 033-emergencies-emergencies · Tipo: modelo · Impacto: alto
- Evidência: emergencies/models.py `extra_category = CharField('Categoría', max_length=256, blank/null)`; forms.py `EmergencySmallForm` faz `str(instance.extra_category).split(':')`; admin list_filter por texto.
- Pacote: `extraCategory Int?` "pertenece a CompaniesCategory"; task 1.5 FK e 3.7 select mostrando id; campo `categoryType` no design.
- Legado: guarda o texto "<CategoryType.name>: <Category.name>" (ou só o tipo); o formulário tem dois selects auxiliares, `category_type` (não persistido) e `extra_category` filtrado pelo tipo.
- Correção: `extraCategory String?` (256); remover a FK da task 1.5 e o lookup; formulário com dois selects encadeados (Tipo de especie -> Especie, rótulo `company.category_label` quando houver) que gravam o texto composto; remover `categoryType` como coluna. Formato exato do texto composto não verificado: a Preparar confere `emergency_form.html`/JS pelo MCP.
- Decisão: nenhuma

### A-68 — Emergência: campos com tipo trocado, inventados, tamanhos e defaults
- Change: 033-emergencies-emergencies, 001-project-foundation · Tipo: modelo · Impacto: médio
- Evidência: emergencies/models.py.
- Pacote: spilledAmount Decimal; planActivationDate/planActivationTime DateTime? (componente "date" para a hora); coluna `images String?` na 001; `categoryType` como coluna; textos longos como input.
- Legado: spilled_amount FloatField default 0; plan_activation_date DateField; plan_activation_time TimeField; images é relação reversa; categoryType não é coluna; TextField em cause_of_incident, substance_characterization, natural_resources_affected, water_body_affected, main_water_body_affected, groundwater_affected, aquifer_type, flora_affected, fauna_affected, ethnic_communities_affected, actions_taken, external_support_required, supporting_entities_list, limitation_for_contingency_attention, location_details_cache.
- Correção: spilledAmount Float default 0 (não obrigatório); planActivationDate só data; planActivationTime só hora (componente de hora); remover `images` da 001 e `categoryType` do design; os 15 TextField acima como textarea; maxLength latitude/longitude 50, emergency_level 50, status 10, source 20, coordinate_type 50, coordinate_origin 50 (default 'MAGNA-SIRGAS'), demais CharField 255; `avatar_url` URL; `magnetic_plan_attachment` upload em `magnetic_plans/`; defaults description '' (obrigatório no form), emergency_level 'low', status 'ON', contingency_controlled false, has_community_affected false, spilled_amount 0, coordinate_origin 'MAGNA-SIRGAS'.
- Decisão: nenhuma

### A-69 — Choices de status, nível e fonte da emergência ausentes
- Change: 033-emergencies-emergencies · Tipo: modelo · Impacto: médio
- Evidência: emergencies/models.py STATUS_CHOICES, EMERGENCY_LEVEL_CHOICES, SOURCE_CHOICES, LEVELS.
- Pacote: emergencyLevel, status, source como select sem valores.
- Legado: status ON "Activa", OFF "Inactiva", ELIMINATED "Eliminada"; nível low "Bajo", medium "Medio", high "Alto", critical "Critico", catastrophic "Catastrófico" (peso 1..5, bolinhas no detalhe); fonte COMMUNITY "Comunidad", PROJECT_PARTNER "Personal Vinculado al Proyecto", COMPANY_PARTNER "Personal de la Compañía" (+ " <company.alias>" quando houver).
- Correção: listar esses valores, rótulos, pesos e o sufixo do alias no design e no spec da 033.
- Decisão: nenhuma

### A-70 — Emergência não é CRUD: reproduzir as telas do legado
- Change: 033-emergencies-emergencies · Tipo: tela · Impacto: alto
- Evidência: emergencies/urls.py; views.py; templates list/detail/edit; getModuleScreens (11 telas).
- Pacote: `/emergencies_emergencies` com colunas fullname, caseNumber, unCode, casNumber, locationName; `/new` e `/[id]/edit` com os 64 campos; excluir com confirmação.
- Legado (web, login obrigatório, sempre filtrado pela empresa ativa): (1) Lista `/emergencies/`: colunas ícone do tipo, Tipo, Fecha (start "D d M Y H:i" [- finish]), Descripción (64 chars), Estado (switch ON/OFF), Acciones (ver, editar, PDF); filtros tipo (só `company.emergencies_allowed`), Bloque (`company.zones`), Fecha de Inicio, Fecha de Fin (sobre `start_time`), usuário; ordem `-start_time`; sem "Nuevo". (3) Detalhe `/emergencies/detail/<id>/`: tipo + nível (badge e bolinhas), datas/horas de detecção e fim, fonte e usuário, Categoría/Especie, Localización (zona, corredor, location_name), lat/long, descrição, mapa com marcador, carrossel de miniaturas. (4) Edição `/emergencies/edit/<id>/` conforme `company.form_type`: SMALL_FORM -> EmergencySmallForm (start_time, lat, long, source, tipo, Bloque, Corredor Vial filtrado pela zona, tipo de especie, especie, descrição, imagens) ou EmergencyForm completo em 8 abas (Información General, Detalles del Incidente, Información de la Contingencia, Plan de Emergencia, Localización, Datos de Afectación, Acciones Tomadas, Limitantes para la Atención) com latitude, longitude, start_time e company desabilitados. Troca de estado pelo switch.
- Correção: reescrever proposal/spec/tasks da 033 para lista com filtros, detalhe, edição por form_type e troca de estado, exatamente como acima; remover "Nuevo" e "Eliminar"; Excel e PDF vão para 040 (A-78); criação pelo formulário público 041 (A-79) e pela API 045 (A-83).
- Decisão: D-14

### A-71 — Exclusão física que o legado não tem na web
- Change: 033-emergencies-emergencies, 045-emergencies-mobile-api · Tipo: exclusão · Impacto: alto
- Evidência: list.html/detail.html sem ação de excluir; status ELIMINATED "Eliminada"; RK-04bf061c2527 fecha `finish_time` ao passar para OFF/ELIMINATED; api.py `DestroyModelOwnerMixin` só na API; `company` on_delete PROTECT.
- Pacote: botão Eliminar apagando de `emergencies_emergency`.
- Legado: na web "excluir" = estado Eliminada; DELETE físico só na API, só pelo autor.
- Correção: sem exclusão física na tela; retirar via estado "Eliminada"; RK-04bf061c2527 (preencher finish_time ao passar para OFF ou ELIMINATED); DELETE físico só na API móvel (045), só pelo criador; company onDelete Restrict.
- Decisão: D-15

### A-72 — Regras de validação da emergência estacionadas na 001
- Change: 033-emergencies-emergencies, 041, 045 · Tipo: regra · Impacto: alto
- Evidência: getModuleRules emergencies: RK-3ebeb972384f (Corredor Vial obrigatório quando há empresa, forms.py:101), RK-e94bd5dbd6d7 (Zona/Bloque obrigatório quando há empresa, forms.py:104), RK-290699b827e7 ("Latitud y longitud obligatorias", serializers.py:66), RK-1076a72b3148 ("La compañía es obligatoria", serializers.py:71), RK-4849c09b7399 (fora da zona de cobertura: `company.zone.mpoly.contains(point)`, serializers.py:81); maps/models.py:63-80 (ONLY_EMERGENCIES_WITHIN_ZONE, PROXIMITY_DISTANCE).
- Pacote: "Pendientes — reglas sin lugar en este build" na 001.
- Legado: validações da criação/edição (form web e API).
- Correção: as 5 RK viram requisitos da 033 (e são reaproveitadas por 041 e 045) com as mensagens do legado; RK-4849c09b7399 usa ponto-em-polígono com @turf/turf (A-11) e respeita ONLY_EMERGENCIES_WITHIN_ZONE lida pela chave `value` (OFF aceita qualquer ponto); remover da lista "sin lugar" da 001.
- Decisão: D-17

### A-73 — Endereço Nominatim nunca é gravado no legado
- Change: 033-emergencies-emergencies · Tipo: regra · Impacto: médio
- Evidência: emergencies/utils.py `get_location_by_coords` sem `return location_data` (retorna None sempre); models.py `location_details` só grava cache se houver dado; views.emergencies_edit chama o Nominatim direto para exibir; RK-8b3dd1d75dd7, RK-d04b67ef7764.
- Pacote: "CONFIRMAR" derivar `locationName` de `location_details['display_name']`.
- Legado: location_name só preenchido quando quem cria envia; cache nunca preenchido; a edição busca o endereço só para mostrar.
- Correção: não gravar locationName nem cache ao salvar; mostrar o endereço do Nominatim só no detalhe/edição, sem gravar; registrar RK-8b3dd1d75dd7/RK-d04b67ef7764 com esse comportamento.
- Decisão: D-16

### A-74 — Regra de notificação da emergência sem conteúdo
- Change: 033-emergencies-emergencies, 038-notifications2-notifications · Tipo: regra · Impacto: alto
- Evidência: emergencies/models.py pre_save `check_field_changes` com `settings.FIELDS_OF_INTEREST = {status, emergency_level, emergency_type, description}`; post_save `send_notifications_all_company_user`; `should_send_notification` (no máximo 1 a cada 5 min por emergência via `last_notification_sent`); `get_notification_users`; RK-fd54dfa4286d, RK-9436ff29d1cb.
- Pacote: NEEDS REVIEW sem conteúdo.
- Legado: destinatários = usuários da empresa com `send_notifications=True`, excluindo o criador na criação; tipo created / reactivated (ON) / deactivated (OFF) / deleted (ELIMINATED) / updated; cria Notification v2 com title = nome do tipo, body = description, data {alertType, alertId, latitude, longitude, start_time "%m/%d/%Y, %H:%M:%S", finish_time, status, icon, type, click_action} e adiciona os destinatários.
- Correção: requisito completo na 033 (RK-fd54dfa4286d, RK-9436ff29d1cb) com cenários: criar notifica; mudar status notifica com o tipo certo; mudar campo fora de FIELDS_OF_INTEREST não notifica; janela de 5 min (campo `lastNotificationSent`); depende de 038.
- Decisão: D-12

### A-75 — RK-f4a9b8365670 (avatar) agrupada errado com a notificação
- Change: 033-emergencies-emergencies · Tipo: regra · Impacto: baixo
- Evidência: getModuleRules: RK-f4a9b8365670 "Update avatar on image save" (post_save Emergency -> `generate_avatar(save=False)`: miniatura 100x100 JPEG da primeira imagem, grava `avatar_url`).
- Pacote: RK-9436ff29d1cb e RK-f4a9b8365670 juntas como "Send notifications all company user".
- Legado: duas regras distintas; com `save=False` o avatar só persiste se houver outro save.
- Correção: separar em dois requisitos; RK-f4a9b8365670 = gerar avatar 100x100 JPEG da primeira imagem e gravar avatarUrl (registrar a observação do `save=False`).
- Decisão: nenhuma

## Lacunas (sem change no pacote)

### A-76 — notifications2: tela de envio, log e push FCM sem change
- Change: 038-notifications2-notifications · Tipo: lacuna · Impacto: alto
- Evidência: notifications2/models.py:33-121, admin.py:9-54, api.py:66-91, views.py (pyfcm `FCMNotification`, `settings.API_FIREBASE_KEY`); RK-0a18492a61a5, RK-0d3dbce2d83f, RK-523ee63a032a.
- Pacote: `notifications2_notification` e `notifications2_notificationlog` como referência só leitura na 001.
- Legado: tela de notificações com title 100, body 200, data JSON, send_to_all, recipients (multi-select); grupos "Datos obligatorios" (title, body, data) e "Destinatarios" (send_to_all, recipients); validação só na criação: sem destinatário e sem "todos" -> "No has seleccionado destinatarios para esta notificación"; "todos" com destinatários -> erro no campo recipients "Cuando una notificación se envía a todos, no puedes seleccionar clientes específicos"; depois de criada, send_to_all e recipients ficam só leitura. Envio ao salvar com send_to_all, ao editar ou ao adicionar destinatários: push para os Devices dos destinatários separando android x ios e grava NotificationLog2 (message "android: {title}"/"ios: {title}", data = resposta FCM, notification_id). Bugs: com send_to_all pega só `recipients` (vazio) e ninguém recebe; rótulos android/ios do log trocados. Log: lista só leitura timestamp, message, data. API `GET /api/notifications2/items/` e `/items/{id}`: notificações do usuário (recipient ou send_to_all), sem recipients no corpo.
- Correção: change 038 (depois de 027; depende de 028, 027) com: tabelas Notification + M2M recipients + NotificationLog2; tela de envio com os campos, grupos e validações acima (RK-0a18492a61a5); envio push FCM (RK-0d3dbce2d83f) com chave Firebase só por variável de ambiente; sem chave, não envia e grava log com erro; "¿Enviar a todos?" envia para os dispositivos de todos os usuários, com `// TODO(review)`; log com rótulo de plataforma correto; tela de log só leitura (timestamp, message, data); API `/api/notifications2/items/`; serviço de notificação usado por 015, 028 (RK-523ee63a032a, A-60) e 033.
- Decisão: D-12, D-13

### A-77 — Importação SHP/KMZ de zonas, pontos, linhas e corredores sem change
- Change: 039-maps-import · Tipo: lacuna · Impacto: alto
- Evidência: maps/admin.py ImportMixin (import-shp: .shp, .dbf, .shx obrigatórios, .prj opcional; import-kmz: .kmz); maps/forms.py (Empresa obrigatória, "Mostrar en el mapa"); maps/load.py; comando `import_zones <company_id>`.
- Pacote: nada; geometria digitada como texto.
- Legado: único caminho de entrada de geometria; cada feição vira registro (name = índice, owner = empresa, display_in_map = add_extra, filename = nome do arquivo); com add_extra adiciona a company.extra_zones/points/lines.
- Correção: change 039 (depois de 037; depende de 007, 008, 009, 010, 017, 037): importação em Node com `shapefile` para .shp/.dbf (+ .prj opcional; .shx exigido no upload como no legado) e `jszip` + `@tmcw/togeojson` para .kmz; formulário com Empresa (obrigatória) e "Mostrar en el mapa"; regras de preenchimento acima; geometria gravada como GeoJSON (A-11); com "Mostrar en el mapa" marcado, associa às M2M extra_* da empresa.
- Decisão: D-28

### A-78 — Relatórios Excel e PDF da emergência sem change
- Change: 040-emergencies-reports · Tipo: lacuna · Impacto: alto
- Evidência: emergencies/urls.py `/emergencies/excel/`, `/emergencies/pdf/<pk>/`; views.py; companies/models.py ExcelConfig/ExcelColumnConfig.
- Pacote: nada.
- Legado: Excel com os mesmos filtros da lista; colunas de `company.excel_config.columns` (ordem `position`) ou o padrão `DEFAULT_EXCEL_COLUMNS_MAPPING` (Código, Fuente de Reporte, Tipo Reporte, Bloque, Especie, Ubicación, Corredor Vial, latitud, longitud, Fecha de Inicio, Fecha de Fin, Estado, Usuario, description) + URL pública; imagem opcional por flag. PDF `/emergencies/pdf/<id>/` (template basic-report, Letter, margens 0.75in).
- Correção: change 040 (depois de 033 e 021) com exportação Excel e PDF exatamente como acima; botão PDF nas ações da lista e Excel com os filtros ativos.
- Decisão: D-14

### A-79 — Formulário público de reporte por empresa sem change
- Change: 041-emergencies-public-report · Tipo: lacuna · Impacto: alto
- Evidência: main/urls.py, emergencies/views.py (EmergencyPublicCreateView), forms.py (PublicEmergencyForm), settings PWA; main/middleware.py SetCompanySessionMiddleware.
- Pacote: nada.
- Legado: `/public/<slug>/` (seletor com os tipos `emergencies_allowed`) -> `/public/<slug>/<tipo>` (fecha/hora, lat, long, fuente, tipo, Bloque (zonas is_block), Corredor Vial obrigatório, tipo de especie -> especie, descrição, várias imagens); empresa `active` e `allow_create_emergencies_by_web`, senão 404; criador = `PUBLIC_DEFAULT_USERNAME` "desconocido"; resposta JSON para XHR; confirmação pública `/emergencies/public/<pk>` (e `/detail/<id>/`, só se a empresa permite web); `/emergencies/create/<slug>/`; PWA "Parex Fauna" com escopo `/public/parex-fauna/`.
- Correção: change 041 (depois de 033 e 032; depende de 007, 010, 017, 019, 028, 036) com essas rotas, validações (A-72), upload múltiplo (032), usuário "desconocido" e confirmação pública; PWA como requisito a confirmar na Preparar.
- Decisão: D-14

### A-80 — Dashboard sem change
- Change: 042-dashboard · Tipo: lacuna · Impacto: alto
- Evidência: main/views.py `dashboard` + templates/main/dashboard.html; rota `/`.
- Pacote: nada.
- Legado: totais da empresa ativa por nível, estado, fonte, tipo (com %), por mês, por corredor (%); últimas 5 emergências; filtros tipo de emergência (company.emergencies_allowed), zona (company.zones), data inicial/final sobre start_time.
- Correção: change 042 (depois de 033; depende de 003, 007, 010, 017, 033, 036) com esses indicadores e filtros na rota `/`.
- Decisão: nenhuma

### A-81 — Geovisor sem change
- Change: 043-geo-viewer · Tipo: lacuna · Impacto: alto
- Evidência: main/views.py `geo_viewer` + _map.html; MapEmergencySerializer (`marker_url`/`default_marker_url`); rota `/geo-viewer/`.
- Pacote: nada.
- Legado: mapa Leaflet com fundo Mapbox satélite (MAPBOX_TOKEN em env); centro no centróide da zona da empresa (zoom 13) ou lat 4.145152 / lon -73.613312 zoom 6; emergências com status ativo (marcador do tipo, modal com descrição, início, fim e carrossel de imagens); linhas extra e zonas com display_in_map (cores/opacidade, tooltip com nome, botões para enquadrar cada zona).
- Correção: change 043 (depois de 033; depende de 007, 009, 017, 032, 033, 036) reproduzindo o acima; token por variável de ambiente (A-15); centróide com @turf/turf (A-11).
- Decisão: D-07

### A-82 — API móvel de conta do usuário sem change
- Change: 044-mobile-account-api · Tipo: lacuna · Impacto: médio
- Evidência: main/api.py:63-170 (RegisterAPIView, CurrentUserAPIView, UserDetailAPIView), main/urls.py `register/`, `current/`, `user/<username>/`; RK-d86c9b8f4409, RK-cadf2748d6bb, RK-5981af974822, RK-d4ed04e09be7, RK-d7e39dcc3424.
- Pacote: nada.
- Legado: registro público (email já existente -> 409 "Ya existe un usuario con este correo o nombre de usuario"; username gerado por RK-d7e39dcc3424), usuário atual, ver usuário por username, editar só a si mesmo (first_name, last_name, avatar), excluir só a si mesmo.
- Correção: change 044 (depois de 035 e 028) com `/api/main/register/`, `/api/main/current/`, `/api/main/user/<username>/` e as regras acima (RK-d86c9b8f4409, RK-cadf2748d6bb, RK-5981af974822, RK-d4ed04e09be7).
- Decisão: D-10

### A-83 — API móvel de emergências e upload de imagens sem change
- Change: 045-emergencies-mobile-api · Tipo: lacuna · Impacto: alto
- Evidência: tabela de rotas do g4: `/api/emergencies/` (+`last/`), `/api/emergencies/images/<emergency_id>/`; emergencies/api.py `DestroyModelOwnerMixin`, `create_image`.
- Pacote: nada.
- Legado: CRUD móvel filtrado pelas empresas do usuário e status ON; DELETE só pelo autor; upload multipart (image + name, user_created = usuário logado) e DELETE de imagem.
- Correção: change 045 (depois de 033, 032 e 035) com esses endpoints, validações da A-72, notificação da A-74 e exclusão só pelo criador (A-71).
- Decisão: D-10, D-15

### A-84 — Itens do legado fora de escopo
- Change: fora de escopo por D-10 · Tipo: exclusão · Impacto: baixo
- Evidência: main/api.py:173-262 e main/urls.py `devices/` (GCM/APNS, django-push-notifications); main/views.py `register_device` / `send_push_notification` (`csrf_exempt`, sem login); `/auth/register/` (HTML estático que posta para `user-register`); `/documentation/schema/`, `/documentation/api/`.
- Pacote: nada.
- Legado: dispositivos v1 com tabelas de terceiros; endpoints de teste FCM; página estática de registro; OpenAPI.
- Correção: registrar como fora de escopo, com essa evidência, na proposal da 001 (ou da 034): `/api/main/devices/*`, `/register_device/`, `/send_push_notification/`, `/auth/register/` e a documentação OpenAPI.
- Decisão: D-10

### A-85 — Rotas do legado sem destino: /emergencies/json/, /accounts/ e /tinymce/
- Change: 033-emergencies-emergencies, 035-auth-and-access, 024-pecs-pages · Tipo: lacuna · Impacto: baixo
- Evidência: tabela de rotas do g4: `/emergencies/json/` (lista filtrada JSON, "nenhuma"), `/accounts/...` (views padrão de auth do Django, reset de senha etc., "nenhuma"), `/tinymce/` (editor rico PECS, "nenhuma").
- Pacote: nada.
- Legado: rotas existem; uso não detalhado nos relatórios.
- Correção: a Preparar da 033 confere pelo MCP quem consome `/emergencies/json/` e, se for a lista, o inclui como endpoint da lista; a Preparar da 035 confere pelo MCP se `/accounts/` (reset de senha) é usado e registra como incluído ou fora de escopo; `/tinymce/` fica coberto pelo editor rico da 024 (A-55).
- Decisão: nenhuma
