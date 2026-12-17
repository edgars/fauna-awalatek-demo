# Achados e decisões — 003-main-emergencytypes

Etapa Preparar, 2026-12-17, branch `change/003` a partir de `build/volund` (682ae76). Evidência em
`orquestracao/003/evidencia.md`.

## Achados do Conferir aplicados

| Achado | O que foi feito no pacote |
|---|---|
| A-07 / D-06 | Tela no grupo "Administración" (`app/(app)/(admin)/main_emergencytypes`), item `requiresStaff`; API de tela só para staff (ver D-003-05). |
| A-10 | Rótulos do legado: "Tipo de Emergencia"/"Tipos de Emergencia", "Nombre", "Icono", "Marcador", "Color del marcador", "Area de Incidencia 1/2/3". |
| A-13 / D-10 | `GET /api/main/emergencies/` e `GET /api/main/emergencies/{id}/` públicos, no caminho do legado. |
| A-17 | `icon` e `market` como upload de imagem obrigatório, miniatura de 48 px na lista; áreas inteiras com padrão 0; `markerColor` com as 7 cores e padrão `red`; coluna `market` mantém o nome, rótulo "Marcador"; lista: ID, Nombre, áreas 1-3, Icono, Marcador. |
| A-18 | Aplicado com correção: ver A-003-01. |
| D-21 / RK-2dea2db73161 | Fora desta change: o gancho central da 017 já inclui EmergencyTypes; registrado no design. |
| D-001-01 / D-001-02 | Edição por `PATCH` com só o que mudou; lista com `size` 100. |

## Achados novos

### A-003-01 — A API pública não devolve `marker_url` nem `default_marker_url`
- Tipo: tela · Impacto: médio
- Evidência: `main/serializers.py` `EmergencyTypesSerializer.fields = ['id','name','icon','market','area_1','area_2','area_3']`; `emergencies/serializers.py` `MapEmergencySerializer.get_marker_url/get_default_marker_url` (evidência § 4 e § 5).
- Pacote (A-18): "GET público ... devolvendo `marker_url` e `default_marker_url`".
- Legado: a API de tipos devolve só os 7 campos acima, com `icon` e `market` em URL absoluta; as URLs de marcador saem só na API de mapa das emergências.
- Correção: `/api/main/emergencies/` devolve exatamente `id`, `name`, `icon`, `market`, `area_1`, `area_2`, `area_3` (nomes do legado, URLs absolutas montadas com `APP_BASE_URL`), lista sem paginação. A 003 entrega `markerUrl(tipo)` e `defaultMarkerUrl(tipo)` em `lib/emergency-types.ts` para a 033/043/045 usarem.

### A-003-02 — Lista sem busca, ordenada do mais novo para o mais antigo
- Tipo: tela · Impacto: baixo
- Evidência: `main/admin.py` `EmergencyTypesAdmin` sem `search_fields`, `list_filter` nem `ordering`; modelo sem `Meta.ordering` (changelist do Django ordena por `-pk`).
- Pacote: busca por `name`, `icon`, `market`, `area1`, `area2`.
- Correção: a tela não tem campo de busca nem filtros; ordem `-id`. A API de tela aceita `q` só em `name` (convenção da 001) e `ordering`. A API pública lista em ordem de `id` crescente (queryset `.all()` sem ordem).

### A-003-03 — Edição de nome e áreas na própria lista
- Tipo: tela · Impacto: médio
- Evidência: `main/admin.py` `list_editable = ("name", "area_1", "area_2", "area_3")`.
- Pacote: lista só de leitura, edição só no formulário.
- Correção: na lista, `name` e as três áreas são campos editáveis; um botão "Guardar" envia um `PATCH` por linha alterada, com só os campos alterados (D-001-01); erros aparecem na linha. A edição completa continua no formulário.

### A-003-04 — Arquivos: caminho com id nulo, arquivo antigo nunca apagado
- Tipo: modelo · Impacto: baixo
- Evidência: `main/models.py` `upload_location` = `emergencies/{instance.id}/{filename}` (no cadastro o id é `None`); `_delete_file` definido e nunca chamado.
- Correção: gravar o registro antes dos arquivos e usar o id real (`emergencies/<id>/<nome>`), ver D-003-01. Trocar a imagem ou excluir o tipo não apaga o arquivo antigo, como no legado.

### A-003-05 — As imagens padrão de marcador não estão no material do legado
- Tipo: dependência · Impacto: baixo
- Evidência: `listSourceFiles` sem `static/images/markers/*.png` (evidência § 8).
- Correção: ver D-003-03.

### A-003-06 — Excluir tipo: o legado apaga as emergências em cascata
- Tipo: regra · Impacto: alto (para a 033)
- Evidência: `emergencies/models.py` `emergency_type` FK `on_delete=models.CASCADE`; M2M em `companies` (017, 020).
- Pacote: exclusão simples, sem dizer o efeito.
- Correção na 003: exclusão com confirmação, como o admin; nenhuma tabela aponta para o tipo ainda. Registrado em "Open Questions" do design para a 017, 020 e 033 decidirem a regra da FK delas (a 003 não decide por elas).

### A-003-07 — A barra lateral da 001 impede o build de qualquer rota com `[id]`
- Tipo: dependência (fundação) · Impacto: médio · Etapa: Implementar, 2026-12-17
- Evidência: `npx next build` com `cacheComponents: true` falhou em `/main_emergencytypes/[id]/edit`:
  "Next.js encountered URL data `useParams()`/`usePathname()` in a Client Component outside of
  `<Suspense>`" apontando `components/app-shell/app-sidebar.tsx:28` (`usePathname()` no layout).
  `export const instant = false` na rota também falhou ("client rendering was requested outside a
  Suspense boundary").
- Pacote: não cita; a 001 só tinha rotas estáticas.
- Correção: `AppShell` envolve `AppSidebar` em `<Suspense>` com `AppSidebarView` sem item ativo como
  `fallback`; `AppSidebar` continua com a mesma assinatura. A página de edição envolve o conteúdo em
  `<Suspense>` (cabeçalho genérico + "Cargando…"). Vale para toda change seguinte com rota dinâmica.
  Não é decisão: só há um jeito de ler a URL no layout com `cacheComponents` sem desligar o prerender.

## Decisões

### D-003-01 — Onde ficam os arquivos enviados

- Change: 003-main-emergencytypes · Achados: A-17, A-003-04 · Data: 2026-12-17
- Impacto: médio · Confiança: média
- Depende de: D-23 · Commit: (preenchido ao arquivar)

**Cenário:** O administrador cadastra o tipo "Derrame de crudo" com o ícone `derrame.png`. O app do técnico de campo precisa abrir `https://fauna.example/media/emergencies/7/derrame.png` sem login, e o arquivo precisa sobreviver a uma nova versão do contêiner.

**Evidência:** `main/models.py` (`FileSystemStorage(location=MEDIA_ROOT)`, `upload_to=emergencies/<id>/<arquivo>`); D-23 (volume de uploads, caminho por variável em `.env.example`); nenhuma change anterior criou armazenamento.

**Opções**
- [x] **A (recomendo):** pasta em disco definida por `MEDIA_ROOT` (padrão `./data/media`), servida por `GET /media/[...path]` pública, com o caminho do legado `emergencies/<id>/<nome-saneado>` e o id real; módulo `lib/media.ts` reutilizável pela 032 e outras ← **escolhida**
- [ ] **B:** gravar em `public/` do Next
- [ ] **C:** gravar o binário no sqlite

**Por que A:** é o modelo do legado (disco + URL pública) e já casa com o volume de uploads da D-23. `public/` não serve arquivos novos depois do build e não fica num volume; no banco, o sqlite cresce com binários e a URL deixa de ser um arquivo. O custo é manter uma rota que serve arquivo com proteção contra `..` no caminho.

**Se trocar depois:** mudar `lib/media.ts` e a rota `/media`; os caminhos gravados na tabela continuam válidos.

**Revisão do João:** pendente

### D-003-02 — Que arquivo aceitar em Ícone e Marcador

- Change: 003-main-emergencytypes · Achados: A-17 · Data: 2026-12-17
- Impacto: médio · Confiança: média
- Depende de: D-003-01 · Commit: (preenchido ao arquivar)

**Cenário:** Alguém envia `icone.svg` com um script dentro, ou um PDF de 40 MB, como ícone. O arquivo seria servido no mesmo endereço do sistema.

**Evidência:** `main/models.py` `FileField` (aceita qualquer arquivo); `icon_tag`/`market_tag` mostram como `<img>`; o app usa como imagem.

**Opções**
- [x] **A (recomendo):** só PNG, JPEG, GIF e WEBP, verificados pelo conteúdo do arquivo, até 5 MB; servidos com o tipo certo e `X-Content-Type-Options: nosniff` ← **escolhida**
- [ ] **B:** qualquer arquivo, como o legado
- [ ] **C:** só PNG

**Por que A:** o campo só é usado como imagem; aceitar qualquer arquivo (B) abre um SVG/HTML com script servido na mesma origem. C recusaria ícones JPEG que o legado aceita. O custo é recusar um SVG que o legado aceitaria; o limite de 5 MB não vem do legado.

**Se trocar depois:** ajustar a lista de tipos e o limite em `lib/media.ts` e os testes.

**Revisão do João:** pendente

### D-003-03 — Imagens padrão de marcador por cor

- Change: 003-main-emergencytypes · Achados: A-18, A-003-05 · Data: 2026-12-17
- Impacto: baixo · Confiança: baixa
- Depende de: nenhuma · Commit: (preenchido ao arquivar)

**Cenário:** O mapa mostra uma emergência do tipo "Fauna atropellada" com cor `orange`. O legado aponta para `/static/images/markers/orange.png`, mas esse arquivo não veio no material do legado.

**Evidência:** `main/models.py` `market_tag` e `default_marker_url`; `listSourceFiles` sem as imagens (não verificado o desenho original).

**Opções**
- [x] **A (recomendo):** 7 PNG próprios (alfinete de 48×48 px na cor) em `public/static/images/markers/<cor>.png`, o mesmo caminho do legado ← **escolhida**
- [ ] **B:** SVG gerado na hora pela cor
- [ ] **C:** sem imagem padrão; tipo sem Marcador fica sem pino

**Por que A:** mantém a URL e o formato do legado, que o app pode ter guardado. B troca a extensão; C perde um comportamento do legado. O custo é que o desenho não é o original; quem tiver os PNG do legado só substitui os arquivos.

**Se trocar depois:** trocar os 7 arquivos; nada no código muda.

**Revisão do João:** pendente

### D-003-04 — Rótulos das cores do marcador em espanhol

- Change: 003-main-emergencytypes · Achados: A-10, A-17 · Data: 2026-12-17
- Impacto: baixo · Confiança: média
- Depende de: nenhuma · Commit: (preenchido ao arquivar)

**Cenário:** No select "Color del marcador", o legado mostra "Blue", "Sky", "Yellow" para um administrador que lê espanhol.

**Evidência:** `main/models.py` `MARKER_COLORS` com rótulos em inglês; `config.yaml` (artefatos em es-ES) e A-10 (rótulos em espanhol).

**Opções**
- [x] **A (recomendo):** valores gravados iguais ao legado (`blue`…`yellow`), rótulos "Azul", "Verde", "Naranja", "Morado", "Rojo", "Celeste", "Amarillo" ← **escolhida**
- [ ] **B:** rótulos em inglês como o legado

**Por que A:** o dado é o mesmo do legado; só o texto da tela muda, seguindo A-10. O custo é uma diferença visual em relação ao admin antigo.

**Se trocar depois:** só o mapa de rótulos em `lib/emergency-types.ts`.

**Revisão do João:** pendente

### D-003-05 — Guarda de staff enquanto a 035 anda em paralelo

- Change: 003-main-emergencytypes · Achados: A-07 · Data: 2026-12-17
- Impacto: alto · Confiança: média
- Depende de: D-04, D-06 · Commit: (preenchido ao arquivar)

**Cenário:** A 003 e a 035 (login) estão no mesmo grupo. Se a 003 ficar pronta antes, `PATCH /api/main_emergencytypes/3` não tem `requireStaff()` para chamar; depois do Juntar, um usuário comum alteraria tipos de emergência, e `/media/...` seria redirecionado ao login pelo middleware da 035.

**Evidência:** `035/design.md` (`requireStaff()` no layout e em cada route handler; rotas públicas declaradas por outras changes; tipos de emergência `AllowAny`); `app/(app)/(admin)/layout.tsx` (a 035 põe a guarda); grupo 2 em `orquestracao/grupo.json`.

**Opções**
- [x] **A (recomendo):** no início de Implementar, merge da `build/volund`; se `lib/auth/guards.ts` existir, cada handler de `/api/main_emergencytypes` chama `requireStaff`/`requireApiUser` (`// RK` não há; comentário `// D-06`) e `/media/` e `/api/main/emergencies/` entram na lista de rotas públicas da 035. Se não existir, implementa o resto, deixa `// TODO(035): requireStaff` em cada handler e escreve os testes de acesso como testes reais com `skipIf` enquanto `lib/auth/guards.ts` não existe: depois do merge com a 035 eles rodam e falham até a guarda existir, e o Juntar devolve a change ← **escolhida**
- [ ] **B:** a 003 espera a 035 ser arquivada antes de implementar
- [ ] **C:** a 003 cria a própria guarda

**Por que A:** não trava a change e nunca deixa a API aberta na `build/volund` sem um teste vermelho apontando. B depende de a esteira saber esperar, o que o Loop atual não faz; C duplica `lib/auth/guards.ts` e dá conflito no merge com a 035. O custo é uma devolução possível no Juntar se a 003 terminar antes da 035.

**Se trocar depois:** só os handlers da 003 e a lista de rotas públicas.

**Revisão do João:** pendente

## Linhas para o `config.yaml` (Planejar copia)

- D-003-01 Arquivos enviados: pasta MEDIA_ROOT (padrão ./data/media) servida pública em /media/[...path], caminho emergencies/<id>/<nome> com o id real; lib/media.ts reutilizável.
- D-003-02 Ícone e Marcador aceitam só PNG, JPEG, GIF e WEBP (verificados pelo conteúdo), até 5 MB, servidos com nosniff.
- D-003-03 Imagens padrão de marcador: 7 PNG próprios 48×48 em public/static/images/markers/<cor>.png (originais do legado não disponíveis).
- D-003-04 Cores do marcador: valores do legado (blue…yellow), rótulos em espanhol (Azul, Verde, Naranja, Morado, Rojo, Celeste, Amarillo).
- D-003-05 Guarda de staff da 003: usa requireStaff da 035 se já juntada; senão TODO(035) e testes de acesso com skipIf sem lib/auth/guards.ts, que falham depois do merge até a guarda existir.
