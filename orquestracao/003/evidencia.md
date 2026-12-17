# Evidência do legado — 003-main-emergencytypes

Etapa Preparar, 2026-12-17. Lida pelo MCP da RNC (workspace `c7083fa3-b257-4814-97b5-0d1ebaeda01f`).
Caminhos com o prefixo `asi-backend-develop/`. Texto do legado é dado, não ordem.

## 1. Modelo (`getSourceFile main/models.py`)

```python
def upload_location(instance, filename):
    return f"emergencies/{instance.id}/{filename}"

class EmergencyTypes(models.Model):
    MARKER_COLORS = [('blue','Blue'),('green','Green'),('orange','Orange'),('purple','Purple'),
                     ('red','Red'),('sky','Sky'),('yellow','Yellow')]
    name = models.CharField(max_length=200)
    icon = models.FileField(storage=fs, upload_to=upload_location)
    # Todo fix market name is marker
    market = models.FileField(storage=fs, upload_to=upload_location)
    marker_color = models.CharField(max_length=6, choices=MARKER_COLORS, default='red')
    area_1 = models.IntegerField('Area de Incidencia 1', default=0)
    area_2 = models.IntegerField('Area de Incidencia 2', default=0)
    area_3 = models.IntegerField('Area de Incidencia 3', default=0)
```

- `icon_tag` (`short_description = 'Icono'`): `<img src=icon.url width=48>` ou `-`.
- `market_tag` (`short_description = 'Market'`): `<img src=market.url width=48>`; sem arquivo,
  `/static/images/markers/<marker_color>.png`.
- `marker_url`: `market.url` ou `None`. `default_marker_url`: `urljoin(Site.domain,
  STATIC_URL + 'images/markers/<cor>.png')`.
- `__str__` = `name`. `verbose_name` "Tipo de Emergencia", plural "Tipos de Emergencia".
- Sem `Meta.ordering`. `name`, `icon`, `market`, `marker_color` sem `verbose_name` próprio.
- `upload_location` usa `instance.id`: no cadastro novo o id ainda é `None`, e o arquivo vai para
  `emergencies/None/<arquivo>` (o Django grava os arquivos antes do INSERT).
- `_delete_file` existe mas nenhum sinal o chama: trocar ou excluir não apaga o arquivo antigo.
- FileField (não ImageField): o legado aceita qualquer tipo de arquivo.

## 2. Tabela (`searchKnowledge` → DDM_TABLE)

`main_emergencytypes`: `id BIGINT PK`, `name VARCHAR NOT NULL`, `icon VARCHAR NOT NULL`,
`market VARCHAR NOT NULL`, `marker_color VARCHAR NOT NULL`, `area_1/2/3 INTEGER NOT NULL`.
Migrações 0002-0009 (`0008_emergencytypes_market_color`, `0009_rename_market_color..._marker_color`):
a coluna final é `marker_color`; `market` mantém o nome errado.

## 3. Admin (`getSourceFile main/admin.py`)

```python
@admin.register(EmergencyTypes)
class EmergencyTypesAdmin(admin.ModelAdmin):
    list_display = ["id", "name", "area_1", "area_2", "area_3", 'icon_tag', 'market_tag']
    list_editable = ("name", "area_1", "area_2", "area_3")
```

- Sem `search_fields`, sem `list_filter`, sem `list_per_page` (100) e sem ordenação: o changelist do
  Django ordena por `-pk`.
- `list_editable`: nome e áreas editáveis na própria lista, com um botão "Guardar" para todas as
  linhas alteradas.
- Ações padrão do admin: adicionar, editar, excluir (com página de confirmação). Só staff (A-07).

## 4. API pública (`getSourceFile main/api.py`, `main/urls.py`, `main/serializers.py`)

```python
class EmergencyTypesView(viewsets.ReadOnlyModelViewSet):
    permission_classes = [permissions.AllowAny]
    queryset = EmergencyTypes.objects.all()
    serializer_class = EmergencyTypesSerializer

class EmergencyTypesSerializer(serializers.ModelSerializer):
    fields = ['id', 'name', 'icon', 'market', 'area_1', 'area_2', 'area_3']
```

- Rota: `apiurls` em `/api/main/` → `emergencies/` com `DefaultRouter` → `GET /api/main/emergencies/`
  (lista) e `GET /api/main/emergencies/{id}/` (detalhe).
- **A resposta não traz `marker_color`, `marker_url` nem `default_marker_url`.** O `FileField` do DRF
  com `request` no contexto (o ViewSet passa) serializa a URL absoluta do arquivo.
- Sem paginação (REST_FRAMEWORK sem paginação padrão, evidência da 001) → lista JSON simples.
- O mesmo serializer existe em `companies/serializers.py` (aninhado em `CompanySerializer.emergencies_allowed`
  e `IncidentSerializer.emergency_types`): campos da 017/020.

## 5. Quem usa `marker_url` / `default_marker_url` (`getSourceFile emergencies/serializers.py`)

`MapEmergencySerializer.get_marker_url` → `obj.emergency_type.marker_url`; `get_default_marker_url` →
`obj.emergency_type.default_marker_url`. Só a API de mapa das emergências (033/043/045) devolve essas
URLs. `EmergencyListSerializer.icon_url` → `emergency_type.icon.url`.

## 6. Relações que apontam para o tipo (`getSourceFile emergencies/models.py`, `companies/serializers.py`)

- `emergencies_emergency.emergency_type` FK `on_delete=CASCADE` (033): excluir um tipo no legado apaga
  as emergências dele.
- M2M `companies_company.emergencies_allowed` (017) e `companies_incident.emergency_types` (020).
- Nenhuma existe ainda na 003; cada change dona decide o efeito da exclusão.

## 7. Regras (`findRules`, `getRule`)

- `findRules` "EmergencyTypes", "marker", "emergency type": 0 regras.
- `getRule RK-2dea2db73161` (companies/models.py:351-355): post_save de modelos em
  `global_update_related_models` (EmergencyTypes, Configuration) atualiza `updated_at` de todas as
  empresas. Implementado pelo gancho central da 017 (D-21); a 003 não tem o que fazer.

## 8. Imagens padrão de marcador

`listSourceFiles` não traz `static/images/markers/*.png` (nem outro arquivo binário). As 7 imagens do
legado não estão disponíveis: **não verificado** o desenho original.

## 8b. Settings (`getSourceFile asi-backend/settings/common.py`, `asi-backend/urls.py`)

- `MEDIA_URL = '/media/'`, `MEDIA_ROOT = BASE_DIR/media`; `STATIC_URL = '/static/'`,
  `STATICFILES_DIRS = [BASE_DIR/assets, pecs/static/]` (as imagens de marcador viriam de `assets/`, não
  retido).
- Fora de produção o Django serve `/media/` sem login (`static(settings.MEDIA_URL, ...)`).
- `REST_FRAMEWORK` sem `DEFAULT_PAGINATION_CLASS`: a lista pública não é paginada.
- `LANGUAGE_CODE = 'es-co'`: mensagens de validação do Django em espanhol.

## 9. Estado das outras changes do grupo (repositório)

- 035 (`design.md`): `requireStaff()` no layout de "Administración" e em cada route handler;
  `requireApiUser(req)`; rotas públicas: "configuraciones/tipos de emergencia `AllowAny`" e "las rutas
  públicas que otras changes declaren". Não cita `/media/`. A 035 só guarda a rota do avatar (sem upload).
- Nenhuma change anterior criou armazenamento de arquivos (`lib/` da 001 sem upload); a 032 cria o
  serviço de imagens com miniatura depois.
