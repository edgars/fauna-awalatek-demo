# Conferir g4 — emergencies (032, 033), fundação (001) e deploy (034)

Fonte: MCP RNC, workspace c7083fa3-b257-4814-97b5-0d1ebaeda01f, `getSourceFile` nos arquivos citados,
`getModuleRules` e `getModuleScreens` do módulo `emergencies/models.py`. Caminhos abaixo sem o prefixo
`asi-backend-develop/`.

## Dependencias

- 001-project-foundation -> nenhuma. Mas hoje ela cria antes do tempo 16 tabelas "de referência" que
  dependem de entidades de changes posteriores (FK para users, activities, companies, maps, notifications2).
  Ver A-G4-03.
- 032-emergencies-images -> depende de: 028-users-users (FK `user_created`), e do pai `MultiImage`
  (emergencies_multiimage, hoje na 001). Na prática deve vir JUNTO ou DEPOIS da 033, porque toda imagem
  de emergência pende de uma emergência (Emergency herda de MultiImage). Ordem: 033 -> 032, ou fundir.
- 033-emergencies-emergencies -> depende de: 003-main-emergencytypes (FK emergency_type, PROTECT não;
  CASCADE), 006-main-cities (city), 007-maps-zonemaps (company_zone), 008-maps-pointmaps (control_point),
  010-maps-roads (road), 012-activities-clients (client), 013-activities-projects (project),
  015-activities-activities (project_activity), 017-companies-companies (company, PROTECT; também
  `emergencies_allowed`, `zones`, `roads`, `zone.mpoly`, `form_type`, `event_name`, `slug`,
  `allow_create_emergencies_by_web`), 018/019-companies-categorytypes/categories (formulário público
  monta "Tipo: Especie"), 028-users-users (user_created; `users.send_notifications`), notifications2
  `Notification` (envio push no post_save; hoje "referência" na 001), 021-companies-excelconfigs
  (export Excel usa `company.excel_config.columns`).
- 034-deployment -> depende de todas.

## Achados

### 033-emergencies-emergencies — PK da emergência é herdada de MultiImage, não um id próprio
- Tipo: modelo
- Impacto: alto
- Evidencia: emergencies/models.py `class Emergency(MultiImage)` (herança multi-tabela do Django); `Image.model = FK(MultiImage, CASCADE, related_name='images')`; api.py `create_image` grava `serializer.save(model=emergency)`.
- Pacote diz: `emergencies_emergency.id Int (PK, auto)`; `emergencies_multiimage` é "tabela de referência" só leitura na 001; `emergencies_image.modelId` é lookup de "EmergenciesMultiimage" escolhido num select.
- Legado faz: a emergência É um MultiImage: a PK `multiimage_ptr_id` é ao mesmo tempo FK para `emergencies_multiimage.id`. Imagens ficam ligadas à emergência por esse id. `activities.Activity` também usa MultiImage (sinal em models.py:628 testa `model_name == 'activity'`) — confirmar no relatório do grupo activities.
- Correcao: no design da 033, modelar `Emergency.id` como PK que referencia `MultiImage.id` (criar o MultiImage na mesma transação ao criar a emergência), ou — mais simples e equivalente — Image com FK direta opcional `emergencyId` (e `activityId` se Activity também herdar). Retirar `emergencies_multiimage` da lista de referência da 001 e o select `modelId` da 032.
- Decisao? sim: A (recomendada, menor mudança fiel ao comportamento) Image passa a pertencer à emergência por FK `emergencyId` obrigatória quando a imagem é de emergência, e `MultiImage` não vira tabela no app novo; B reproduzir a tabela `multiimage` e a PK compartilhada como no Django; C manter o pacote (select de MultiImage) — quebra o vínculo imagem→emergência.

### 033-emergencies-emergencies — `extraCategory` não é FK para Category; é texto livre (256)
- Tipo: modelo
- Impacto: alto
- Evidencia: models.py `extra_category = CharField('Categoría', max_length=256, blank/null)`; forms.py `EmergencySmallForm` faz `str(instance.extra_category).split(':')` -> "TipoEspecie: Especie"; admin list_filter por texto.
- Pacote diz: `extraCategory Int?` "pertenece a CompaniesCategory"; task 1.5 FK e 3.7 select mostrando `id`.
- Legado faz: guarda o texto "<CategoryType.name>: <Category.name>" (ou só o tipo). O formulário público tem dois selects auxiliares, `category_type` (não persistido) e `extra_category` filtrado pelo tipo.
- Correcao: `extraCategory String? (256)`; remover FK 1.5 e o lookup; no formulário, dois selects encadeados (Tipo de especie -> Especie, rótulo `company.category_label` quando houver) que gravam o texto composto. Remover o campo inventado `categoryType` do design (não é coluna).
- Decisao? não (o formato é o do legado). Formato exato do texto composto: "nao verificado" — o código de gravação do form público só mostra a leitura com `:`; ver template `emergency_form.html`/JS na Preparar.

### 033-emergencies-emergencies — campos com tipo trocado ou inventados
- Tipo: modelo
- Impacto: médio
- Evidencia: models.py.
- Pacote diz / Legado faz:
  - `spilledAmount Decimal` -> legado `FloatField default 0` (Float, não obrigatório no form: tem default).
  - `planActivationDate DateTime?` -> legado `DateField` (só data); `planActivationTime DateTime?` -> `TimeField` (só hora); componente "date" errado para a hora.
  - coluna `images String?` no modelo da 001 -> inventada (é relação reversa de Image), remover.
  - `categoryType` no design da 033 -> campo de formulário não persistido, não é coluna.
  - textos longos são `TextField` (cause_of_incident, substance_characterization, natural_resources_affected, water_body_affected, main_water_body_affected, groundwater_affected, aquifer_type, flora_affected, fauna_affected, ethnic_communities_affected, actions_taken, external_support_required, supporting_entities_list, limitation_for_contingency_attention, location_details_cache) -> componente textarea, não input.
  - CharField com max_length: latitude/longitude 50, emergency_level 50, status 10, source 20, coordinate_type 50, coordinate_origin 50 (default 'MAGNA-SIRGAS'), demais 255; `avatar_url` URLField; `magnetic_plan_attachment` FileField (upload `magnetic_plans/`).
  - defaults: description '' (obrigatório no form), emergency_level 'low', status 'ON', contingency_controlled False, has_community_affected False, spilled_amount 0, coordinate_origin 'MAGNA-SIRGAS'.
- Correcao: ajustar a tabela de colunas e o design da 033 com tipos, tamanhos e defaults acima.
- Decisao? não.

### 033-emergencies-emergencies — choices de status, nível e fonte não estão no pacote
- Tipo: modelo
- Impacto: médio
- Evidencia: models.py STATUS_CHOICES, EMERGENCY_LEVEL_CHOICES, SOURCE_CHOICES, LEVELS.
- Pacote diz: `emergencyLevel`, `status`, `source` como select sem valores.
- Legado faz: status ON=Activa, OFF=Inactiva, ELIMINATED=Eliminada; nível low=Bajo, medium=Medio, high=Alto, critical=Critico, catastrophic=Catastrófico (peso 1..5, mostrado como bolinhas no detalhe); fonte COMMUNITY=Comunidad, PROJECT_PARTNER=Personal Vinculado al Proyecto, COMPANY_PARTNER=Personal de la Compañía (+ " <company.alias>" quando houver).
- Correcao: listar os valores e rótulos no design e no spec da 033.
- Decisao? não.

### 033-emergencies-emergencies — rótulos crus em inglês em vez dos verbose_name em espanhol
- Tipo: tela
- Impacto: médio
- Evidencia: models.py verbose_name; admin.py fieldsets; forms.py layouts. Vale também para 032 ("Name", "Model Id", "Width"...) e para a navegação da 001 ("MainConfigurations", "EmergenciesEmergencies"...).
- Pacote diz: "Description", "Case Number", "Emergency Type Id"...
- Legado faz: "Descripción", "Número Expediente", "Tipo de Emergencia", "Nivel de Emergencia", "Estado", "Categoría", "Punto de control más cercano", "Subido por", "Fuente de Reporte", "Nombre y Apellidos", "Teléfono de contacto", "Zona del Incidente" (no form da empresa: "Bloque"), "Corredor Vial", "Vereda", "Fecha de Inicio" etc. Vários rótulos são dinâmicos pela empresa: `company_event_name` ("Tipo de {event}", "Fecha y hora del {event}", "Descripción del {event}"), `category_label` para Especie, e o menu usa `event_name` + "s".
- Correcao: usar os verbose_name do legado como rótulo; registrar os rótulos dinâmicos por empresa como requisito.
- Decisao? não.

### 033-emergencies-emergencies — a tela do legado não é um CRUD; são 6 telas web + API móvel
- Tipo: tela
- Impacto: alto
- Evidencia: emergencies/urls.py; views.py; templates list/detail/edit; getModuleScreens (11 telas).
- Pacote diz: `/emergencies_emergencies` lista com colunas fullname, caseNumber, unCode, casNumber, locationName; `/new` e `/[id]/edit` com os 64 campos em ordem; excluir com confirmação.
- Legado faz (web, login obrigatório, sempre filtrado pela empresa selecionada na sessão):
  1. Lista `/emergencies/` — colunas: ícone do tipo, Tipo, Fecha (start "D d M Y H:i" [- finish]), Descripción (64 chars), Estado (switch ON/OFF), Acciones (ver, editar, PDF). Filtros: tipo (só `company.emergencies_allowed`), Bloque (`company.zones`), Fecha de Inicio, Fecha de Fin (sobre `start_time`), usuário. Ordem `-start_time`. Sem botão "Nuevo" (criação é pelo formulário público/app).
  2. Export Excel `/emergencies/excel/` com os mesmos filtros; colunas de `company.excel_config.columns` (ordem `position`) ou o padrão `DEFAULT_EXCEL_COLUMNS_MAPPING` (Código, Fuente de Reporte, Tipo Reporte, Bloque, Especie, Ubicación, Corredor Vial, latitud, longitud, Fecha de Inicio, Fecha de Fin, Estado, Usuario, description) + URL pública; imagem opcional por flag.
  3. Detalhe `/emergencies/detail/<id>/` — tipo + nível (badge e bolinhas), datas/horas de detecção e fim, fonte e usuário, Categoría/Especie, Localización (zona, corredor, location_name), lat/long, descrição, mapa com marcador, carrossel de miniaturas.
  4. Edição `/emergencies/edit/<id>/` — formulário conforme `company.form_type`: SMALL_FORM -> `EmergencySmallForm` (start_time, lat, long, source, tipo, Bloque, Corredor Vial filtrado pela zona, tipo de especie, especie, descrição, imagens) ou `EmergencyForm` completo em 8 abas (Información General, Detalles del Incidente, Información de la Contingencia, Plan de Emergencia, Localización, Datos de Afectación, Acciones Tomadas, Limitantes para la Atención) com latitude, longitude, start_time e company desabilitados.
  5. PDF `/emergencies/pdf/<id>/` (template basic-report, Letter, margens 0.75in).
  6. Formulário público (ver lacuna L-G4-01).
- Correcao: reescrever proposal/spec/tasks da 033 para essas telas; remover "Nuevo" e "Eliminar"; colunas e filtros da lista como acima; formulário em abas; detalhe e PDF.
- Decisao? sim: A (recomendada) reproduzir as telas do legado (lista+filtros+Excel+detalhe+edição por tipo de formulário+PDF) na 033 e mover o formulário público e a API móvel para changes próprias; B manter o CRUD genérico do pacote e acrescentar detalhe/PDF/Excel; C só o CRUD do pacote.

### 033-emergencies-emergencies — exclusão física que o legado não tem na web
- Tipo: exclusao
- Impacto: alto
- Evidencia: list.html/detail.html sem ação de excluir; status ELIMINATED ("Eliminada") no modelo; RK-04bf061c2527 fecha `finish_time` ao passar para OFF/ELIMINATED; api.py `DestroyModelOwnerMixin` (DELETE só pelo `user_created`, senão 401) existe apenas na API móvel; `company` é `on_delete=PROTECT`.
- Pacote diz: botão Eliminar com confirmação apagando de `emergencies_emergency`.
- Legado faz: na web, "excluir" = mudar estado para Eliminada; DELETE físico só na API, só pelo autor.
- Correcao: tirar a exclusão física da tela; status Eliminada como forma de retirar; DELETE físico apenas na API móvel restrito ao criador (se a API móvel entrar no build).
- Decisao? sim: A (recomendada) sem exclusão física na web, retirar via status Eliminada; DELETE só na API pelo criador; B exclusão física só para administrador; C exclusão como o pacote pede.

### 033-emergencies-emergencies — regras da emergência estacionadas na 001 como "sem lugar"
- Tipo: regra
- Impacto: alto
- Evidencia: getModuleRules do módulo emergencies: RK-3ebeb972384f (Corredor Vial obrigatório quando há empresa, forms.py:101), RK-e94bd5dbd6d7 (Zona/Bloque obrigatório quando há empresa, forms.py:104), RK-290699b827e7 (Latitud y longitud obligatorias, serializers.py:66), RK-1076a72b3148 (La compañía es obligatoria, serializers.py:71), RK-4849c09b7399 (fora da zona de cobertura da empresa: `company.zone.mpoly.contains(point)`, serializers.py:81).
- Pacote diz: 001 proposal "Pendientes — reglas sin lugar en este build ... el modelo `forms`/`serializers` no está en este build".
- Legado faz: são validações da criação/edição de emergência (form web e API).
- Correcao: mover as 5 RK para requisitos da 033 (e do formulário público/API quando existirem). Remover da lista "sin lugar" da 001.
- Decisao? não. Observação: RK-4849c09b7399 exige teste de ponto-em-polígono — ver A-G4-12 (GIS em sqlite).

### 033-emergencies-emergencies — RK-8b3dd1d75dd7/RK-d04b67ef7764: no legado a busca de endereço nunca retorna dados
- Tipo: regra
- Impacto: médio
- Evidencia: emergencies/utils.py `get_location_by_coords` faz o GET no Nominatim mas não tem `return location_data` (retorna None sempre); models.py `location_details` só grava cache se houver dado; views.emergencies_edit chama o Nominatim direto para exibir.
- Pacote diz: "CONFIRMAR" derivar `locationName` de `location_details['display_name']`.
- Legado faz: com o bug, `location_name` só fica preenchido quando quem cria envia o valor; `location_details_cache` nunca é preenchido pela função. A tela de edição busca o endereço no Nominatim só para mostrar.
- Correcao: registrar o comportamento real na 033; decidir.
- Decisao? sim: A (recomendada, comportamento comprovado do legado) não derivar `locationName` no salvar; mostrar endereço do Nominatim só na edição/detalhe, sem gravar; B implementar a intenção (reverse geocoding grava `locationName` e cache); C omitir Nominatim.

### 033-emergencies-emergencies — RK-fd54dfa4286d / RK-9436ff29d1cb: regra de notificação precisa do detalhe
- Tipo: regra
- Impacto: alto
- Evidencia: models.py pre_save `check_field_changes` com `settings.FIELDS_OF_INTEREST = {status, emergency_level, emergency_type, description}`; post_save `send_notifications_all_company_user`; `should_send_notification` (no máximo 1 a cada 5 min por emergência via `last_notification_sent`); `get_notification_users` (usuários da empresa com `send_notifications=True`, excluindo o criador quando é criação); tipo: created / reactivated (ON) / deactivated (OFF) / deleted (ELIMINATED) / updated; cria `notifications2.Notification(title=tipo.name, body=description, data={alertType, alertId, latitude, longitude, start_time "%m/%d/%Y, %H:%M:%S", finish_time, status, icon, type, click_action})` e adiciona destinatários.
- Pacote diz: NEEDS REVIEW, sem o conteúdo.
- Legado faz: o descrito acima.
- Correcao: escrever o requisito completo na 033 com cenários (criar, mudar status, mudar campo fora da lista não notifica, janela de 5 min). Depende da change de notifications2 (Notification + recipients), hoje "referência" na 001.
- Decisao? não.

### 033-emergencies-emergencies — RK-f4a9b8365670 é outra regra (avatar), agrupada errado
- Tipo: regra
- Impacto: baixo
- Evidencia: getModuleRules: RK-f4a9b8365670 = "Update avatar on image save" (post_save Emergency -> `generate_avatar(save=False)`: miniatura 100x100 JPEG da primeira imagem, grava `avatar_url`).
- Pacote diz: RK-9436ff29d1cb e RK-f4a9b8365670 juntas como "Send notifications all company user".
- Legado faz: são duas regras distintas. Observação: com `save=False` o avatar calculado no post_save não é persistido nesse ponto (só se outro save ocorrer).
- Correcao: separar em dois requisitos; avatar gerado a partir da primeira imagem.
- Decisao? não.

### 032-emergencies-images — tela de imagens é back-office do admin; upload real é pela emergência
- Tipo: tela
- Impacto: médio
- Evidencia: emergencies/admin.py `ImageAdmin` (list_display id, name, image, register_date, thumbnail_preview; readonly image_preview); api.py `ImageViewSet` só `POST /api/emergencies/images/<emergency_id>/` (multipart image + name, user_created = usuário logado) e `DELETE`; views.py `EmergencyPublicCreateView` cria Image para cada arquivo enviado.
- Pacote diz: CRUD completo `/emergencies_images` com campos width, height, thumbnail, modelId, userCreatedId editáveis.
- Legado faz: imagem é anexada a uma emergência; `thumbnail`, `width`, `height`, `register_date`, `user_created` são calculados (read-only no serializer). Ao salvar: redimensiona se > 2 MB (lado maior 2048, JPEG 90, corrige rotação EXIF) e gera miniatura 300x300 (flags RESIZE_IMAGE_ENABLED / GENERATE_THUMBNAIL_ENABLED). Ordem `-id`. Rótulos: Nombre, Imagen, Thumbnail, Por defecto, Fecha de Registro, Subido por.
- Correcao: 032 vira "imagens da emergência": upload múltiplo e galeria dentro da emergência, exclusão; sem formulário com width/height/thumbnail/userCreated. Colunas `image` e `registerDate` têm origem (arquivo enviado; auto_now_add) — fechar as Open Questions.
- Decisao? não (é o legado); ordem: 032 depois da 033.

### 032-emergencies-images — RK-339f49ce3eaf: o que dispara
- Tipo: regra
- Impacto: médio
- Evidencia: models.py:628 post_save Image: se a imagem é de emergência chama `send_image_update_notification(created)` -> `send_notification(exclude_creator=created, 'updated')` (mesma janela de 5 min); se for de activity não faz nada.
- Pacote diz: NEEDS REVIEW sem conteúdo.
- Correcao: requisito "anexar imagem notifica usuários da empresa com tipo updated, respeitando a janela de 5 min".
- Decisao? não.

### 001-project-foundation — locale errado: legado é es-CO / America/Bogota
- Tipo: modelo
- Impacto: médio
- Evidencia: settings/common.py `LANGUAGE_CODE = 'es-co'`, `TIME_ZONE = 'America/Bogota'`, `USE_TZ = True`; dados colombianos (DANE, MAGNA-SIRGAS, SNGRD, peso COP).
- Pacote diz: locale es-MX, moeda "COL".
- Legado faz: es-CO; nenhum campo monetário no domínio verificado neste grupo (spilled_amount é quantidade, não dinheiro). "COL" não é código ISO (o peso colombiano é COP).
- Correcao: a config.yaml é diretiva do autor ("es-MX ... COL"), que vence. Registrar como divergência; usar fuso America/Bogota para exibir datas (o pacote não define fuso).
- Decisao? sim: A (recomendada) manter es-MX e "COL" por serem diretiva do autor, e fixar fuso America/Bogota (fato do legado, não conflita); B trocar para es-CO/COP; C manter tudo como o pacote e usar UTC.

### 001-project-foundation — falta autenticação: login web só para administradores de empresa + JWT da API
- Tipo: lacuna
- Impacto: alto
- Evidencia: users/views.py `login`: autentica e recusa quem não é `is_company_admin` ("No tienes acceso a esta sección." RK-44f00407de5a; "Usuario o contraseña inválidos." RK-ec0f561f4dbd); `logout`; todas as views web com `@login_required`; `LOGIN_URL='main-login'` (`/auth/`); `register` só renderiza template; REST com JWT (simplejwt; access 5 min/refresh 1 dia em common, 1 h/5 dias em production, rotação e blacklist) em `/api/main/login|refresh|logout|current|register|user/<username>`; senhas Argon2.
- Pacote diz: nenhuma tela de login, nenhum requisito de acesso; RKs de login e de serializers de auth (RK-92b568055324, RK-d86c9b8f4409, RK-cadf2748d6bb, RK-5981af974822, RK-d4ed04e09be7, RK-e67e9b592d44, RK-b4230d8bfe1d) "sin lugar".
- Correcao: incluir na 001 (ou change nova logo após users) login/logout web restrito a administradores de empresa, sessão, proteção de todas as rotas. As RK de serializers de auth vão para a change da API móvel.
- Decisao? sim: A (recomendada) change nova "autenticacao" logo depois de 028-users (precisa da tabela users) com login web, guarda de rotas e RKs RK-44f00407de5a/RK-ec0f561f4dbd; API JWT na change da API móvel; B tudo na 001 com tabela de usuário mínima; C sem login (inseguro).

### 001-project-foundation — navegação inventada: o legado tem 4 itens por empresa, não 32 entidades
- Tipo: tela
- Impacto: alto
- Evidencia: main/templates/includes/sidebar.html.
- Pacote diz: um item por entidade (32 itens com nomes técnicos).
- Legado faz: sidebar com logo/cores da empresa selecionada (`sidebar_background`, `text_color`, `logo`), seletor de empresa (POST `select-company`, empresas do usuário), itens: Dashboard, Geovisor, "{event_name}s" (ou Emergencias) -> lista, Registrar (abre `/public/<slug>/` em nova aba, só se `allow_create_emergencies_by_web`). Itens "Reportes" e "Products" estão ocultos (`d-none`, placeholders). Menu do usuário: Configuración e Perfil (links "#", sem tela), Salir. Cadastros de apoio (países, cidades, mapas, empresas, categorias, usuários, PECS, notificações...) só existem no Django admin `/admin/`.
- Correcao: navegação do app = Dashboard, Geovisor, Emergencias (rótulo por empresa), Registrar; seletor de empresa; um grupo "Administración" para os cadastros que no legado vivem no admin.
- Decisao? sim: A (recomendada) menu do legado + grupo "Administración" com os cadastros do Django admin, só para superusuário/staff; B menu plano por entidade como o pacote; C só o menu do legado, sem os cadastros.

### 001-project-foundation — empresa selecionada na sessão filtra tudo (multiempresa)
- Tipo: regra
- Impacto: alto
- Evidencia: main/context_processors.py `companies_info` (empresa da sessão `selected_company_id` ou a primeira do usuário; lista de empresas do usuário; centro do mapa = centróide da zona da empresa ou DEFAULT_LATITUDE 4.145152 / DEFAULT_LONGITUDE -73.613312 / zoom 6; cache 15 min); main/middleware.py `SetCompanySessionMiddleware` (rota `/public/<slug>/<id>` grava empresa na sessão); views de dashboard, geovisor e emergências filtram por essa empresa.
- Pacote diz: nada; listas globais sem filtro.
- Correcao: requisito de app-shell: "empresa ativa" por usuário, seletor no menu, toda tela operacional filtrada por ela. Depende de 017 e 028.
- Decisao? não.

### 001-project-foundation — tabelas "de referência" erradas (relações e entidade real)
- Tipo: modelo
- Impacto: alto
- Evidencia: (do grupo emergencies) `emergencies_multiimage` é o pai de Emergency/Activity; `notifications2_notification`/`_recipients` são escritos pela emergência a cada alteração; README/001 lista M2M (`*_assigned_to`, `companies_company_*`, `users_user_companies`, `*_recipients`) e entidades com regra (`activities_task` com RK-2b01ba833c67/RK-191d17fe1aa3).
- Pacote diz: 16 tabelas de referência com API só leitura, criadas na 001 antes das tabelas que referenciam.
- Legado faz: M2M são relações editadas no formulário da entidade dona; `activities_task`, `notifications2_notification`, `companies_excelcolumnconfig` são entidades com escrita.
- Correcao: tirar as 16 da 001; cada M2M vai na change da entidade dona; entidades reais ganham change ou entram na da entidade pai (detalhe nos relatórios dos outros grupos).
- Decisao? não (objetivo).

### 001-project-foundation — GIS: o legado é PostGIS; o pacote usa sqlite com geometria como String
- Tipo: modelo
- Impacto: alto
- Evidencia: settings `django.contrib.gis`, `rest_framework_gis`; production.py engine `postgis`; docker-compose `postgis/postgis:11-3.2`; serializers.py RK-4849c09b7399 `zone.mpoly.contains(Point(lon, lat))`; context_processors `zone_centroid`; geovisor serializa zonas e linhas.
- Pacote diz: stack sqlite (diretiva do autor); `mpoly String`, `point String`, `line String`.
- Correcao: manter sqlite (diretiva) e guardar geometria como GeoJSON em texto; ponto-em-polígono e centróide calculados na aplicação (ex.: biblioteca JS de geometria). Registrar que não há índice espacial.
- Decisao? sim: A (recomendada, respeita diretiva) sqlite + GeoJSON em texto + cálculo na aplicação; B SpatiaLite; C trocar para PostGIS (contraria a diretiva).

### 034-deployment — serviço "db sqlite" e frontend/back separados não fazem sentido
- Tipo: modelo
- Impacto: médio
- Evidencia: 034 proposal: "frontend (`web`), backend (`api`), base de datos (`db`, sqlite)", portas 3000 e 5000; stack da config: frontend e backend ambos nextjs.
- Pacote diz: três serviços.
- Legado faz: docker-compose com app Django (8000), celery worker, rabbitmq, postgis, redis; Procfile `gunicorn` + `celery --beat` (app "pqrs", nome errado); celery.py só tem `debug_task` — nenhuma tarefa real verificada neste grupo.
- Correcao: um serviço Next.js (front+API no mesmo processo) com sqlite em volume nomado montado no container; sem serviço `db`. Sem celery/rabbitmq/redis (cache do legado substituível). Falta `design.md` na 034 — criar na Preparar.
- Decisao? sim: A (recomendada) um serviço `app` Next.js + volume do sqlite + volume de uploads (`media`: imagens, planos magnéticos, mapas estáticos); B dois serviços web/api; C como o pacote.

### 034-deployment — arquivos enviados precisam de volume persistente
- Tipo: lacuna
- Impacto: médio
- Evidencia: `MEDIA_ROOT` com imagens de emergência, miniaturas, avatares, `magnetic_plans/`, `maps/<id>_map.png` (mapa estático Mapbox baixado e cacheado em disco).
- Pacote diz: só volume do banco.
- Correcao: volume de uploads no compose e variável de caminho no `.env.example`.
- Decisao? não.

### Transversal — segredo do Mapbox fixo no template do legado
- Tipo: regra
- Impacto: médio
- Evidencia: emergencies/templates/emergencies/detail.html contém token `pk.` do Mapbox literal no JS; settings usa `MAPBOX_TOKEN` por segredo.
- Correcao: no app novo, token do Mapbox só por variável de ambiente (`MAPBOX_TOKEN`, `MAPBOX_API_URL`); nunca copiar o token do legado.
- Decisao? não.

## Rotas do legado (asi-backend/urls.py + includes) e cobertura

| Rota | O que é | Change hoje |
|---|---|---|
| `/` | Dashboard (filtros tipo, Bloque, datas; contagens por nível, estado, fonte, tipo %, por mês, por corredor %; últimas 5) | nenhuma |
| `/geo-viewer/` | Geovisor: emergências ON com marcador por tipo, zonas e linhas da empresa com `display_in_map` | nenhuma |
| `/public/<slug>/` | Seletor público de tipo de emergência da empresa | nenhuma |
| `/public/<slug>/<id>` | Formulário público de criação (PublicEmergencyForm) | nenhuma |
| `/detail/<id>/` e `/emergencies/public/<pk>` | Confirmação/detalhe público (só se empresa permite web) | nenhuma |
| `/register_device/`, `/send_push_notification/` | Endpoints de teste FCM, `csrf_exempt`, sem login | nenhuma (sugestão: não reproduzir) |
| `/auth/`, `/auth/logout/`, `/auth/register/` | Login web, logout, registro (só template) | nenhuma |
| `/accounts/...` | Views padrão de auth do Django (reset de senha etc.) | nenhuma |
| `/companies/...` | inclui `select-company` (seletor do menu) e outras — ver grupo companies | parcial |
| `/maps/...` | ver grupo maps | parcial |
| `/emergencies/` | Lista | 033 (como CRUD genérico) |
| `/emergencies/json/` | Lista filtrada JSON | nenhuma |
| `/emergencies/excel/` | Export Excel | nenhuma |
| `/emergencies/detail/<id>/` | Detalhe com mapa e galeria | nenhuma |
| `/emergencies/edit/<id>/` | Edição (form pequeno ou completo) | 033 parcial |
| `/emergencies/pdf/<pk>/` | Relatório PDF | nenhuma |
| `/emergencies/create/<slug>/` | Criação pública (mesma view) | nenhuma |
| `/page/...` | Páginas PECS públicas — ver grupo pecs | 024–026 parcial |
| `/admin/` | Django admin (cadastros de apoio) | changes 002–031 como CRUD |
| `/tinymce/` | editor rico (PECS) | nenhuma |
| `/documentation/schema/`, `/documentation/api/` | OpenAPI/Swagger | nenhuma |
| `/api/main/configurations/` | GET público (AllowAny) | 002 parcial |
| `/api/main/emergencies/` | tipos de emergência GET público | 003 parcial |
| `/api/main/devices/android|ios|unlink-*` | registro push | 027 parcial |
| `/api/main/login|refresh|logout|current|register|user/<username>/` | auth JWT e perfil (só o próprio usuário edita/exclui a si) | nenhuma |
| `/api/emergencies/` (+`last/`) | CRUD móvel filtrado por empresas do usuário e status ON; DELETE só autor | nenhuma |
| `/api/emergencies/images/<emergency_id>/` | upload de imagem | nenhuma |
| `/api/companies/`, `/api/pec/`, `/api/company/` (activities), `/api/notifications/`, `/api/notifications2/`, `/api/user/notes/`, `/api/zones/`, `/api/maps/` | API móvel por app — ver outros grupos | nenhuma como API móvel |

Menu (sidebar.html): Dashboard (sem change), Geovisor (sem change), Emergencias/"{event_name}s" (033), Registrar (sem change), seletor de empresa (sem change), Salir (sem change); Configuración/Perfil são links vazios; Reportes/Products ocultos.

## Lacunas sem change

- L-G4-01 Formulário público de reporte por empresa: `/public/<slug>/` (seletor com tipos `emergencies_allowed`) -> `/public/<slug>/<tipo>` (PublicEmergencyForm: fecha/hora, lat, long, fuente, tipo, Bloque (zonas `is_block`), Corredor Vial (obrigatório), tipo de especie -> especie, descrição, várias imagens; empresa `active` e `allow_create_emergencies_by_web`, senão 404; usuário criador = `PUBLIC_DEFAULT_USERNAME` "desconocido"; resposta JSON para XHR) -> confirmação pública `/emergencies/public/<pk>`. PWA "Parex Fauna" com escopo `/public/parex-fauna/`. Evidência: main/urls.py, emergencies/views.py, forms.py, settings PWA. Change proposta: `emergencies-public-report`, depois de 033 e 032; depende de 017, 019, 010, 007, 028.
- L-G4-02 Dashboard: `/` (evidência main/views.py `dashboard`). Change proposta: `dashboard`, depois de 033.
- L-G4-03 Geovisor: `/geo-viewer/` (main/views.py `geo_viewer`, MapEmergencySerializer com `marker_url`/`default_marker_url` do tipo, LineMap/ZoneMap com `display_in_map`). Change proposta: `geo-viewer`, depois de 033, 007, 009.
- L-G4-04 Relatórios da emergência: Excel (configurável por empresa), PDF e detalhe. Pode entrar na 033 (decisão acima) ou change `emergencies-reports` depois de 033 e 021.
- L-G4-05 Autenticação e empresa ativa (login web só admin de empresa, logout, seletor de empresa, filtro por empresa). Change proposta: `auth-and-company-context`, depois de 017 e 028, antes de 033.
- L-G4-06 API móvel (JWT, /api/main/*, /api/emergencies/*, upload de imagens, devices). O app Flutter (`click_action: FLUTTER_NOTIFICATION_ACTION`) consome essa API. Change proposta: `mobile-api` depois de todas as entidades; ou registrar fora de escopo. Precisa decisão: A (recomendada) incluir change `mobile-api` reproduzindo os endpoints usados pelo app, pois o legado é o backend do app; B fora de escopo com registro.
- L-G4-07 Envio de push (notifications2 Notification -> FCM/APNS). Ver relatório do grupo notifications; a emergência depende dele.
- L-G4-08 Documentação OpenAPI (`/documentation/api/`). Sugestão, baixa prioridade.
