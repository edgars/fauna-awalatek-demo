# Conferir — grupo 3: changes 022 a 031 (notifications, notifications2, pecs, users, zones)

Fontes lidas pelo MCP (getSourceFile): notifications/{models,admin,api,urls,utils}.py,
notifications2/{models,admin,api,urls,views,serializer}.py, users/{models,admin,api,urls,views,
signals,serializers,apps}.py, users/templates/users/register.html, pecs/{models,admin,api,urls,
views,serializers}.py, zones/{models,admin,api,urls,serializers}.py, asi-backend/settings/common.py,
asi-backend/urls.py, main/{urls,api,middleware}.py. Regras: getModuleRules dos 5 modulos.
getErModel(nameFilter=zone).

## Dependencias

- 028-users-users -> depende de: 001; usa `companies.Company` (M2M `companies`) -> 017. Mas TODO o resto depende de User (user_created em contacts, notes, devices, activities, emergencies; recipients das notificacoes; login). Ordem recomendada: tabela/modelo User + login na fundacao (ou change de autenticacao logo apos 001), e a tela de usuarios (028) logo apos 017-companies-companies (ver A3-01).
- 029-users-notes -> depende de: 028 (user_created FK CASCADE).
- 027-notifications2-devices -> depende de: 028 (user_created FK CASCADE).
- 023-notifications-notifications -> depende de: 028 (M2M recipients -> User).
- 022-notifications-notificationlogs -> depende de: nenhuma tabela (notification_id e IntegerField solto, sem FK); logicamente apos 023.
- nova change notifications2 (Notification2 + NotificationLog2, ver lacunas) -> depende de: 028, 027.
- 024-pecs-pages -> depende de: 017 (company FK CASCADE).
- 025-pecs-menus -> depende de: 017 (company FK CASCADE).
- 026-pecs-menuitems -> depende de: 024 (page FK SET_NULL), 025 (menu FK SET_NULL), autorreferencia parent.
- 030-zones-zones -> depende de: nenhuma (tabela isolada, nenhuma FK aponta para zones_zone; confirmado em getErModel).
- 031-zones-contacts -> depende de: 017 (company FK CASCADE), 028 (user_created FK CASCADE).
- Sinal RK-523ee63a032a (users/signals.py) cria Notification de notifications2 ao associar usuario a empresa -> 028 precisa que notifications2_notification exista antes, ou a regra vai para a change de notifications2 (ver A3-04).

Ordem minima do grupo: 017 -> 028 -> 027 -> notifications2 (nova) -> 029, 031, 024, 025 -> 026; 030 livre; 022/023 apos 028.

## Achados

### 001/028 — Nao ha autenticacao nem perfil de acesso em change nenhuma
- Tipo: lacuna
- Impacto: alto
- Evidencia: settings/common.py `AUTH_USER_MODEL = 'users.user'`, `LOGIN_URL='main-login'`, REST_FRAMEWORK default `JWTAuthentication` + `IsAuthenticated`, SIMPLE_JWT (access 5 min, refresh 1 dia, rotate + blacklist); users/views.py:10-24 login web; users/urls.py (`/auth/`, `/auth/logout/`, `/auth/register/`); main/urls.py apiurls `login/`, `refresh/`, `logout/`, `current/`, `register/`, `user/<username>/`; main/api.py TokenObtainAPIView, LogoutAPIView (blacklist), RegisterAPIView, CurrentUserAPIView, UserDetailAPIView; RK-44f00407de5a, RK-ec0f561f4dbd (users/views.py:17,23).
- Pacote diz: 001 proposal.md:57-58 lista RK-44f00407de5a e RK-ec0f561f4dbd como "el modelo `views` no está en este build"; nenhuma change tem login, sessao, logout nem controle de acesso; 028 trata User como CRUD comum.
- Legado faz: login web por email+senha (USERNAME_FIELD='email'; o form posta `username` mas autentica pelo campo email) so aceita quem esta no grupo "Administrador de Empresa" (`COMPANY_ADMIN_GROUPS`, `is_company_admin`), senao "No tienes acceso a esta sección." (RK-44f00407de5a); credencial errada "Usuario o contraseña inválidos." (RK-ec0f561f4dbd); logout volta ao login; todas as telas web exigem login. Admin Django exige is_staff. API movel: JWT obter/refresh/logout-blacklist, registro publico de usuario (email unico -> 409, username gerado), usuario atual, ver usuario por username, editar so a si mesmo (first_name, last_name, avatar), excluir so a si mesmo.
- Correcao: criar change nova `auth-and-access` logo apos 001 (antes de qualquer change com user_created) com: tabela User completa (ver A3-02), grupos (`auth_group`, `users_user_groups`) com o grupo "Administrador de Empresa" e "admin" semeados, login/logout web com RK-44f00407de5a e RK-ec0f561f4dbd, guarda de rota para todas as telas, hash de senha. API movel (JWT etc.) pode ir para a mesma change ou para change propria de API movel; o restante de 028 (tela de usuarios) fica apos 017.
- Decisao? sim: A (recomendada, legado comprovado) — so "Administrador de Empresa" entra no app web, como o legado; B — qualquer usuario ativo entra; C — is_staff entra. Segunda decisao: superusuario/is_staff (admin Django) tem acesso a tudo? A: tratar `is_superuser` como acesso total as telas de cadastro que no legado so existiam no /admin (pois o pacote transformou admin em telas); B: so grupo.

### 028-users-users — Modelo de usuario incompleto e campos tratados errado
- Tipo: modelo
- Impacto: alto
- Evidencia: users/models.py:9-31,52-56; users/admin.py:7-32; RK-41e4971eabe4, RK-d7e39dcc3424.
- Pacote diz: tela com username (obrigatorio), firstName, lastName, email, companies como `input` obrigatorio, lastLogin, dateJoined (obrigatorio), sendNotifications, isActive, isStaff, isSuperuser, created, modified. Sem avatar, sem password, sem groups, sem user_permissions. RK-41e4971eabe4 (email unico) so citado na 001 como "fuera del build". Spec de RK-d7e39dcc3424 diz "efecto a confirmar".
- Legado faz: AbstractUser + email EmailField unique (msg "A user with that email already exists.") e e o login (USERNAME_FIELD), REQUIRED_FIELDS username, first_name; created auto_now_add, modified auto_now (read-only); avatar ImageField upload `users/` opcional; companies M2M -> companies.Company (sem blank: obrigatorio no form) related_name users; send_notifications default True. Ordenacao ['-created','-modified']. Admin: list_display email, username, first_name, last_name, is_staff; list_filter is_staff, created, modified; fieldsets: (username, password) / Personal info (first_name,last_name,email) / Compañias (companies, send_notifications) / Permissions (is_active,is_staff,is_superuser,groups,user_permissions) / Important dates (created, modified, last_login, date_joined); filter_horizontal groups, user_permissions, companies. RK-d7e39dcc3424 exato: so na criacao, username = parte local do email; enquanto existir, acrescenta um digito aleatorio 0-9 (ex.: `ana@x.co` -> `ana`, se existir -> `ana7`, se existir -> `ana73`). first_name/last_name blank permitido (AbstractUser) apesar de REQUIRED_FIELDS. Rotulos: "Correo Electrónico", "Fecha de creación", "Fecha de la última modificación", "Imagen", "Compañías", "Enviar notificaciones"; verbose "Usuario/Usuarios".
- Correcao: design.md de 028: email obrigatorio e unico (RK-41e4971eabe4 entra como requirement da 028); username nao editavel na criacao (derivado, RK-d7e39dcc3424 com o algoritmo acima, remover "a confirmar"); companies = multiselect de CompaniesCompany obrigatorio; incluir avatar (upload imagem, opcional), groups (multiselect), password (definir na criacao e trocar em acao separada, nunca exibido, hash); dateJoined e lastLogin somente leitura (default agora); created/modified somente leitura; lista com email, username, first_name, last_name, is_staff e filtros is_staff, created, modified; rotulos em espanhol. user_permissions: registrar como fora de escopo (permissao fina do admin Django) — ver decisao.
- Decisao? sim (user_permissions): A — fora de escopo, controle so por grupos + is_staff/is_superuser (menor mudanca, o app web do legado so olha grupos); B — replicar permissoes por modelo do Django.

### 028-users-users — Sinal de notificacao ao associar empresa sem change
- Tipo: regra
- Impacto: medio
- Evidencia: users/signals.py:9-36 (registrado em users/apps.py ready); RK-523ee63a032a.
- Pacote diz: 001 proposal.md:56 "el modelo `signals` no está en este build".
- Legado faz: quando empresas sao adicionadas a um usuario (lado User, `post_add`, nao reverse), para cada empresa cria uma Notification de notifications2 com title "Nuevo usuario asignado a {empresa}", body "El usuario {email} ha sido asignado a la compañía {empresa}.", data {alertType:'Company Assignment', alertId, user_email, company_name, icon:'icon_user', status:'added', type:'assigned_company', click_action:'FLUTTER_NOTIFICATION_ACTION'} e adiciona o proprio usuario como destinatario (o que dispara o push, RK-0d3dbce2d83f). Erro so vai para log.
- Correcao: requirement com RK-523ee63a032a na change de notifications2 nova (ou na 028, se ela vier depois de notifications2). Recomendo colocar na change de notifications2, que vem depois de 028.

### 022/023 — App `notifications` (v1) nao tem tela no legado; telas inventadas
- Tipo: tela / exclusao
- Impacto: alto
- Evidencia: notifications/admin.py inteiro comentado (linhas 1-49); notifications/urls.py so registra `items` (NotificationViewSet list/retrieve); main/api.py UserDevicesViewSet usa GCMDevice/APNSDevice (django-push-notifications) e main/urls.py `devices/`.
- Pacote diz: 022 CRUD completo de NotificationLog (criar/editar/excluir), 023 CRUD completo de Notification.
- Legado faz: nenhuma tela para Notification v1 nem NotificationLog v1 (admin desativado). So API movel autenticada: `GET /api/notifications/items/` e `/items/{id}` com as notificacoes do usuario (recipients=usuario OU send_to_all). O envio v1 usa dispositivos GCM/APNS do django-push-notifications (tabelas `push_notifications_gcmdevice`/`apnsdevice`, fora do pacote). O admin comentado mostra que, quando existiu, o log era somente leitura (has_add_permission False, readonly todos os campos).
- Correcao: 022 e 023 viram changes de API de leitura (sem telas, sem POST/PUT/DELETE): 023 = endpoint list/retrieve filtrado pelo usuario + tabela notifications_notification (com created_at, ver abaixo) + M2M recipients; 022 = so tabela/log gravado pelo envio. Ver decisao sobre manter o envio v1.
- Decisao? sim: A (recomendada) — manter v1 so como API de leitura para o app movel e as tabelas, sem envio push (o legado nao tem como criar Notification v1 pela UI; o envio ativo e o v2/FCM); B — fundir v1 em v2 (uma so tabela de notificacoes) ; C — replicar v1 inteiro com envio GCM/APNS.

### 023-notifications-notifications — Campos e regras errados
- Tipo: modelo / regra
- Impacto: medio
- Evidencia: notifications/models.py:31-45,97-108; utils.py:7-17; RK-5d093963c272, RK-f18cbc2a94e7, RK-0a18492a61a5.
- Pacote diz: tela com title, recipients (`input`), sendToAll; sem description, extra, created_at. Spec aplica RK-5d093963c272 e RK-0a18492a61a5 juntos; RK-f18cbc2a94e7 dado como fora do build. Fundacao: tabela sem `created_at`.
- Legado faz: title CharField 128 "Título"; description TextField "Descripción" obrigatorio; extra JSON opcional "Extra data"; created_at auto_now_add "Fecha de creación"; send_to_all "¿Enviar a todos?" default False; recipients M2M User "Usuarios" blank; ordering -created_at. RK-0a18492a61a5 pertence a notifications2 (models.py:111), nao a v1.
- Correcao: incluir description, extra, created_at no modelo (001 design e 023); recipients = M2M para User; remover RK-0a18492a61a5 da 023 (vai para a change de notifications2); RK-5d093963c272 e RK-f18cbc2a94e7 conforme decisao do achado anterior (opcao A: registrar como nao implementadas, com motivo).

### 022-notifications-notificationlogs — Tipos e tela errados
- Tipo: modelo / tela
- Impacto: baixo
- Evidencia: notifications/models.py:16-28.
- Pacote diz: campos editaveis service, parameters, error, success, isTest; message/notificationId/timestamp read-only nao obrigatorios.
- Legado faz: timestamp auto_now_add, success default True, is_test default False, service CharField 255, parameters TextField blank, message CharField 255 obrigatorio, notification_id IntegerField (sem FK), error TextField blank; ordering -timestamp; verbose "Log de Notificacion".
- Correcao: tudo somente leitura (gravado pelo sistema); sem criar/editar/excluir; ver decisao A do achado de v1.

### 027-notifications2-devices — Regras de API movel faltando
- Tipo: regra / tela
- Impacto: medio
- Evidencia: notifications2/models.py:24-30; admin.py:6 (`admin.site.register(Device)` padrao); api.py:17-63; serializer.py:5-13; RK-303a992b05a7.
- Pacote diz: CRUD com userCreatedId lookup, deviceToken, deviceType (input livre).
- Legado faz: admin padrao (CRUD completo, rotulos crus). device_token CharField 200 unique (RK-303a992b05a7), device_type CharField 20 (no codigo o valor 'android' manda pelo grupo android, qualquer outro e tratado como iOS — models.py:66-70). API: `POST /api/notifications2/device/` registra com user_created = usuario atual (HiddenField CurrentUserDefault); `POST /api/notifications2/unlink-device/` apaga por device_token (404 "El dispositivo no existe"). Ambas com AllowAny, mas o registro exige usuario (CurrentUserDefault) — anonimo quebra.
- Correcao: 027 inclui os dois endpoints da API movel; registro exige usuario autenticado (o legado declara AllowAny mas depende do usuario; recomendo exigir autenticacao — ver decisao); device_type como select android/ios; maxLength 200/20.
- Decisao? sim: A (recomendada, seguranca dos dados) — register exige JWT, unlink aceita token do dispositivo sem login (como legado, permite deslogar e limpar); B — os dois AllowAny como o legado; C — os dois autenticados.

### 029-users-notes — API e tela divergentes
- Tipo: tela / regra
- Impacto: medio
- Evidencia: users/models.py:73-84; users/admin.py:35-40; users/api.py:7-14; users/serializers.py.
- Pacote diz: CRUD com title, body (`input`), userCreatedId lookup obrigatorio.
- Legado faz: title CharField 200 "Título", body TextField "Contenido" (textarea), register_date auto_now_add "Fecha de Registro", user_created = usuario atual (HiddenField; nao escolhido). Admin: list_display title, body, register_date, user_created; search title, body, user_created__email; list_filter register_date, user_created; date_hierarchy register_date. API movel `/api/user/notes/`: listar so as notas do proprio usuario (order -id), criar, excluir; sem editar.
- Correcao: userCreatedId sai do formulario e e preenchido pela sessao; body textarea; registerDate coluna da lista somente leitura; filtros/busca como admin; incluir API movel (list/create/delete escopo do usuario).

### 030-zones-zones — Detalhes de modelo
- Tipo: modelo / regra
- Impacto: baixo
- Evidencia: zones/models.py:7-14; RK-7027b13485ca; getErModel (nenhuma FK para zones_zone).
- Pacote diz: name opcional; RK-7027b13485ca dado como fora do build (001 proposal.md:59).
- Legado faz: name CharField 50 null/blank, unique_together ["name"] (unico). Admin padrao CRUD. Tabela isolada, sem uso por outra tabela/API.
- Correcao: incluir RK-7027b13485ca (nome unico) e maxLength 50 na 030. Tabela pode ir para qualquer ponto do Loop.

### 031-zones-contacts — user_created escolhido na tela e API sem escopo
- Tipo: regra / tela
- Impacto: medio
- Evidencia: zones/models.py:17-35; zones/admin.py:9-16; zones/api.py:9-17; zones/serializers.py.
- Pacote diz: userCreatedId lookup obrigatorio no formulario; companyId lookup.
- Legado faz: admin `save_model` grava `user_created = request.user` (a cada salvar, inclusive edicao); list_display id, first_name, last_name, email, phone, is_active com list_editable (edicao na propria lista); is_active default False ("Activo"); rotulos "Nombres", "Apellidos", "Email", "Teléfono" (max 20), "Dirección", "Descripción", "Subido por". API movel `GET /api/zones/contacts/` lista todos os contatos (comentario `TODO: Filter by company`), somente leitura.
- Correcao: userCreatedId fora do formulario, preenchido pela sessao ao salvar; rotulos em espanhol; phone max 20, nomes max 255; is_active default false; API movel de leitura. Escopo por empresa: ver decisao.
- Decisao? sim: A (recomendada, legado comprovado) — API lista todos como o legado, com TODO(review) registrado; B — filtrar pelas empresas do usuario (o TODO do legado indica a intencao; melhoria, registrar como sugestao).

### 024-pecs-pages — Campos de imagem faltando, tipos errados, pagina publica sem change
- Tipo: modelo / tela / lacuna
- Impacto: medio
- Evidencia: pecs/models.py:22-61; admin.py:18-35; views.py:7-13; urls.py (`/page/<id>/`); api.py:17-24; serializers.py PageSerializer; templates page/detail.html, detail2.html, detail3.html.
- Pacote diz: tela com title, subtitle, descriptionName, description, companyId, content/moreInformation/links/contacts como `input`, video/shakeForms como `input`, keywords, template, published. Faltam image, headerImage, mainImage, footerImage.
- Legado faz: content, more_information, links, contacts sao HTMLField (editor rico TinyMCE); video FileField, image/header_image/main_image/shake_forms/footer_image ImageField (upload `pages/{id}/`); template select com 3 opcoes ("Default Template" page/detail.html, "Snake Template" page/detail2.html, "Image Template" page/detail3.html) default Default; published default True; title 200, subtitle 255. Admin agrupa: (header_image, title, subtitle, main_image, description_name, description, company, published, template) / Contenido / Multimedia (image, video, shake_forms, footer_image) / Palabras Clave; list_display id, title, created, company; list_filter published, company; search title, content, description, keywords; date_hierarchy created; ordering -id. Pagina publica `GET /page/<id>/` renderiza a pagina com o template escolhido (sem login, 404 se nao existe; nao filtra published). API movel `GET /api/pec/page/{id}/` restrita as empresas do usuario.
- Correcao: incluir os 4 campos de imagem; campos HTML com editor rico; uploads de arquivo/imagem; template select das 3 opcoes; grupos do formulario como admin; incluir a pagina publica de leitura e a API movel com escopo por empresa (ou change propria `pecs-public-pages`).

### 025-pecs-menus — API movel do menu
- Tipo: lacuna
- Impacto: baixo
- Evidencia: pecs/models.py:64-75; admin.py:7-9; api.py:9-14; serializers.py MenuSerializer/MenuItemSerializer.
- Legado faz: name max 100, company FK; ordering name. API `GET /api/pec/menu/{company_id}/` (lookup por empresa, autenticado, sem escopo por usuario) retorna o menu com a arvore de itens (id, title, page, description, page_url absoluto de /page/<id>/, video url, menu, parent_id, tree_id, level, children recursivo).
- Correcao: incluir essa API (e na 026 o formato da arvore). Nota: o lookup por company_id com Menu nao unico por empresa quebra se a empresa tiver 2 menus (MultipleObjectsReturned) — registrar TODO(review).

### 026-pecs-menuitems — Arvore e campos
- Tipo: modelo / tela
- Impacto: medio
- Evidencia: pecs/models.py:78-112,116-120; admin.py:12-15 (DraggableMPTTAdmin); RK-00b805cd0929.
- Pacote diz: title, description, video (`input`), pageId, menuId, parentId (`input` numerico), published. Falta `link`.
- Legado faz: MPTT (lft, rght, tree_id, level) com ordem de insercao por title; link CharField 255 blank; parent = item pai (CASCADE); menu so tem efeito no item raiz (help_text); page SET_NULL; video FileField; admin em arvore arrastavel (reordenar/mover). RK-00b805cd0929: ao excluir item, apaga o arquivo de video do disco.
- Correcao: incluir link; parentId = lookup de PecsMenuitem (o proprio cadastro, excluindo o item e descendentes); video upload; menu so no item raiz; lista em arvore indentada (arrastar opcional — ver decisao); exclusao em cascata dos filhos.
- Decisao? sim: A (recomendada, menor mudanca) — lista indentada com escolha de pai, sem arrastar; B — arvore arrastavel como o admin.

### Fundacao (tabelas de referencia do grupo) — M2M tratadas como referencia e notifications2 como somente leitura
- Tipo: modelo / tela
- Impacto: alto
- Evidencia: 001 tasks.md:27-31; notifications2/admin.py:26-54; users/models.py:26.
- Pacote diz: `notifications_notification_recipients`, `notifications2_notification_recipients`, `users_user_companies` sao "tabelas de referencia" com API de leitura; `notifications2_notification` e `notifications2_notificationlog` tambem so leitura.
- Legado faz: as tres `*_recipients`/`user_companies` sao relacoes M2M editadas dentro do cadastro dono (filter_horizontal). `notifications2_notification` e a tela ativa de envio de notificacoes push (admin com form, criar envia). `notifications2_notificationlog` e tela de log somente leitura (sem adicionar).
- Correcao: remover as 5 tarefas 3.11-3.15 da 001 como "referencia"; M2M viram parte de 023/028/nova notifications2; criar change nova para notifications2 (ver lacunas).

## Lacunas sem change

- **notifications2: Notification + NotificationLog (envio push FCM)** — evidencia notifications2/models.py:33-121, admin.py:9-54, api.py:66-91, views.py (pyfcm `FCMNotification`, `settings.API_FIREBASE_KEY`); RK-0a18492a61a5, RK-0d3dbce2d83f, RK-523ee63a032a. Tela de notificacoes: title 100, body 200, data JSON, send_to_all, recipients (multiselect); fieldsets "Datos obligatorios" (title, body, data) e "Destinatarios" (send_to_all, recipients); validacao so na criacao: sem destinatario e sem "todos" -> "No has seleccionado destinatarios para esta notificación"; "todos" com destinatarios -> erro no campo recipients "Cuando una notificación se envía a todos, no puedes seleccionar clientes específicos"; depois de criada, send_to_all e recipients ficam somente leitura. Envio: ao salvar com send_to_all, ou ao editar, ou ao adicionar destinatarios -> envia push para os Devices dos destinatarios, separando android x ios, e grava NotificationLog2 (message "android: {title}"/"ios: {title}", data = resposta FCM, notification_id). Nota do legado: com send_to_all o envio pega so `recipients` (vazios) -> ninguem recebe; e os rotulos de log android/ios estao trocados (TODO(review)). Log: lista somente leitura timestamp, message, data. API movel `GET /api/notifications2/items/` e `/items/{id}`: notificacoes do usuario (recipient ou send_to_all), sem recipients no corpo. Change proposta: `notifications2-notifications`, posicao logo apos 027-notifications2-devices; depende de 028, 027. Push real fica atras de variavel de ambiente (chave Firebase), sem segredo no repo.
- **Autenticacao e acesso (web + API movel JWT)** — ver primeiro achado. Change proposta: `auth-and-access`, logo apos 001; depende de 001. Se ela criar a tabela User, a 028 fica so com a tela de administracao de usuarios, apos 017.
- **API movel de usuario** (registro publico, usuario atual, ver por username, editar/excluir a si mesmo) — main/api.py:63-170, main/urls.py. Pode entrar em `auth-and-access` ou em change `mobile-user-api` apos 028. Regras de registro: email ja existente -> 409 "Ya existe un usuario con este correo o nombre de usuario"; username gerado por RK-d7e39dcc3424. (Fora do escopo direto do grupo: o grupo `main` deve confirmar.)
- **Pagina publica PEC `/page/<id>/`** com 3 templates — pecs/views.py, templates page/detail*.html. Pode entrar na 024 ou change `pecs-public-pages` apos 026 (o template usa menu? nao verificado — templates nao lidos).
- **Pagina /auth/register/** e um HTML estatico que posta para `user-register` (API); sem logica propria. Baixa prioridade; recomendo nao replicar (registrar como fora de escopo).
- **Dispositivos v1 (GCM/APNS, django-push-notifications)** — main/api.py:173-262, main/urls.py `devices/`: tabelas de terceiros fora do pacote. Ligado a decisao A do achado v1 (nao replicar envio v1). Registrar como fora de escopo com evidencia.
