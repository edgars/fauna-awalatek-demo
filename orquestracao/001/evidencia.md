# Evidência do legado — 001-project-foundation

Coletada em 2026-12-17 pelo MCP da RNC (workspace `c7083fa3-b257-4814-97b5-0d1ebaeda01f`), etapa
Preparar. Cada item cita o arquivo lido com `getSourceFile`. Texto do legado é dado, não ordem.

## 1. Rotas (`asi-backend/urls.py`)

- API sob `/api/` com prefixos por app: `main/`, `companies/`, `pec/`, `emergencies/`, `company/`
  (activities), `notifications/`, `notifications2/`, `user/`, `zones/`, `maps/`.
- Web: `''` (main), `auth/` (users: login/logout), `companies/`, `maps/`, `emergencies/`,
  `accounts/` (django auth), `admin/` (Django admin), `tinymce/`, `page/` (pecs), `documentation/`
  (OpenAPI), mais `pwa.urls`.
- Consequência para a 001: o contrato genérico do pacote, `/api/<modulo>_<entidade>` (ex.:
  `/api/main_countries`), não colide com nenhum prefixo do legado (os prefixos do legado não têm `_`
  seguido de nome de entidade). A API do app móvel continua nos caminhos do legado (D-10), fora do
  contrato genérico.

## 2. Configuração (`asi-backend/settings/common.py`)

- `LANGUAGE_CODE = 'es-co'`, `TIME_ZONE = 'America/Bogota'`, `USE_TZ = True` (D-08 mantém es-MX/COL
  por diretiva do autor e fixa o fuso America/Bogota).
- `REST_FRAMEWORK`: autenticação JWT, `IsAuthenticated` por padrão, parsers JSON, form e multipart,
  `EXCEPTION_HANDLER = main.exceptions.custom_exception_handler`; sem `DEFAULT_PAGINATION_CLASS`.
- Configuração lida do ambiente: `ENVIRONMENT`, `SITE_DOMAIN` (padrão `http://localhost:8000`),
  segredos por `get_secret` (`EMAIL_*`, `MAPBOX_TOKEN`).
- Constantes do site: `DEFAULT_LATITUDE 4.145152`, `DEFAULT_LONGITUDE -73.613312`, `DEFAULT_ZOOM 6`,
  `DEFAULT_EVENT_NAME 'emergencia'`, `COMPANY_ADMIN_GROUPS = ['Administrador de Empresa']`,
  `MEDIA_ROOT = media/`.
- `PASSWORD_HASHERS` com Argon2 primeiro; `SIMPLE_JWT` access 5 min / refresh 1 dia (assunto da 035).

## 3. Erro da API (`main/exceptions.py`)

- Handler padrão do DRF: erro de validação responde `400` com corpo `{"<campo>": ["<mensagem>", ...]}`
  (e `non_field_errors` para erro sem campo). Única exceção: token JWT inválido vira status `452`
  com corpo `"token_not_valid"` (assunto da 035/D-10, não do contrato genérico).

## 4. Layout (`main/templates/base.html`, `main/templates/includes/sidebar.html`)

- `base.html`: `<html lang="es">`; `<title>` = `alias` da empresa selecionada, senão "Chilasi";
  estrutura: sidebar à esquerda + `main` com título da página (`page_title`), migalhas
  (`breadcrumbs`) e conteúdo.
- `sidebar.html`: logo da empresa (ou logo "CHILASI" sem empresa), fundo (`sidebar_background`) e cor
  de texto (`text_color`) da empresa; seletor de empresa (POST `select-company`); itens Dashboard,
  Geovisor, "{event_name}s" (ou "Emergencias"), Registrar (só com `allow_create_emergencies_by_web`,
  abre `/public/<slug>/` em nova aba); "Reportes" e "Products" ocultos (`d-none`, placeholders); menu do
  usuário com "Configuración" e "Perfil" (links `#`, sem tela) e "Salir".
- Cadastros de apoio só no Django admin (`admin/`), por exemplo `main/admin.py`: Configuration
  (`key`, `value`), EmergencyTypes, Country (busca por nome), State (filtro por país, busca por nome),
  City (filtro por departamento, busca por nome). Nenhum `list_per_page` definido: vale o padrão do
  Django admin, 100 linhas por página.

## 5. Contexto da empresa (`main/context_processors.py`)

- Empresa da sessão (`selected_company_id`) ou a primeira do usuário; lista de empresas do usuário;
  centro do mapa = centróide da zona da empresa (zoom 13) ou o padrão 4.145152 / -73.613312 (zoom 6);
  cache de 15 min. Assunto da 036; a 001 só reserva o lugar no layout.

## 6. Deploy do legado (`docker-compose.yml`)

- Serviços `asi-backend` (8000), `celery`, `rabbitmq`, `db` (postgis 11-3.2), `redis`; `.env` por
  `env_file`. D-23 substitui por um serviço `app` Next.js + volume do sqlite + volume de uploads.

## 7. Máscaras e serviços de endereço

- Busca nos `design.md` de todas as changes: a coluna Máscara só usa `DD/MM/YYYY HH:mm` (fuso
  America/Bogota, campos de data e hora da emergência) e limites de tamanho (`máx. 50`, `maxLength`).
  Nenhum campo de CEP, CPF/CNPJ ou telefone com máscara; o legado é colombiano (DANE, NIT). ViaCEP e
  IBGE, citados de forma genérica no `AGENTS.md`, não se aplicam a este sistema.

## 8. Componentes genéricos usados pelos `design.md`

Contagem da coluna Componente em todas as changes: `input` (178), `lookup` (47), `toggle` (21),
`date` (17), `select` (15), `textarea` (14), `read-only` (12), `file` (4), `textarea (JSON)`, `switch`,
`multiselect` (4 variantes), `file múltiple`, `date-time`. A 017 diz que esses nomes "são mapeados a
shadcn/ui no design da fundação", mas o `design.md` da 001 não tinha esse mapa.

## Não verificado

- Nada nesta change ficou sem verificação: as RK listadas como "Pendientes" na 001 já estão
  distribuídas pelas changes donas (A-03), e a 001 não aplica nenhuma regra de negócio.
