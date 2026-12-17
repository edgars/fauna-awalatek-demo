# Conferir — grupo 1: changes 002 a 011 (apps main, maps, files)

Legado lido pelo MCP (getSourceFile) em: main/models.py, main/admin.py, main/api.py, main/views.py,
main/urls.py, main/context_processors.py, main/middleware.py, main/contrib/mixings.py,
main/management/commands/import_zones.py, main/templates/includes/sidebar.html,
main/templates/main/_map.html, maps/models.py, maps/admin.py, maps/api.py, maps/load.py,
maps/forms.py, maps/urls.py, maps/views.py, maps/serializers.py, files/models.py, files/admin.py,
asi-backend/settings/common.py. Regras por getModuleRules (main, maps). Telas por getModuleScreens (main).
ER por getErModel (companies_company*).

Contexto geral: no legado TODAS estas entidades sao mantidas so pelo Django admin (back office,
staff). A interface de quem usa no dia a dia (sidebar.html) tem apenas: Dashboard, Geovisor,
Emergencias (lista) e Registrar (formulario publico). Nao existe tela web propria para nenhuma
entidade de main/maps/files.

## Dependencias

- 002-main-configurations -> depende de: 001 (nada mais). E lida por 007 (ZoneMap.is_within_zone_or_near_lines usa chaves ONLY_EMERGENCIES_WITHIN_ZONE e PROXIMITY_DISTANCE) e por emergencias.
- 003-main-emergencytypes -> depende de: 001. E alvo de FK/M2M de 017 (emergencies_allowed), 020 (incidents) e 033 (emergency).
- 004-main-countries -> depende de: 001.
- 005-main-states -> depende de: 004 (FK country).
- 006-main-cities -> depende de: 005 (FK state).
- 007-maps-zonemaps -> depende de: 017-companies-companies (FK owner -> Company, PROTECT) e 002 (configuracao de proximidade). Ciclo: companies_company.zone_id -> maps_zonemap (ER: FK companies_company -> maps_zonemap) e maps_zonemap.owner_id -> companies_company.
- 008-maps-pointmaps -> depende de: 017 (FK owner).
- 009-maps-linemaps -> depende de: 007 (FK zone) e 017 (FK owner).
- 010-maps-roads -> depende de: 009 (OneToOne line_map), 007 (FK zone, filtrado is_block=True) e 017 (FK owner).
- 011-files-videos -> depende de: 017 (FK company, CASCADE) e 028-users-users (FK user_created, CASCADE).

Ordem minima do grupo: 002, 003, 004, 005, 006 (independentes de empresa) -> 017 (companies) e 028 (users) -> 007 -> 008 -> 009 -> 010 -> 011. A ordem numerica atual (007-011 antes de 017 e 028) quebra: as migracoes de 007-011 criam FK para tabelas que ainda nao existem.

## Achados

### 007/017 — ciclo de FK entre empresa e zona nao tratado
- Tipo: dependencia
- Impacto: alto
- Evidencia: maps/models.py:33-39 (ZoneMap.owner FK companies.Company null=True PROTECT); getErModel: FK companies_company -> maps_zonemap (zone_id BIGINT nulo); context_processors.py usa company.zone / zone_centroid para centrar o mapa.
- Pacote diz: 007 vem antes de 017 e faz lookup de `ownerId` em `/api/companies_companies`, que ainda nao existe; 017 tem `zoneId` apontando para maps_zonemap.
- Legado faz: as duas FKs sao nulas, entao qualquer ordem funciona desde que uma das FKs seja criada pela change que vem depois.
- Correcao: 017 antes de 007. 017 cria companies_company SEM zone_id; 007 cria maps_zonemap com owner_id e acrescenta companies_company.zone_id (nulo, FK maps_zonemap) + o campo "Zona" no formulario de empresa. Idem M2M company.extra_zones/extra_points/extra_lines: criadas em 007/008/009, nao em 017 nem como "tabela de referencia" da fundacao.
- Decisao? sim: A (recomendada, menor mudanca e segura): 017 antes, 007 acrescenta zone_id e as M2M de mapa; B: 007 antes com owner_id sem FK, e 017 acrescenta a FK; C: juntar 007 e 017 numa change so.

### 007, 008, 009 — campo `created_at` ausente em todas as geometrias
- Tipo: modelo
- Impacto: medio
- Evidencia: maps/models.py:10 `created_at = DateTimeField(auto_now_add=True, null=True)` no abstrato ElementMap; maps/load.py usa `created_at__gte=import_start_time` para achar os registros importados.
- Pacote diz: maps_zonemap/pointmap/linemap sem created_at (fundacao design.md "MapsZonemap", "MapsPointmap", "MapsLinemap").
- Legado faz: created_at preenchido no insert, nulo permitido.
- Correcao: acrescentar `createdAt DateTime? @default(now())` nas tres tabelas; somente leitura, fora do formulario.
- Decisao? nao

### 007, 008, 009 — tipos e tamanhos herdados de ElementMap errados
- Tipo: modelo
- Impacto: medio
- Evidencia: maps/models.py:9-25
- Pacote diz: timestamp/begin/end como DateTime; name sem limite; displayInMap sem default.
- Legado faz: timestamp, begin, end sao DateField (so data); name max_length=50; altitudeMode 50; icon, snippet, tag, filename 255; description TextField; display_in_map BooleanField default False com rotulo "Mostrar en el mapa".
- Correcao: tipo data (sem hora) em timestamp/begin/end, formatado DD/MM/YYYY; maxLength nos campos de texto; displayInMap default false.
- Decisao? nao

### 007, 008, 009 — geometria tratada como texto livre ("input")
- Tipo: modelo
- Impacto: alto
- Evidencia: maps/models.py:31 mpoly MultiPolygonField, :103 point PointField, :117 line MultiLineStringField; settings common.py INSTALLED_APPS django.contrib.gis (PostGIS); maps/serializers.py devolve GeoJSON (GeoFeatureModelSerializer); maps/api.py usa contains/distance_lte.
- Pacote diz: mpoly/point/line `String` obrigatorio, componente `input`, coluna digitada pelo operador.
- Legado faz: geometria SRID 4326 que nunca e digitada; entra por importacao SHP/KMZ (admin ImportMixin) e sai como GeoJSON para o mapa Leaflet. Consultas espaciais: ponto dentro de zona, distancia de linha (PROXIMITY_DISTANCE, default 50 m), busca por raio em km.
- Correcao: guardar a geometria como GeoJSON em texto (stack sqlite fixa) e implementar as consultas espaciais em codigo (ex.: biblioteca turf); campo de geometria somente leitura no formulario (mostrar mapa), alimentado pela importacao (lacuna L-03).
- Decisao? sim: A (recomendada, respeita a stack do config.yaml): GeoJSON em texto + calculo espacial em biblioteca JS; B: SpatiaLite no sqlite; C: trocar para PostGIS (contraria a stack, nao recomendada).

### 007 — `backgroundColor` marcado como "origem desconhecida"
- Tipo: modelo
- Impacto: baixo
- Evidencia: maps/models.py:46-50 `background_color` CharField(7) default '#FFFFFF' "Color de Fondo"; maps/admin.py ZoneMapAdmin list_display/list_editable incluem background_color.
- Pacote diz: coluna obrigatoria fora do formulario, origem desconhecida (Open Questions de 007).
- Legado faz: campo editavel com default #FFFFFF, igual a border_color (default #000000).
- Correcao: remover a Open Question; backgroundColor entra no formulario (seletor de cor, default #FFFFFF); borderColor default #000000; opacity default 0.0 com ajuda "Establece la opacidad entre 0 (transparente) y 1 (opaco)." e mensagens "El valor mínimo es 0." / "El valor máximo es 1." (RK-834514cda0c0, RK-4cf67e927d9b conferidas por getModuleRules).
- Decisao? nao

### 011 — `userCreatedId` marcado como "origem desconhecida"; created/updated com origem errada
- Tipo: modelo
- Impacto: medio
- Evidencia: files/admin.py `save_model: obj.user_created = request.user`; files/models.py:22-30 created auto_now_add, updated auto_now, user_created FK users.User CASCADE verbose "Subido por".
- Pacote diz: userCreatedId origem desconhecida (Open Questions); created/updated "usuario autenticado".
- Legado faz: user_created = usuario logado a cada gravacao pelo admin; created = data/hora do insert; updated = data/hora de cada gravacao.
- Correcao: userCreatedId preenchido pelo servidor com o usuario da sessao (somente leitura, rotulo "Subido por"); created/updated preenchidos pelo servidor por data/hora; remover a Open Question. FK para users exige 028 antes.
- Decisao? nao

### 011 — tamanho e tipo do arquivo nunca sao calculados; thumbnails e arquivo, nao texto
- Tipo: modelo
- Impacto: baixo
- Evidencia: files/models.py:18-21 thumbnails FileField(max_length=300) null; size BigInteger default 0 "Tamaño"; file_type "Tipo de archivo"; admin readonly_fields size, file_type. Nenhum codigo do app preenche size/file_type.
- Pacote diz: thumbnails `input`; size e fileType read-only (ok).
- Legado faz: thumbnails e upload opcional; size fica 0 e file_type vazio (nada preenche).
- Correcao: thumbnails como componente file opcional; size/fileType somente leitura. Preencher size e fileType no upload e melhoria: registrar como sugestao, nao requisito (legado deixa 0/vazio). Upload vai para `Videos/<companyId>/<arquivo>`. Arquivo fisico apagado depois de excluir o registro (RK-d8888fc0481c, conferida).
- Decisao? nao

### 011 — lista e filtros do admin
- Tipo: tela
- Impacto: baixo
- Evidencia: files/admin.py: list_display (id, title, file_type, link), list_filter (user_created, file_type, company), date_hierarchy created, ordering -created, search_fields (title, username do autor), fieldsets: [company, title, file, thumbnails, tags] + "Metadata" [size, file_type]; tags help "Una Lista separada por comas".
- Pacote diz: colunas title, companyId, file, thumbnails, tags; busca generica.
- Legado faz: o acima; ordenacao por data de criacao decrescente.
- Correcao: colunas Titulo, Tipo de archivo, Link; filtros por quem subiu, tipo e empresa; busca por titulo e usuario; ordem -created; formulario em dois grupos.
- Decisao? nao

### 003 — icon e market sao arquivos de imagem, nao texto; areas tem default 0; cor do marcador
- Tipo: modelo
- Impacto: medio
- Evidencia: main/models.py:39-56 icon/market FileField (upload `emergencies/<id>/<arquivo>`), marker_color CharField(6) choices blue/green/orange/purple/red/sky/yellow default 'red', area_1..3 IntegerField default 0 com rotulos "Area de Incidencia 1/2/3"; admin list_display id, name, area_1..3, icon_tag, market_tag (miniatura 48px); market_tag cai em /static/images/markers/<cor>.png quando nao ha arquivo.
- Pacote diz: icon e market `input` obrigatorios; area1..3 obrigatorios sem default; markerColor select sem valores nem default.
- Legado faz: arquivos obrigatorios (FileField sem blank), areas com default 0, cor com 7 valores e default red. "market" e erro de digitacao de "marker" no legado (comentario `# Todo fix market name`).
- Correcao: icon e market como upload de imagem com miniatura na lista; area1..3 numericos com default 0; markerColor select com os 7 valores, default red; rotulos "Nombre", "Icono", "Marcador", "Color del marcador", "Area de Incidencia 1/2/3". Manter o nome de coluna market (dado), rotulo "Marcador".
- Decisao? nao

### 004, 005, 006 — slug e gerado, nao digitado
- Tipo: modelo
- Impacto: medio
- Evidencia: main/models.py:103,121,144 `slug = AutoSlugField(populate_from='name')`
- Pacote diz: slug `input` obrigatorio nas tres changes.
- Legado faz: slug gerado a partir do nome, unico, nao editavel.
- Correcao: slug somente leitura, gerado no servidor a partir do nome (minusculas, sem acento, hifens; sufixo numerico se repetir); fora do formulario.
- Decisao? nao

### 005 — pais e opcional; tamanhos
- Tipo: modelo
- Impacto: baixo
- Evidencia: main/models.py:110-118 country FK null=True CASCADE; dane_code max 3; geonames_code max 10 null/blank.
- Pacote diz: countryId obrigatorio (design 005 e spec "Campos obligatorios").
- Legado faz: pais pode ficar vazio (a fundacao ja diz Int? nulo, mas a change exige).
- Correcao: countryId opcional; daneCode maxLength 3; geonamesCode maxLength 10; name 255. Excluir pais exclui seus departamentos (CASCADE) — confirmar na tela.
- Decisao? nao

### 006 — geo_location nunca e gravado (bug do legado) e o formulario nao deve digitar ponto
- Tipo: regra
- Impacto: baixo
- Evidencia: main/models.py:160-164 `save(): if self.coords_lat: self.location = Point(...)` — atribui a `location`, mas o campo e `geo_location`; logo geo_location fica sempre vazio. Admin CityAdmin list_display name, state, dane_code, slug, coords_lat, coords_long; list_filter state; search name.
- Pacote diz: geoLocation `input` texto, coluna de lista.
- Legado faz: geo_location nunca preenchido; coordenadas vem de coords_lat/coords_long.
- Correcao: geoLocation fora do formulario e da lista; derivar do par lat/long no servidor e opcional (registrar como sugestao). Rotulo do campo de departamento em City e "Municipios" no legado (verbose_name errado): usar "Departamento". Lista: Nombre, Departamento, Código DANE, Slug, Latitud, Longitud; filtro por departamento. __str__ da cidade "Nome, Departamento".
- Decisao? nao

### 002 — Configuration e lida publicamente pela API e alimenta regras de emergencia
- Tipo: tela
- Impacto: medio
- Evidencia: main/api.py ConfigurationView ReadOnlyModelViewSet AllowAny em /api/main/configurations/; maps/models.py:63-80 le ONLY_EMERGENCIES_WITHIN_ZONE e PROXIMITY_DISTANCE (default 50).
- Pacote diz: CRUD generico; nada sobre a API publica nem sobre as chaves usadas.
- Legado faz: admin com list_display key, value; API de leitura sem login usada pelo app movel.
- Correcao: incluir em 002 o GET publico de leitura (lista e detalhe) e documentar as chaves conhecidas (ONLY_EMERGENCIES_WITHIN_ZONE ON/OFF, PROXIMITY_DISTANCE em metros). Rotulos "Clave", "Valor". Note: no legado `config.values` (com s) gera erro quando a chave existe (maps/models.py:66) — implementar a leitura correta de `value` e deixar `// TODO(review)` sobre o comportamento ON/OFF.
- Decisao? sim: A (recomendada, comportamento pretendido e seguro): ler `value` e, se 'OFF', aceitar qualquer ponto; B: reproduzir o erro do legado (nao defensavel).

### 003 — Tipos de emergencia tem API publica de leitura com URL do marcador
- Tipo: tela
- Impacto: baixo
- Evidencia: main/api.py EmergencyTypesView ReadOnlyModelViewSet AllowAny (/api/main/emergencies/); main/models.py marker_url e default_marker_url (dominio do site + /static/images/markers/<cor>.png).
- Pacote diz: CRUD generico autenticado.
- Legado faz: leitura publica (usada pelo formulario publico e app movel) devolvendo marker_url/default_marker_url.
- Correcao: GET publico de leitura com marker_url e default_marker_url; imagens padrao de marcador por cor como asset estatico.
- Decisao? nao

### 007, 008, 009, 010 — listas, filtros e edicao em lista do admin
- Tipo: tela
- Impacto: baixo
- Evidencia: maps/admin.py. ZoneMap: list_display id, filename, name, is_block, description, tag, owner, display_in_map, border_color, background_color, opacity; list_editable quase todos; filtros tag, owner; busca name, description. PointMap: id, filename, name, description, tag, owner, display_in_map; filtros tag, owner; busca name. LineMap: id, filename, name, description, tag, display_in_map, color; filtros tag, owner; busca name, filename; 10 por pagina; acao em lote "Borrar nombres de líneas seleccionadas" (name=''). Road: id, name, owner, line_map, zone; filtros owner, zone; busca name; import/export (CSV/XLSX via django-import-export, FKs por nome).
- Pacote diz: colunas genericas (altitudeMode, icon, snippet como colunas de lista), sem filtros, sem acao em lote, sem import/export.
- Legado faz: o acima.
- Correcao: ajustar colunas e filtros por change conforme acima; acao "Borrar nombres" em 009; import/export de corredores em 010 (colunas id, name, line_map por nome, owner por nome, zone por nome).
- Decisao? nao

### 010 — filtros dos selects de Road
- Tipo: regra
- Impacto: medio
- Evidencia: maps/admin.py RoadForm: line_map filtrado por owner da propria road quando existe; formfield_for_foreignkey: zone so com ZoneMap is_block=True; maps/views.py load_roads (GET /maps/ajax/load-categories/?zone_id=) devolve [{id,name}] ordenado por nome para o formulario de emergencia. Road.line_map OneToOne (uma linha so pode ser de um corredor). Rotulo "Corredor Vial".
- Pacote diz: lookups sem filtro; lineMapId como FK simples.
- Legado faz: o acima.
- Correcao: lineMapId unico; select de zona so blocos (isBlock=true); select de linha filtrado pela empresa do corredor; endpoint de corredores por zona (usado por 033). Rotulos "Corredor Vial"/"Corredores Viales". Todas as FKs de mapas sao PROTECT: excluir empresa/zona/linha em uso deve ser recusado com mensagem.
- Decisao? nao

### 007, 008, 009, 010 — exclusao protegida (PROTECT) nao modelada
- Tipo: exclusao
- Impacto: medio
- Evidencia: maps/models.py owner/zone/line_map on_delete=models.PROTECT em todas as FKs.
- Pacote diz: eliminar sempre com confirmacao.
- Legado faz: banco recusa excluir empresa, zona ou linha referenciada.
- Correcao: onDelete Restrict nessas FKs; ao tentar excluir registro referenciado, a API responde 409 e a tela explica o motivo.
- Decisao? nao

### 001 (visto deste grupo) — relacoes deduzidas por nome de coluna igual
- Tipo: modelo
- Impacto: medio
- Evidencia: fundacao design.md linhas 843-848 ("MainCountry ↔ MainState comparten slug — probablemente unidas…", City/Company slug, State/City daneCode); main/models.py nao tem nenhuma relacao por slug ou dane_code.
- Pacote diz: relacoes provaveis por slug/daneCode/companyId.
- Legado faz: so as FKs declaradas.
- Correcao: remover essas "relacoes provaveis" da fundacao; nenhuma FK alem das declaradas.
- Decisao? nao

### 002-011 — rotulos crus em ingles e nomes tecnicos de entidade
- Tipo: tela
- Impacto: baixo
- Evidencia: verbose_name em main/models.py, maps/models.py, files/models.py (Configuración/Configuraciones, Tipo de Emergencia/Tipos de Emergencia, País/Paises, Departamento/Departamentos, Municipios, Corredor Vial/Corredores Viales, "Nombre de País", "Nombre del Departamento", "Código DANE", "Código GeoNames", "Nombre del Municipio", "Mostrar en el mapa", "Color del Borde", "Color de Fondo", "Es un Bloque", "Color de la línea", "Object ID", "Tamaño", "Tipo de archivo", "Subido por").
- Pacote diz: rotulos "Name", "Dane Code", "Owner Id", "Zone Id", titulos "MainStates", "MapsZonemaps", rotas /main_states, /maps_zonemaps.
- Legado faz: rotulos em espanhol acima; lookups mostram o nome (Company.name; ZoneMap "nome, empresa"; City "nome, departamento").
- Correcao: usar os verbose_name do legado como rotulo e titulo; lookups exibem o nome do registro; owner = "Empresa".
- Decisao? nao

### 002-011 — telas de back office do legado tratadas como telas de operador
- Tipo: tela
- Impacto: medio
- Evidencia: todas as entidades do grupo so aparecem em */admin.py (Django admin, so staff); sidebar.html nao tem menu para elas; DEFAULT_PERMISSION_CLASSES IsAuthenticated nas APIs.
- Pacote diz: CRUD aberto a "operador" com um item de menu por entidade.
- Legado faz: so administrador (is_staff) cria/edita/exclui; usuarios comuns so leem via API/mapa.
- Correcao: agrupar estas telas num menu "Administración" visivel so a administradores; API de escrita exige administrador.
- Decisao? sim: A (recomendada, comportamento do legado e seguranca): escrita so administrador; B: qualquer usuario logado (como o pacote).

### Regras de autenticacao do main sem change (visto deste grupo)
- Tipo: regra
- Impacto: alto
- Evidencia: getModuleRules(main): RK-92b568055324 (Invalid credentials), RK-d86c9b8f4409 (Account is not active yet / is_verified), RK-cadf2748d6bb (Invalid operation user != auth_user), RK-5981af974822 (Passwords don't match), RK-d4ed04e09be7 (Verification link has expired), RK-e67e9b592d44 e RK-b4230d8bfe1d (Invalid token) — todas em main/serializers.py; fundacao proposal.md:40-46 diz "el modelo serializers no está en este build".
- Pacote diz: regras descartadas.
- Legado faz: login JWT (access 5 min, refresh 1 dia, rotacao com blacklist), logout com blacklist do refresh, registro (409 se email ja existe, username gerado do email), usuario atual, editar/excluir so a si mesmo.
- Correcao: change nova de autenticacao (ver Lacunas L-06); provavelmente coberta pelo grupo de users.
- Decisao? nao

## Lacunas sem change

- L-01 Dashboard (pagina inicial `/`): main/views.py dashboard + templates/main/dashboard.html. Totais da empresa selecionada: por nivel, estado, fonte, tipo (com %), por mes, por corredor (%), ultimas 5 emergencias; filtros tipo de emergencia (company.emergencies_allowed), zona (company.zones), data inicial/final sobre start_time. Change proposta: `dashboard` depois de 033-emergencies-emergencies; depende de 017, 003, 007, 010, 033.
- L-02 Geovisor (`/geo-viewer/`): main/views.py geo_viewer + _map.html. Mapa Leaflet com fundo Mapbox satelite (MAPBOX_TOKEN em env), centro no centroide da zona da empresa (zoom 13) ou default lat 4.145152 / lon -73.613312 zoom 6; desenha emergencias com status ativo (marcador do tipo, modal com descricao, inicio, fim e carrossel de imagens), linhas extra e zonas com display_in_map (cores/opacidade, tooltip com nome, botoes para enquadrar cada zona). Change proposta: `geovisor` depois de 033; depende de 007, 009, 017, 032, 033.
- L-03 Importacao SHP/KMZ de zonas, pontos, linhas e corredores: maps/admin.py ImportMixin (import-shp: .shp, .dbf, .shx obrigatorios, .prj opcional; import-kmz: .kmz), maps/forms.py (Empresa obrigatoria, "Mostrar en el mapa"), maps/load.py (cada feicao vira registro; name = indice, owner = empresa, display_in_map = add_extra, filename = nome do arquivo; com add_extra adiciona a company.extra_zones/points/lines), comando `import_zones <company_id>`. Change proposta: `maps-import` logo depois de 010; depende de 007, 008, 009, 017. Exige decisao de biblioteca (leitura de shapefile/KMZ em Node, sem ogr2ogr) e e o unico caminho de entrada de geometria.
- L-04 API de mapas para o app movel: maps/api.py + maps/urls.py — GET /api/maps/zones|points|lines (GeoJSON; com company_id devolve so display_in_map=True da empresa; sem ele, so das empresas do usuario), GET /api/maps/inside/<id>/?latitude&longitude (ponto dentro da zona), GET /api/maps/search/zones|lines|points?company_id&latitude&longitude&radius(km, default 1)&tag. Bug do legado: LineSearchView filtra `mpoly` em LineMap (campo inexistente; endpoint quebra) — implementar sobre `line` e registrar TODO(review). Change proposta: incluir nos requisitos de 007/008/009 (cada uma sua API GeoJSON) ou change `maps-api` depois de 009; depende de 007, 008, 009, 017, 028.
- L-05 Selecao de empresa ativa e contexto: main/context_processors.companies_info (empresa da sessao ou primeira do usuario; lista de empresas do usuario no seletor da barra lateral; cache 15 min), main/middleware.SetCompanySessionMiddleware (rota /public/<slug>/<id> fixa a empresa na sessao), ClearCacheMiddleware (?nocache=true limpa o cache), sidebar com logo, fundo e cor de texto da empresa e rotulo de evento (company.event_name). Change proposta: dentro de 017 ou change `company-context` logo depois de 017 e 028.
- L-06 Autenticacao e conta (JWT para app movel + login web): main/api.py login, refresh, logout, register, current, user/<username>; regras RK-92b568055324, RK-d86c9b8f4409, RK-cadf2748d6bb, RK-5981af974822, RK-d4ed04e09be7, RK-e67e9b592d44, RK-b4230d8bfe1d. Provavelmente coberta pelo grupo users; posicao: logo depois de 028.
- L-07 Registro de dispositivos push em main/api.py (/api/main/devices/android, ios, unlink-android-device, unlink-ios-device) e main/views.py register_device / send_push_notification (endpoints de teste sem CSRF nem login). Ligar ao grupo notifications2 (027); os endpoints de teste nao devem ser reproduzidos (registrar como decisao de nao migrar).
- Configuracao regional: settings common.py LANGUAGE_CODE es-co, TIME_ZONE America/Bogota; o config.yaml do pacote diz es-MX. Achado transversal da fundacao (fora do escopo deste grupo, anotado aqui).
