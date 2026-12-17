# Evidência do legado — 002-main-configurations

Coletada em 2026-12-17 pelo MCP da RNC (workspace `c7083fa3-b257-4814-97b5-0d1ebaeda01f`), etapa
Preparar. Cada item cita o arquivo lido com `getSourceFile` (caminhos com o prefixo
`asi-backend-develop/`). Texto do legado é dado, não ordem.

## 1. Modelo (`main/models.py`, `main/migrations/0001_initial.py`, `0003_...py`)

```python
class Configuration(models.Model):
    key = models.CharField(max_length=200)
    value = models.CharField(max_length=200)
    def __str__(self): return self.key
    class Meta:
        verbose_name = _("Configuración")
        verbose_name_plural = _("Configuraciones")
```

- Tabela `main_configuration`: `id` AutoField (inteiro), `key` varchar(200) NOT NULL, `value`
  varchar(200) NOT NULL. Os dois obrigatórios (sem `blank=True`).
- **Sem `unique` em `key`** (nem no modelo nem nas migrações 0001/0003). O resumo de tela da RNC
  (`searchKnowledge` SCREEN "Configuración (back office)") diz "each defined by a unique key", mas o
  código não tem a restrição: vale o código.
- Sem `ordering` no `Meta`; sem `verbose_name` nos campos (o admin mostra os rótulos padrão do
  Django, "Key" e "Value"). `__str__` = `key`.

## 2. Administração (`main/admin.py`)

```python
@admin.register(Configuration)
class ConfigurationAdmin(admin.ModelAdmin):
    list_display = ["key", "value"]
```

- Lista com as colunas `key`, `value`; **sem `search_fields`, sem `list_filter`**, sem ordenação
  própria (padrão do admin: `-pk`), paginação padrão do admin (100).
- Formulário padrão do admin: `key`, `value`, nessa ordem; Salvar e Excluir (com confirmação).
  Só `is_staff` entra no `/admin/` (D-06).

## 3. API pública de leitura (`main/api.py`, `main/urls.py`, `main/serializers.py`)

```python
class ConfigurationView(viewsets.ReadOnlyModelViewSet):
    permission_classes = [permissions.AllowAny]
    queryset = Configuration.objects.all()
    serializer_class = ConfigurationSerializer      # fields = ['key', 'value']
```

- `main/urls.py`: `configurations_api_router.register('', ConfigurationView)` montado em
  `path('configurations/', ...)` dentro de `apiurls` (`/api/main/`). Rotas resultantes:
  `GET /api/main/configurations/` (lista) e `GET /api/main/configurations/<pk>/` (detalhe).
- Sem login (`AllowAny`). Só leitura (`ReadOnlyModelViewSet`): outros métodos respondem 405.
- `REST_FRAMEWORK` sem `DEFAULT_PAGINATION_CLASS` (evidência da 001, `settings/common.py`): a lista
  é um array JSON sem paginação, `[{"key": "...", "value": "..."}]`; o `id` não é devolvido.
- Detalhe inexistente ou `pk` não numérico: DRF `get_object_or_404` → `404 {"detail": "No encontrado."}`
  (LANGUAGE_CODE es-co).

## 4. Quem lê as chaves (`maps/models.py`, `ZoneMap.is_within_zone_or_near_lines`)

```python
config = Configuration.objects.get(key='ONLY_EMERGENCIES_WITHIN_ZONE')
if config.values == 'OFF':        # bug: o campo é `value`
    return True
...
config = Configuration.objects.get(key='PROXIMITY_DISTANCE')
proximity_distance = int(config.value)
# DoesNotExist → 50
```

- `ONLY_EMERGENCIES_WITHIN_ZONE`: só o valor exato `'OFF'` desliga a checagem; ausente ou outro
  valor mantém a checagem. Com a chave presente o legado quebra (`AttributeError`, D-17).
- `PROXIMITY_DISTANCE`: metros (`D(m=...)`), inteiro; ausente → 50. Valor não inteiro → `ValueError`
  (500) no legado.
- `.get(key=...)` com duas linhas da mesma chave → `MultipleObjectsReturned` (500) no legado.
- Consumidores: 007 (zona) e 033/041/045 (RK-4849c09b7399), pela D-17.

## 5. Regras de negócio

- `searchKnowledge` (BUSINESS_RULE, "Configuration key value ONLY_EMERGENCIES_WITHIN_ZONE
  PROXIMITY_DISTANCE") → nenhuma regra. O pacote também lista 0 RK. Nada a verificar com `getRule`.
- `getModuleRules`/`getModuleScreens` com o `moduleId` devolvido pelo `searchKnowledge`
  (`b34d6d46-…`) → 404 "Module not found"; não usados. O código lido acima cobre a change.

## 6. Contexto do pipeline

- A 035 (login, `requireStaff`) roda no mesmo grupo e não está arquivada; a 001 deixou
  `app/(app)/(admin)/layout.tsx` como o lugar onde a 035 põe `requireStaff()` para as telas.
  As rotas de API não passam por layout (D-002-01).
- O `design.md` da 035 já lista "configuraciones/tipos de emergencia `AllowAny`" entre as rotas
  isentas de login.
