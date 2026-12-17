# Juntar — grupo 1

Data: 2026-12-17. Branch `build/volund`. Máquina: 4 vCPU, 7,8 GiB de RAM.

| Change | Estado na entrada | Resultado | Commit de merge |
|---|---|---|---|
| 001-project-foundation | pronta (`change/001` em `f0c0da4`) | juntada e arquivada | `8384f39` (merge `--no-ff`) |

## 001-project-foundation

Merge sem conflito. `openspec archive 001-project-foundation --yes`: arquivada em
`openspec/changes/archive/2026-12-17-001-project-foundation/`; specs criadas em
`openspec/specs/app-shell/` (9 requisitos) e `openspec/specs/locale-and-formats/` (2).

### Executado depois do archive

| Comando | Resultado |
|---|---|
| `npm ci` | exit 0 |
| `npm test` (Vitest) | 9 arquivos, 49 testes passaram |
| `npm run typecheck` | exit 0 |
| `npm run lint` | exit 0 |
| `openspec validate --all --strict` | 46 itens válidos, 0 falhas |
| `npx prisma validate` | schema válido |
| `npm run test:e2e` (inclui build de produção e SQLite temporário) | 8 passaram, 4 omitidos por perfil |

Nenhum teste lia o caminho da change; nada precisou de ajuste depois do archive.
Na primeira rodada o e2e falhou porque o navegador do Playwright não estava instalado nesta
máquina; depois de `npx playwright install chromium` passou sem mudança no código.

### Não executado

- Recriar o banco a partir das migrações e comparar com o schema: o schema da 001 não tem
  `model` nem pasta de migrações (A-001-01), então não há o que comparar.
- `docker compose up --build`: não refeito nesta etapa (o cliente Docker não conecta ao serviço
  nesta máquina, como já registrado em `orquestracao/001/verificacao.md`).

### Pendente para Planejar

Atualizar o Loop (`AGENTS.md`, `orquestracao/estado.json`) para `001-project-foundation arquivada`
e copiar as decisões/achados da 001 para `ACHADOS.md` e `openspec/config.yaml`.
