# Conferir — grupo 2: activities e companies (changes 012 a 021)

Legado lido pelo MCP (`getSourceFile`): `activities/{models,api,serializers,admin,urls,middleware}.py`,
`activities/migrations/0001_initial.py`, `companies/{models,admin,api,serializers,views,urls}.py`,
`companies/fixtures/categories.json`, `main/contrib/mixings.py`; regras por `getModuleRules`
(activities 13, companies 4); FKs por `getErModel` (filtro `maps_`). Fundação conferida em
`001-project-foundation/design.md` linhas 229-420 e 694-778, `tasks.md` 3.1-3.10, `proposal.md` 36-61.

## Dependencias

Ordem real (FK, M2M e uso em código), não a numérica:

- 016-activities-changelogs -> depende de: 028-users-users (FK `user`). Precisa existir ANTES de 012, 013 e 015, porque os signals de Client, Project, Activity e Task gravam em `activities_changelog` (models.py:310-356).
- 017-companies-companies -> depende de: 003-main-emergencytypes (M2M `emergencies_allowed`), 007/008/009 (FK `zone` -> ZoneMap SET_NULL; M2M `extra_zones`, `extra_points`, `extra_lines`). CICLO: `maps_zonemap.owner_id`, `maps_pointmap.owner_id`, `maps_linemap.owner_id`, `maps_road.owner_id` -> `companies_company` (getErModel). Ver achado A-G2-03.
- 012-activities-clients -> depende de: 017 (FK `company` PROTECT), 016.
- 013-activities-projects -> depende de: 012 (FK `client` CASCADE), 017 (FK `company` PROTECT), 016.
- 014-activities-activitylists -> depende de: 017, 013, 012, 028 (FK `user_created`; M2M `assigned_to` -> users).
- 015-activities-activities -> depende de: 014, 028, 016, 032-emergencies-images (Activity herda de `emergencies.MultiImage`: PK `multiimage_ptr_id`; imagens via `emergencies.Image`), notifications2 (`Notification2` criada em todo create/update; tabela hoje é "referência" na fundação).
- 018-companies-categorytypes -> depende de: fundação só.
- 019-companies-categories -> depende de: 018 (FK `type` CASCADE), 017 (FK `company` CASCADE), 007 (M2M `zones` -> ZoneMap; ação admin usa `ZoneMap.is_block`).
- 020-companies-incidents -> depende de: 017 (FK `company` CASCADE), 003 (FK `main_emergency` CASCADE; M2M `emergency_types`).
- 021-companies-excelconfigs -> depende de: 017 (OneToOne `company` CASCADE).
- 017 também é afetada por 031-zones-contacts (admin de Company tem `ContactInline`): o inline entra em 031, depois de 017.

Ordem mínima sugerida para o grupo (assumindo 028 e 003 antes):
`017 (sem relações de mapa) -> 018 -> 016 -> 012 -> 013 -> 014 -> 020 -> 021 -> [maps 007-010] -> ligação company<->mapas -> 019 -> [032, notifications2] -> 015`.

## Achados

### Grupo inteiro — rótulos em inglês cru e nomes de coluna como rótulo
- Tipo: tela
- Impacto: medio
- Evidencia: `verbose_name` em activities/models.py e companies/models.py (ex.: `Nombre del Cliente`, `Compañía`, `Fecha de Inicio`, `Prioridad`, `Nombre Corto`, `Página Web`, `Tipo Incidente`)
- Pacote diz: rótulos `Name`, `Company Id`, `User Created Id`, `Activity List Id`, `Wiki Url`...
- Legado faz: rótulos em espanhol definidos no modelo; registro relacionado aparece pelo nome (`__str__`).
- Correcao: Preparar troca a coluna Etiqueta de cada design.md (012-021) pelos `verbose_name` do legado (listados nos achados abaixo); lookups mostram `name`/`title`; Category mostra "`tipo`: `nombre`" (models.py `Category.__str__`).
- Decisao? nao

### Grupo inteiro — tamanhos, choices, defaults e on_delete perdidos
- Tipo: modelo
- Impacto: alto
- Evidencia: activities/models.py e companies/models.py (campos citados)
- Pacote diz: só `String`/`Int`, sem tamanho, sem default, sem regra de exclusão (fundação design.md 229-420).
- Legado faz:
  - max_length 255: Client.name, Project.name, ActivityList.name, Activity.name, ChangeLog.field_name, Company.project_name, Company.alias, Company.tag, Incident.link. 60: Company.name, CategoryType.name, Category.name. 100: Company.full_name, Incident.title, ExcelConfig.report_name, ExcelColumnConfig.header_title/column_name/processing_method. 50: Company.website (URL), wiki_title, public_title_form, event_name, category_label. 40: Company.city. 20: Company.nit. 15: Company.phone. 7: Company.text_color. 10: Activity.priority, ChangeLog.model_type. 32: company_registration. 16: form_type. 64: hash.
  - Validação de formato: Activity.wiki_url e Company.website e Incident.link são URL; Company.email é e-mail; Company.slug é slug único.
  - Defaults: Activity.progress 0; Activity.priority MEDIUM; Task.is_completed false; Task.task_order 0; Company.active true; form_type SMALL_FORM; company_registration EMERGENCIES; display_public_detail, required_emergency_control_point, allow_create_emergencies_by_web false; ExcelColumnConfig.position 1.
  - on_delete: Client.company PROTECT; Project.client CASCADE, Project.company PROTECT; ActivityList.company PROTECT, .project CASCADE, .client CASCADE, .user_created CASCADE; Activity.activity_list CASCADE, .user_created CASCADE; Task.activity CASCADE, .user_created CASCADE; ChangeLog.user CASCADE; Company.zone SET_NULL; Category.type CASCADE, .company CASCADE; Incident.company CASCADE, .main_emergency CASCADE; ExcelConfig.company CASCADE; ExcelColumnConfig.excel_config CASCADE.
- Correcao: Preparar acrescenta ao design.md de cada change uma coluna Tamanho/Default e uma seção "Exclusão" com o on_delete; tasks 1.x passam a pedir `onDelete: Restrict` (PROTECT), `Cascade` ou `SetNull` no Prisma e teste de exclusão bloqueada para PROTECT (ex.: excluir Company com Client => 409 com mensagem).
- Decisao? nao

### Grupo inteiro — tabelas M2M tratadas como "tabelas de referência" na fundação
- Tipo: modelo
- Impacto: alto
- Evidencia: fundação design.md 694-768 e tasks.md 3.1-3.9; legado: `ManyToManyField` em ActivityList.assigned_to, Activity.assigned_to, Company.emergencies_allowed/extra_zones/extra_points/extra_lines, Category.zones, Incident.emergency_types; admin usa `filter_horizontal` para todas (activities/admin.py, companies/admin.py).
- Pacote diz: cada tabela de junção é uma tabela própria com API `GET` só leitura, colunas BigInt, criada na fundação (antes das tabelas que ela liga).
- Legado faz: são relações N:N editadas no formulário do dono (seletor duplo), sem tela própria; ids são FK para as duas pontas.
- Correcao: tirar 3.1-3.9 da fundação e o requirement "Datos de referencia de solo lectura" para essas tabelas; cada change dona declara a relação N:N no Prisma (implícita ou tabela explícita com FKs e unique do par) e um multi-select no formulário: 014 (`assigned_to` -> usuários, obrigatório: sem `blank=True`), 015 (`assigned_to`, opcional), 017 (`emergencies_allowed`; `extra_*` ver A-G2-03), 019 (`zones`), 020 (`emergency_types`). Os campos hoje "input" de texto (`assignedTo`, `extraZones`, `emergenciesAllowed`, `zones`, `emergencyTypes`) viram multi-select.
- Decisao? nao

### 015-activities-activities / fundação — `activities_task` é entidade, não referência
- Tipo: modelo
- Impacto: alto
- Evidencia: activities/models.py `class Task` (descrição TextField, is_completed, created_at, updated_at, task_order, user_created FK CASCADE, ordering `task_order`); admin `TaskInline` em ActivityAdmin; API `POST activities/{id}/add-task`, `PUT activities/{id}/update-task/{task_id}` (parcial), `DELETE activities/{id}/delete-task/{task_id}` (activities/api.py); regras RK-2b01ba833c67 e RK-191d17fe1aa3 (getModuleRules).
- Pacote diz: `activities_task` é tabela de referência só leitura na fundação (tasks 3.3); faltam `created_at`/`updated_at`; RK-2b01ba833c67 e RK-191d17fe1aa3 estão em "Pendientes — el modelo models no está en este build".
- Legado faz: tarefas são criadas, editadas, reordenadas e excluídas dentro da atividade; `tasks_progress` = concluídas/total*100 (0 sem tarefas) é calculado e exposto.
- Correcao: mover `activities_task` para 015 com colunas completas e as duas datas; requisitos novos: lista de tarefas dentro da atividade (ordem por `task_order`), criar/editar/concluir/excluir tarefa, progresso calculado; RK-2b01ba833c67 e RK-191d17fe1aa3 entram em 015 (log de mudanças de tarefa); `user_created` vem da sessão.
- Decisao? nao

### 015-activities-activities — chave primária herdada de MultiImage e imagens ausentes
- Tipo: modelo
- Impacto: alto
- Evidencia: activities/migrations/0001_initial.py (`multiimage_ptr` OneToOne primary_key -> `emergencies.multiimage`, `bases=('emergencies.multiimage',)`); activities/api.py `ImageViewSet.create_image` (POST multipart `activity-image/{activity_id}`, `serializer.save(model=activity, user_created=request.user)`); serializers `images` em ActivitySerializer.
- Pacote diz: `id Int (PK, auto)`; nenhuma imagem; `emergencies_multiimage` é "referência" na fundação.
- Legado faz: a atividade é um MultiImage; imagens (`emergencies_image`) apontam para o MultiImage, compartilhado com emergências.
- Correcao: 015 declara a dependência de 032 e anexa imagens à atividade pela mesma estrutura que 032/033 definirem para imagens (conferir com o relatório de emergencies); requisito "Anexar imagem à atividade" e lista de imagens no detalhe.
- Decisao? sim: A (recomendo) manter a entidade-pai comum de imagens (`emergencies_multiimage`) e Activity com FK 1:1 para ela, como o legado — mantém um só mecanismo de imagens para atividade e emergência; B: tabela de imagens própria de atividade; C: imagem polimórfica (`modelType` + `objectId`). Critério: legado comprovado.

### 015-activities-activities — colunas `registerDate`/`dateModified` "sem origem" e `userCreatedId` no formulário
- Tipo: modelo
- Impacto: medio
- Evidencia: models.py `register_date auto_now_add`, `date_modified auto_now`; serializers `user_created = HiddenField(CurrentUserDefault())` em Activity, ActivityList e Task.
- Pacote diz: Open Questions "Columna obligatoria sin origen" para as duas datas; `userCreatedId` é lookup obrigatório no formulário de 014 e 015 (e coluna de lista em 015).
- Legado faz: datas preenchidas pelo servidor na criação e em cada gravação; "Creado por" é o usuário logado, nunca escolhido.
- Correcao: fechar as Open Questions com essa origem; tirar `userCreatedId` do formulário de 014 e 015 (preenchido pela sessão, mostrado só leitura como "Creado por"). Mesmo para 012/013/014: faltam `created_at`/`updated_at` (auto) em Client, Project, ActivityList.
- Decisao? nao

### 015-activities-activities — prioridade, progresso e validação
- Tipo: modelo
- Impacto: medio
- Evidencia: models.py PRIORITY_CHOICES; RK-551fdec90f82, RK-cae6bf3fb31f
- Pacote diz: `priority` select sem opções; `progress` input obrigatório.
- Legado faz: opções LOW "Baja", MEDIUM "Media" (default), HIGH "Alta", URGENT "Urgente", CRITICAL "Crítica"; progress inteiro 0-100, default 0 (não obrigatório no formulário). Lista do admin: nome, início, fim, progresso, criado por; filtros: início, fim, prioridade, lista.
- Correcao: design.md 015 lista as opções e o default; colunas de lista = `name, start_date, end_date, progress, user_created`; filtros = `start_date, end_date, priority, activity_list`; Badge com texto para prioridade.
- Decisao? nao

### 015-activities-activities — exclusão só pelo criador
- Tipo: regra
- Impacto: alto
- Evidencia: activities/api.py `ActivityViewSet(... DestroyModelOwnerMixin)`; main/contrib/mixings.py:`DestroyModelOwnerMixin.destroy` (só `request.user == instance.user_created`, senão 401)
- Pacote diz: qualquer operador exclui.
- Legado faz: na API, só quem criou a atividade a exclui; outros recebem 401. (O admin Django permite a superusuário/staff.)
- Correcao: requisito novo em 015 "Somente o criador exclui a atividade" com cenário de recusa (sugerir 403, registrar diferença); regra sem RK no MCP — citar `main/contrib/mixings.py DestroyModelOwnerMixin`.
- Decisao? sim: A (recomendo) só o criador (e administrador) exclui — comportamento da API usada pelo app; B: qualquer usuário com acesso à empresa; C: só administrador. Critério: legado comprovado + segurança dos dados.

### 015-activities-activities — notificação push ao criar e alterar atividade
- Tipo: regra
- Impacto: alto
- Evidencia: RK-37fe601cb78e (`send_notifications_for_activity`, created -> 'created'); RK-e14f5aed1ef2 (`log_changes` -> `send_notification('updated')` quando houve mudança e há usuário); models.py `Activity.send_notification` (destinatários = `assigned_to` com `send_notifications=True`; título "Actividad: <nome>", corpo = descrição[:200]; data com alertType, alertId, datas `%m/%d/%Y, %H:%M:%S`, progress = tasks_progress, priority, icon `icon_activity`, type, click_action `FLUTTER_NOTIFICATION_ACTION`).
- Pacote diz: "Log changes" genérico, sem notificação; Notification2 é referência só leitura.
- Legado faz: cria `notifications2_notification` + destinatários; envio push é de notifications2.
- Correcao: 015 ganha requisito de notificação com o payload acima e depende da change que cria notifications2 (tabelas hoje na fundação como referência — ver relatório do grupo de notificações). Bug legado: `body=self.description[:200]` falha com descrição nula (exceção engolida, notificação não sai) — registrar como TODO(review), reproduzir só o caminho feliz e usar "" quando nula.
- Decisao? sim: A (recomendo) tratar descrição nula como "" e notificar; B: reproduzir o bug (não notifica sem descrição). Critério: segurança/menor surpresa; impacto baixo, confiança média.

### 012/013/015/016 — histórico de alterações (ChangeLog) mal descrito
- Tipo: regra
- Impacto: alto
- Evidencia: RK-4d70b8cb460c, RK-2b01ba833c67, RK-591b7248704b, RK-6fac5b471ed1 (pre_save) e RK-e14f5aed1ef2, RK-191d17fe1aa3, RK-a5e36e1c2e7a, RK-0fe834dfd0eb (post_save); models.py:310-356; usuário vem de `crum.get_current_user` (activities/middleware.py define outro thread-local que os signals não leem).
- Pacote diz: "Store old values"/"Log changes" como requisitos opacos marcados NEEDS REVIEW; em 012/013 "por definir".
- Legado faz: ao ATUALIZAR (não ao criar) Activity, Task, Project ou Client, grava um ChangeLog por campo alterado (`field_name`, `old_value`, `new_value` como texto, `object_id`, usuário, timestamp); não grava sem usuário logado. Bug: `model_type` é 'activity' para Activity e 'task' para todo o resto (Project e Client ficam como 'task').
- Correcao: um requisito claro por change ("Ao salvar alteração, registrar campo, valor anterior e novo") e um serviço único de histórico criado em 016 e chamado por 012, 013, 015; o histórico aparece no detalhe (API expõe `change_logs` de Activity e Task, ordem `-timestamp`).
- Decisao? sim: A (recomendo) gravar `model_type` correto (`client`, `project`, `activity`, `task`), já que as choices do legado preveem os quatro e a leitura (`get_change_logs` por `model_name`) só funciona assim; B: reproduzir o bug. Critério: o próprio legado (choices e leitura) contradiz o bug.

### 016-activities-changelogs — CRUD de registro de auditoria
- Tipo: exclusao
- Impacto: alto
- Evidencia: activities/admin.py `@admin.register(ChangeLog) ... pass` (admin genérico); API expõe changelog só aninhado e só leitura (`ChangeLogSerializer` em Activity/Task).
- Pacote diz: telas Criar, Editar, Eliminar de changelog.
- Legado faz: registros escritos pelo sistema; a única tela de negócio (app) só lê. O admin genérico do Django permitiria editar, sem uso de negócio evidenciado.
- Correcao: 016 vira lista só leitura (filtros por modelo, objeto, usuário, data) + serviço de gravação; sem criar/editar/excluir.
- Decisao? sim: A (recomendo) só leitura; B: CRUD como o admin genérico. Critério: segurança dos dados (auditoria editável perde valor); confiança média (admin permite).

### 013-activities-projects — regra cliente XOR empresa fora da change
- Tipo: regra
- Impacto: alto
- Evidencia: RK-039f74535fdb, RK-d559973ea438 (models.py:67-69, `Project.clean`, chamado em `save` via `full_clean`)
- Pacote diz: as duas regras estão em "Pendientes" da fundação ("el modelo models no está en este build"); 013 não as cita; `clientId` e `companyId` ambos opcionais sem vínculo.
- Legado faz: projeto pertence a um cliente OU a uma empresa, nunca aos dois e nunca a nenhum; mensagens exatas acima.
- Correcao: 013 ganha os dois requisitos com cenários e as mensagens do legado; tirar das pendências da fundação.
- Decisao? nao

### 012/013/014 — API filtrada por empresa e listas do admin
- Tipo: tela
- Impacto: medio
- Evidencia: activities/api.py `ClientFilter` (company obrigatório), `ProjectFilter` (company obrigatório = projeto da empresa OU de cliente da empresa; client opcional), `ActivityListViewSet.get_queryset` (sem `company_id` retorna vazio; `client_id` filtra por `project__client`), `ActivityViewSet.get_queryset` (sem company_id = empresas do usuário); admin ActivityList: list_display `name`, list_filter `company`.
- Pacote diz: listas globais com busca textual em todos os campos.
- Legado faz: tudo é escopado pela empresa; o usuário só vê atividades das suas empresas.
- Correcao: listas e APIs de 012-015 filtram pela empresa selecionada (ver lacuna "empresa selecionada" abaixo) e pelas empresas do usuário; ActivityList mostra nome do projeto e do cliente (`project_name`, `client_name`).
- Decisao? nao (o escopo por empresa depende da decisão de multiempresa geral — ver lacunas)

### 017-companies-companies — campos faltando no formulário e no modelo
- Tipo: modelo
- Impacto: alto
- Evidencia: companies/models.py `class Company`; admin `fieldsets`
- Pacote diz: formulário sem `logo`, `background`, `categoryLabel`; modelo sem `updated_at`; `hash` sem regra; imagens (`logo`, `publicBackground`, `sidebarBackground`, `background`, `wikiIcon`) como "input" texto.
- Legado faz: imagens são upload (`company_logos/`, `backgrounds/`); `updated_at` auto_now; `hash` não editável = sha256 do timestamp de `updated_at`, recalculado em todo save (`update_hash`).
- Correcao: incluir os 3 campos, `updatedAt` e `hash` (só leitura); componentes de upload de imagem; `textColor` com seletor de cor `#RRGGBB` (7 chars); formulário em 5 grupos do admin: "Datos de Identificación" (name, slug, project_name, alias, full_name, nit, tag, active, company_registration), "Información de Contacto" (website, email, phone, street, city), "Imágenes y Wiki" (logo, background, wiki_icon, wiki_title, public_background, sidebar_background, text_color), "Mapa y Zonas" (zone, extra_zones, extra_points, extra_lines), "Opciones de Emergencia" (public_title_form, event_name, category_label, emergencies_allowed, required_emergency_control_point, form_type, allow_create_emergencies_by_web, extra_emergency_categories, display_public_detail, report_sent_text). Rótulos de choices: FULL_FORM "Formulario Completo", SMALL_FORM "Formulario Reducido"; ACTIVITIES "Registro de Actividades", EMERGENCIES "Registro de Emergencias". Ajuda de `event_name` e `category_label` (help_text do modelo).
- Decisao? nao

### 017-companies-companies — colunas da lista erradas
- Tipo: tela
- Impacto: baixo
- Evidencia: companies/admin.py `CompanyAdmin.list_display = ['id','name','project_name','full_name','slug','active']`
- Pacote diz: `name, projectName, fullName, wikiTitle, publicTitleForm`.
- Legado faz: nome, nome do projeto, nome completo, slug, estado.
- Correcao: colunas `name, projectName, fullName, slug, active` (active como Badge "Activa/Inactiva").
- Decisao? nao

### 017-companies-companies — regras de slug e de hash/timestamp nas pendências
- Tipo: regra
- Impacto: alto
- Evidencia: RK-986c9c7f8e97 (slug único), RK-7e6fa25fe9b9 (slug = slugify(name) quando vazio), RK-19f5f47ab7fa (post_save de Category, Incident, Page, Road, LineMap, PointMap, ZoneMap, Video, Menu, MenuItem, User atualiza `updated_at`/hash da empresa dona — via `company` ou `owner`), RK-2dea2db73161 (post_save de EmergencyTypes ou Configuration atualiza todas as empresas); companies/models.py:326-355; API `GET companies/{id}/hash` (companies/api.py) usada pelo app para saber se precisa recarregar.
- Pacote diz: as quatro regras estão em "Pendientes" da fundação; 017 não as tem.
- Legado faz: o hash da empresa é o mecanismo de invalidação de cache do app móvel.
- Correcao: 017 implementa slug único e derivado, `hash` e um gancho central de "tocar empresa"; os modelos listados passam a disparar o gancho. Observação: para `User` o legado não acha empresa (User tem `companies` N:N; trecho comentado com TODO) — na prática não dispara; MenuItem só dispara se tiver atributo `company`.
- Decisao? sim: A (recomendo) gancho central no cliente do banco (extensão Prisma em 017 com a lista de modelos do legado; modelos criados depois passam a disparar sem mexer em 017), funciona em qualquer ordem do Loop; B: cada change chama `touchCompany` ao gravar (exige 017 antes de todas); C: omitir e recalcular hash sob demanda. Critério: legado comprovado e menor mudança.

### 017-companies-companies — API da empresa para o app
- Tipo: tela
- Impacto: medio
- Evidencia: companies/api.py `CompanyViewSet(ReadOnlyModelViewSet)` filtrado por `users__in=[user]`; serializer devolve emergencies_allowed, incident_types, organized_categories (categorias da empresa agrupadas por tipo: `[{group, options}]`), members, logo_url/background_url/wiki_icon_url absolutos.
- Pacote diz: CRUD genérico `/api/companies_companies` para qualquer usuário.
- Legado faz: usuário comum só lê as empresas de que é membro; edição só no admin.
- Correcao: separar leitura escopada por membro (e `/hash`) da gestão (administrador); requisito "usuário só vê empresas de que é membro".
- Decisao? sim (geral do pacote): reproduzir o contrato REST do app móvel ou só as telas — ver lacunas; aqui a recomendação A é escopar por membro e manter `/hash`.

### 017 x 007-010 — dependência circular empresa <-> mapas
- Tipo: dependencia
- Impacto: alto
- Evidencia: getErModel: `companies_company -> maps_zonemap` (zone_id) e `maps_zonemap/pointmap/linemap/road -> companies_company` (owner_id); M2M extra_zones/points/lines.
- Pacote diz: 007-010 antes de 017, mas os mapas têm FK para empresa; 017 declara `zoneId` -> ZoneMap.
- Legado faz: as duas direções existem.
- Correcao: quebrar o ciclo.
- Decisao? sim: A (recomendo) 017 vem antes dos mapas sem `zone`/`extra_*`; uma change nova "companies-company-maps" depois de 009 acrescenta `zoneId` (SET_NULL), `extraZones`, `extraPoints`, `extraLines` e o grupo "Mapa y Zonas"; B: cada change de mapa (007/008/009) acrescenta seu vínculo na empresa; C: mapas antes, com `owner_id` acrescentado depois. Critério: menor mudança e change autocontida.

### 018-companies-categorytypes — dados iniciais
- Tipo: modelo
- Impacto: baixo
- Evidencia: companies/fixtures/categories.json (tipos: Mamíferos, Aves, Reptiles, Desconocido, Anfibios; 18 categorias globais `company: null`)
- Pacote diz: nada sobre dados iniciais.
- Legado faz: fixture carregada manualmente (`loaddata`).
- Correcao: seed opcional de desenvolvimento com a fixture (não migração).
- Decisao? sim: A (recomendo) seed opcional `prisma db seed`; B: migração de dados; C: nada. Critério: menor mudança, sem dado real.

### 018-companies-categorytypes — tela do legado
- Tipo: tela
- Impacto: baixo
- Evidencia: admin `CategoryTypeAdmin list_display ['id','name'], list_editable ['name']`
- Pacote diz: CRUD com formulário separado.
- Legado faz: edição em linha na lista. Exclusão: admin padrão permite; CASCADE apaga categorias do tipo.
- Correcao: manter CRUD; confirmar exclusão avisando que apaga as categorias do tipo (CASCADE).
- Decisao? nao

### 019-companies-categories — campos, ícone, importação/exportação e ação por zona
- Tipo: tela
- Impacto: medio
- Evidencia: companies/admin.py `CategoryAdmin(ImportExportModelAdmin)`, `CategoryResource` (colunas id, name, type por nome, company por nome, zones por nomes separados por vírgula), list_display `id,name,type,company,zone_list`, list_editable `name,type,company`, list_filter `company,type`, ações "Agregar a '<zona>'" para cada ZoneMap `is_block=True`; models `icon = FileField(upload_to categories/{id}/)`; `companies/views.py load_categories` (GET `ajax/load-categories/?category_type_id&zone_id`, categorias do tipo na zona, ordem por nome).
- Pacote diz: `zones` e `icon` como input texto; sem import/export; sem ação de zona; sem endpoint por tipo+zona.
- Legado faz: o acima; categoria sem empresa é global.
- Correcao: 019 ganha upload de ícone, multi-select de zonas, filtros empresa/tipo, importar/exportar CSV/XLSX com o mesmo layout, ação em lote "adicionar à zona" (só zonas de bloqueio), e o endpoint de categorias por tipo e zona (usado pelo formulário de emergência — 033).
- Decisao? nao

### 020-companies-incidents — campos faltando
- Tipo: modelo
- Impacto: medio
- Evidencia: companies/models.py `class Incident` (verbose "Tipo Incidente"/"Tipos de Incidentes"); admin list_display `id,title,company,description,order`, list_filter `company, emergency_types`
- Pacote diz: formulário sem `image` e `link`.
- Legado faz: imagem (upload `topic_images/`), enlace URL até 255; ordem obrigatória.
- Correcao: incluir `image` (upload) e `link` (URL); rótulos "Título, Imagen, Descripción, Orden, Enlace, Tipos de Emergencia, Emergencia Principal, Empresa"; lista `title, company, description, order`; filtros empresa e tipo de emergência; nome da tela "Tipos de Incidentes".
- Decisao? nao

### 021-companies-excelconfigs — colunas do relatório e 1:1 com empresa
- Tipo: modelo
- Impacto: medio
- Evidencia: companies/models.py `ExcelConfig.company = OneToOneField`, `ExcelColumnConfig` (FK CASCADE, position default 1, header_title, column_name, processing_method); admin `ExcelConfigAdmin(inlines=[ExcelColumnConfigAdmin])`, list_display `report_name, company`.
- Pacote diz: `companyId` FK comum; colunas como tabela de referência só leitura na fundação (tasks 3.10).
- Legado faz: uma configuração por empresa (unique), colunas editadas em linha (posição, título, coluna, método).
- Correcao: `companyId` único; mover `companies_excelcolumnconfig` para 021 com edição em linha na própria configuração; tirar de 3.10 da fundação. Uso das colunas na exportação: não localizado neste grupo (verificar no relatório de emergencies).
- Decisao? nao

## Lacunas sem change

- **Empresa selecionada na sessão (multiempresa)**: `companies/views.py select_company` (POST `set_company/`, grava `selected_company_id` na sessão, limpa cache `selected_company_{user}`, volta ao referer ou dashboard) e `set_company_session` (POST `set_company-session/`, 200). Todas as listas web dependem disso. Proposta: requisito na fundação (app-shell: seletor de empresa no topo) ou change própria logo após 028-users; dependências: 017, 028.
- **Endpoint de categorias por tipo e zona** (`ajax/load-categories/`): sem change; propor dentro de 019, consumido por 033.
- **Importação/exportação de categorias** (django-import-export): sem change; propor dentro de 019.
- **Tarefas de atividade (CRUD aninhado)**: sem change (só "referência"); propor dentro de 015 (não precisa de change nova).
- **Imagens de atividade** (`activity-image/{activity_id}`): sem change; dentro de 015, depois de 032.
- **Contrato REST do app móvel** (activities: clients, projects, activities com add/update/delete-task, activity-list, activity-image; companies: leitura + `/hash`): o pacote gera CRUD genérico com nomes de tabela (`/api/activities_clients`); o legado expõe `/api/.../clients/`, `/projects/`, `/activities/`, `/activity-list/`, `/activity-image/`, `companies/` com filtros obrigatórios por empresa. Decisão geral do pacote (fora deste grupo decidir sozinho): A (recomendo) manter as rotas do pacote para as telas e registrar o contrato do app como sugestão/change futura, já que o app Flutter não faz parte do build; B: reproduzir o contrato REST do legado. Confiança baixa sem saber se o app será mantido.
- **Ligação empresa <-> mapas**: change nova "companies-company-maps" (se D de A-G2-03 = A), posição logo após 009 (ou após a última de mapas), depende de 007, 008, 009, 017.
- **Contatos da empresa** (`ContactInline` no admin de Company): coberto por 031-zones-contacts, que deve depender de 017 e mostrar os contatos dentro do formulário da empresa.
