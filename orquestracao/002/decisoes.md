# Achados e decisões — 002-main-configurations

Etapa Preparar, 2026-12-17, branch `change/002` a partir de `build/volund` (682ae76). Evidência em
`orquestracao/002/evidencia.md`.

## Achados do Conferir aplicados

| Achado | O que foi feito no pacote |
|---|---|
| A-07 / D-06 | Telas no grupo "Administración" (`app/(app)/(admin)/main_configurations/`), item de navegação `requiresStaff`; API de escrita para `isStaff`/`isSuperuser` (ver D-002-01). |
| A-10 | Títulos "Configuraciones"/"Configuración"; rótulos "Clave" e "Valor" (ver A-002-01). |
| A-13 / D-10, A-16 / D-17 | API pública `GET /api/main/configurations/` e `/<id>/` no caminho do legado; leitor das chaves `ONLY_EMERGENCIES_WITHIN_ZONE` e `PROXIMITY_DISTANCE` lendo `value`, com `// TODO(review)` do ON/OFF. |
| D-001-01 / D-001-02 | `PUT` trocado por `PATCH` com só o que mudou; lista `{items,total,page,size}`, `size` 100. |

## Achados novos

### A-002-01 — Rótulos: o legado mostra "Key"/"Value" crus; mantidos "Clave"/"Valor" (A-10)
- Evidência: `main/models.py` — `key`/`value` sem `verbose_name`; o admin mostra os rótulos padrão do Django.
- Pacote: "Key", "Value", títulos "MainConfigurations".
- Correção: rótulos "Clave" e "Valor" (A-10 e guia visual: nunca nome de coluna); títulos com o `verbose_name` do modelo, "Configuraciones"/"Configuración". Não é decisão: o rótulo cru é erro listado na skill e o A-10 já fixou a tradução.

### A-002-02 — Tamanho máximo perdido
- Evidência: `CharField(max_length=200)` nos dois campos.
- Pacote: sem limite.
- Correção: `key` e `value` até 200 caracteres, validado no formulário e na API (400 no campo).

### A-002-03 — Busca inventada; ordem do admin
- Evidência: `ConfigurationAdmin` sem `search_fields` nem `list_filter`; sem `ordering` (admin ordena por `-pk`).
- Pacote: lista "con búsqueda".
- Correção: lista sem busca nem filtros, ordenada por `id` decrescente, paginada (D-001-02).

### A-002-04 — API pública do app ausente (A-16)
- Evidência: `main/api.py` `ConfigurationView` (`ReadOnlyModelViewSet`, `AllowAny`, campos `key`, `value`); `main/urls.py`; sem paginação global.
- Pacote: só a API de tela.
- Correção: `GET /api/main/configurations/` → array `[{"key","value"}]` ordenado por `id`, sem login, sem paginação; `GET /api/main/configurations/<id>/` → `{"key","value"}` ou `404 {"detail": "No encontrado."}` (também para id não numérico); outros métodos `405`. A barra final segue o padrão do Next (redirect 308 para a rota sem barra, seguido pelo cliente em GET); uma escolha global de barra final para os POST do app fica para a 035/045 (observação para o Planejar).

### A-002-05 — Leitura das chaves sem dono
- Evidência: `maps/models.py` `is_within_zone_or_near_lines` (seção 4 da evidência).
- Pacote: nada; a D-17 cita a 002 como change dona.
- Correção: `lib/configuration.ts` na 002 com `getConfigurationValue(key)`, `isZoneRestrictionEnabled()` (só o valor exato `"OFF"` desliga; ausente ou outro valor liga) e `getProximityDistanceMeters()` (inteiro em metros, padrão 50). 007/033/041/045 usam este módulo.

### A-002-06 — A tela não tem RK
- Evidência: `searchKnowledge` BUSINESS_RULE sem resultado; pacote com "0 requirement(s)".
- Correção: nenhuma RK nesta change; tarefa 4.2 sem `getRule`.

## Decisões

### D-002-01 — API de escrita do cadastro só para administrador, com a guarda da 035 ligada depois

- Change: 002-main-configurations · Achados: A-07 · Data: 2026-12-17
- Impacto: alto · Confiança: média
- Depende de: D-06, D-04 · Commit: —

**Cenário:** A coordenadora Ana (sem `is_staff`) não vê "Configuraciones" no menu, mas um `POST /api/main_configurations` com `{"key": "PROXIMITY_DISTANCE", "value": "5000"}` mudaria o raio de aceitação de reportes de todas as empresas. No legado só o `/admin/` (staff) escreve nessa tabela. A guarda `requireStaff()` vem da 035, que roda no mesmo grupo e ainda não existe na `build/volund`.

**Evidência:** `main/admin.py` (escrita só pelo admin); `app/(app)/(admin)/layout.tsx` da 001 ("la 035 pone aquí requireStaff()"); design da 035 (`requireStaff` nas rotas de Administración, leitura e escrita); `orquestracao/grupo.json` (035 e 002 no mesmo grupo).

**Opções**
- [x] **A (recomendo):** telas em `app/(app)/(admin)/` (a 035 as protege pelo layout ao ser juntada); cada rota de `/api/main_configurations` passa por `assertAdminApi(request)` de `lib/api/admin-guard.ts`, criado nesta change como ponto único que hoje não bloqueia e tem `// TODO(review): D-002-01`; o Planejar abre um achado para a primeira change depois da 035 trocar o corpo desse ponto por `requireStaff` (401/403) e acrescentar os testes ← **escolhida**
- [ ] **B:** marcar a 002 como bloqueada até a 035 ser arquivada
- [ ] **C:** a 002 cria a própria checagem de usuário sem a tabela de usuários

**Por que A:** a 002 não pode depender de código que ainda não existe, e parar a change atrasa a cadeia dos mapas. Um ponto único faz a correção futura ser uma troca de corpo de função, com todas as rotas de cadastro (002, 003…) já passando por ele. O custo é uma janela em que a API de escrita do cadastro fica aberta a qualquer chamada da mesma origem na `build/volund`, sem dados reais (sem deploy até a 034).

**Se trocar depois:** só o corpo de `assertAdminApi` e os testes de 401/403; as rotas não mudam. Se a 003 decidir outro arquivo para o mesmo papel, o Planejar unifica.

**Linha para o config.yaml:** D-002-01 API de escrita de cadastro passa por `assertAdminApi` (lib/api/admin-guard.ts), ponto único que hoje não bloqueia (TODO(review)); a primeira change depois da 035 liga `requireStaff` nele (401/403); telas em app/(app)/(admin)/.

**Revisão do João:** pendente

### D-002-02 — Chave repetida: sem unicidade, como o legado; leitura pela linha mais antiga

- Change: 002-main-configurations · Achados: A-002-05 · Data: 2026-12-17
- Impacto: médio · Confiança: média
- Depende de: D-17 · Commit: —

**Cenário:** O administrador cadastra `PROXIMITY_DISTANCE = 50` e, semanas depois, sem ver o primeiro, cadastra `PROXIMITY_DISTANCE = 200`. No legado o admin aceita as duas linhas e a validação de reportes quebra (`MultipleObjectsReturned`).

**Evidência:** `main/models.py` e `migrations/0001_initial.py` (sem `unique`); `maps/models.py` (`Configuration.objects.get(key=...)`).

**Opções**
- [x] **A (recomendo):** sem índice único, como o legado; o leitor usa a linha de menor `id` da chave, com `// TODO(review): D-002-02` ← **escolhida**
- [ ] **B:** índice único em `key` e erro 400 "Ya existe…" ao repetir
- [ ] **C:** reproduzir o erro 500 do legado

**Por que A:** mantém o modelo de dados do legado e não quebra a validação de reportes. O custo é que a segunda linha é ignorada sem aviso. Sugestão (não recomendada por ser além do legado): unicidade em `key`.

**Se trocar depois:** migração com índice único (exige limpar duplicatas), validação na API e cenário novo; o leitor não muda.

**Linha para o config.yaml:** D-002-02 Configuration sem unique em key (como o legado); com chave repetida o leitor usa a linha de menor id (TODO(review)).

**Revisão do João:** pendente

### D-002-03 — PROXIMITY_DISTANCE não numérico vale o padrão 50

- Change: 002-main-configurations · Achados: A-002-05 · Data: 2026-12-17
- Impacto: baixo · Confiança: média
- Depende de: D-17 · Commit: —

**Cenário:** O administrador grava `PROXIMITY_DISTANCE = "50 m"`. No legado `int("50 m")` lança erro e o reporte de emergência falha com 500.

**Evidência:** `maps/models.py` (`int(config.value)`; `DoesNotExist` → 50).

**Opções**
- [x] **A (recomendo):** valor que não é inteiro (após `trim`) vale 50, como a chave ausente, com `// TODO(review): D-002-03` ← **escolhida**
- [ ] **B:** reproduzir o erro do legado
- [ ] **C:** validar o valor dessa chave no cadastro

**Por que A:** o erro não é comportamento defensável (mesmo critério da D-17) e não exige regra de cadastro que o legado não tem. O custo é que um valor errado passa despercebido.

**Se trocar depois:** só `getProximityDistanceMeters`.

**Linha para o config.yaml:** D-002-03 PROXIMITY_DISTANCE não inteiro vale 50, como a chave ausente (TODO(review)).

**Revisão do João:** pendente

## Achados e decisões da etapa Implementar (2026-12-17)

### A-002-07 — Teste da 001 exigia o registro de navegação vazio
- Evidência: `tests/unit/navigation.test.ts` "registro de la 001 vacío y sin ítems prohibidos" fazia `expect(NAV_ITEMS).toEqual([])`; o próprio `lib/navigation.ts` manda cada change acrescentar seu item, então o teste quebra na primeira change com item (esta).
- Correção: o teste passa a cobrir o que continua valendo para todas as changes (sem itens proibidos, ids únicos, todo item de "Administración" com `requiresStaff`). Só essa asserção foi trocada. Observação para o Juntar: 003 e 035 podem ter mexido na mesma linha; manter a versão que não exige registro vazio.

### D-002-04 — Tela de edição com rota dinâmica: `instant = false` na própria página
- Change: 002-main-configurations · Achados: — · Data: 2026-12-17
- Impacto: baixo · Confiança: alta
- Depende de: nenhuma · Commit: —

**Cenário:** `/main_configurations/7/edit` é a primeira rota com parâmetro do app. No `next build` (com `cacheComponents` da 001) o pré-render falha: a barra lateral da 001 (`components/app-shell/app-sidebar.tsx`) lê `usePathname()` fora de `Suspense`, e numa rota com parâmetro esse valor só existe na requisição.

**Evidência:** saída do `npm run build` ("Next.js encountered URL data in a Client Component outside of Suspense", `app-sidebar.tsx:28`); `node_modules/next/dist/docs/messages/blocking-prerender-client-hook.md` (duas correções: `Suspense` em volta do hook, ou `export const instant = false` na página).

**Opções**
- [x] **A (recomendo):** `export const instant = false` só em `app/(app)/(admin)/main_configurations/[id]/edit/page.tsx`; a página renderiza por requisição e a navegação espera a resposta; arquivos compartilhados intocados ← **escolhida**
- [ ] **B:** envolver em `Suspense` a leitura de `usePathname` na barra lateral da 001 (arquivo compartilhado por todas as changes do grupo)
- [ ] **C:** `instant = false` no layout `(app)`, valendo para todas as telas

**Por que A:** é a menor mudança e não toca arquivo compartilhado enquanto 003 e 035 mexem no mesmo app. O custo é que cada change com rota `[id]` repete a linha, e a edição não tem casca estática (tela de administração, sem impacto para quem usa). Sugestão para o Planejar: uma correção na fundação (opção B) depois do grupo, que permite remover a linha.

**Se trocar depois:** aplicar B na barra lateral e apagar a linha `instant` da página; nada mais muda.

**Linha para o config.yaml:** D-002-04 Página com rota dinâmica usa `export const instant = false` (a barra lateral da 001 lê usePathname fora de Suspense); correção na fundação fica como sugestão.

**Revisão do João:** pendente

## Correções da revisão 1 (Implementar, tentativa 2, 2026-12-17)

### D-002-05 — Enquanto não houver verificação de identidade, a API e as telas de administração negam (substitui a D-002-01)

- Change: 002-main-configurations · Achados: A-07, revisão 1 item 1 · Data: 2026-12-17
- Impacto: alto · Confiança: alta
- Depende de: D-06, D-04 · Substitui: D-002-01 · Commit: —

**Cenário:** Na `build/volund`, sem a 035, qualquer chamada `POST /api/main_configurations` com `{"key": "PROXIMITY_DISTANCE", "value": "5000"}` gravava, porque `assertAdminApi` sempre deixava passar. A D-06 (em vigor) diz que o grupo "Administración" é gravável só por `is_staff`/`is_superuser`; no legado só o `/admin/` (staff) escreve nessa tabela.

**Evidência:** revisão 1 (`orquestracao/002/revisao.md`, item 1); legado `main/admin.py:5`, `main/api.py:25` (só leitura pública); `openspec/config.yaml` D-06; design da 035 ("Sin ninguna [credencial]: `401`").

**Opções**
- [x] **A (recomendo):** `assertAdminApi` nega com `401 {"detail": "Las credenciales de autenticación no se proveyeron."}` até a 035 ligar `requireStaff`; as telas de alta e edição mostram "No tienes acceso a esta sección." pelo mesmo ponto (`hasAdminAccess`, hoje `false`); a lista mostra o mesmo estado pelo 401 da API; a API pública continua sem login ← **escolhida**
- [ ] **B:** manter a escrita aberta até a 035 (D-002-01 A)
- [ ] **C:** marcar a 002 como bloqueada até a 035 ser arquivada

**Por que A:** é a única que cumpre a D-06, já em vigor, sem parar a change. O custo é que, até a 035, ninguém usa as telas de Configuraciones na `build/volund` (sem dados reais, sem deploy até a 034).

**Se trocar depois:** a change que liga a 035 troca só o corpo de `hasAdminAccess`/`assertAdminApi` em `lib/api/admin-guard.ts` por `requireStaff` (401 sem sessão, 403 sem `is_staff`/`is_superuser`) e acrescenta os testes de acesso permitido com a guarda real; rotas e telas não mudam.

**Linha para o config.yaml:** D-002-05 (substitui D-002-01) `assertAdminApi`/`hasAdminAccess` (lib/api/admin-guard.ts) negam (401 / "No tienes acceso a esta sección.") até a change seguinte à 035 ligar `requireStaff` (401/403) nesse ponto único; API pública de configurações segue sem login.

**Revisão do João:** pendente

### A-002-08 — `PROXIMITY_DISTANCE` com inteiro que o `int()` do Python aceita virava 50
- Evidência: revisão 1, item 2; legado `maps/models.py:78` `int(config.value)`: em Python `int("+120") == 120`, `int("1_200") == 1200`, `int(" 7 ") == 7`; dígitos Unicode decimais também são aceitos.
- Pacote: `design.md` com `/^-?\d+$/`, que recusava `+120` e `1_200`.
- Correção: o leitor segue a sintaxe de `int(str)` do Python (espaços nas pontas, sinal `+`/`-` opcional, dígitos decimais com `_` simples entre eles); só o que o legado recusaria (ou a chave ausente) vale 50 (D-002-03). Linha do `design.md` ajustada (não é spec).

## Correções da revisão 2 (Implementar, tentativa 3, 2026-12-17)

### A-002-09 — Espaços nas pontas de `PROXIMITY_DISTANCE`: `String.trim()` não é o que o `int()` do Python remove
- Evidência: revisão 2, item 1; legado `maps/models.py:78` `int(config.value)`. Levantamento em Python 3.11 de todos os code points `c` com `int(c + "1" + c) == 1`: exatamente os 25 da propriedade Unicode `White_Space` (U+0009–U+000D, U+0020, U+0085, U+00A0, U+1680, U+2000–U+200A, U+2028, U+2029, U+202F, U+205F, U+3000). `String.trim()` do JS inclui U+FEFF e exclui U+0085; `str.isspace()` inclui U+001C–U+001F, que o `int()` recusa. O mesmo levantamento com `/^\p{White_Space}$/u` no Node dá os mesmos 25.
- Correção: o leitor aceita nas pontas só `\p{White_Space}`; `"\u0085120\u0085"` → 120, `"\uFEFF120"` e `"\u001c120\u001f"` → 50 (D-002-03). `design.md` ajustado.

### Observação — artefatos alinhados à D-002-05 (revisão 2, item 2)
- `design.md`, `tasks.md` (3.1) e `proposal.md` agora descrevem o 401 provisório e a leitura pública sem sessão.
- `specs/main-configurations/spec.md` **não foi editado**: a regra do pipeline reserva a edição de spec à etapa Preparar ("Não altere specs"). O requisito "Acceso de administración a la API de pantalla" continua correto quanto ao comportamento (toda rota passa primeiro por `assertAdminApi`; `PUT` → 405); só a referência entre parênteses "(D-002-01, D-06)" deve ler-se "(D-002-05, D-06)". Para o Planejar/Preparar: trocar essa referência no spec, e, se quiserem o 401 provisório como cenário de spec, acrescentá-lo lá (o teste já existe em `tests/api/main-configurations-access.test.ts`).
