# Política de Disponibilidade, Auditoria Periódica e Ciclo de Vida das Ofertas

**Última atualização:** `2026-12-30`
**Escopo:** regra oficial de disponibilidade automática por prazo (`enrollment_deadline`) no fuso `America/Sao_Paulo`, diferenciação entre cursos cadastrados (`220`) e ofertas abertas (`220` até `31/12/2026`; `192` a partir de `01/01/2027`), preservação de planos e metas das usuárias, rotina periódica somente leitura de manutenção do catálogo e procedimento de inclusão de novas turmas.

---

## 1. Regra de disponibilidade na plataforma

O backend utiliza `ConfiguracaoRelogioCursos` (`Clock.system(ZoneId.of("America/Sao_Paulo"))`) e `DisponibilidadeCursos` para avaliar todas as ofertas sem alterar o esquema do banco:

- **Oferta disponível (`enrollmentOpen = true`):** `enrollment_deadline IS NULL OR enrollment_deadline >= hoje (America/Sao_Paulo)`.
- **Último dia de inscrição:** uma oferta com `enrollment_deadline = 2026-12-31` permanece disponível durante **todo** o dia `31/12/2026` no fuso de Brasília (`America/Sao_Paulo`) e deixa de aparecer nas recomendações a partir de `00:00:00` de `01/01/2027` (`03:00:00 UTC`).
- **Aba Cursos gratuitos (`/cursos`):**
  - Exibe por padrão **somente ofertas disponíveis** (`availableOnly=true`).
  - Mostra a **contagem dinâmica real** (`total` e `institutionCount`) das ofertas e instituições distintas encontradas para todos os filtros ativos (`query`, competência, instituição, certificado gratuito e disponibilidade).
  - Permite alternar voluntariamente para *"Todas as ofertas (inclui encerradas)"* (`availableOnly=false`) para consulta histórica, mantendo filtros combinados por competência, instituição e certificado gratuito.
- **Meu plano (`/plano`) e Minhas metas (`/metas`):**
  - **Nunca** exclui cursos encerrados do banco de dados nem metas/progresso das usuárias.
  - Recomenda apenas ofertas abertas e impede adicionar novas ofertas com inscrições encerradas ao plano de estudos (`HTTP 409`).
  - **Preserva integralmente cursos já selecionados em `user_study_courses` (`V23`) mesmo após o encerramento das inscrições**, exibindo aviso claro no histórico e permitindo continuar acompanhando o andamento ou concluir o curso (pois o prazo de inscrição não equivale ao prazo de conclusão).
  - Quando uma competência faltante teve ofertas anteriores encerradas (`skillsWithExpiredOffers`), exibe aviso claro na interface:
    - Se houver alternativas gratuitas abertas para a mesma competência, exibe o aviso e lista as alternativas disponíveis.
    - Se não houver nenhuma oferta aberta no momento, informa que as ofertas anteriores encerraram e reforça que a meta da usuária permanece preservada.

---

## 2. Cursos cadastrados × ofertas disponíveis

| Categoria | Quantidade | Observação |
| --- | ---: | --- |
| **Total de cursos cadastrados (`V9` + `V14` + `V20`)** | **220** | 7 instituições (`Udemy: 54`, `EV.G: 48`, `Fundação Bradesco: 30`, `IFRS: 28`, `Curso em Vídeo: 22`, `Santander Open Academy: 20`, `Sebrae: 18`) |
| **Ofertas contínuas (`enrollment_deadline IS NULL`)** | **172** | Sem data de encerramento conhecida (`EV.G`, `Fundação Bradesco`, `Sebrae`, `Udemy`, `Curso em Vídeo`) |
| **Ofertas com prazo em 2027 (Santander Open Academy)** | **20** | Inscrições até `2027-03-31` ou `2027-06-30` |
| **Ofertas IFRS 2026B com prazo `2026-12-31`** | **28** | Permanecem disponíveis durante todo `31/12/2026` e são filtradas automaticamente por `availableOnly=true` a partir de `01/01/2027` |
| **Ofertas disponíveis após `31/12/2026`** | **192** | Cobrem **167/200 competências (83,5%)**, sendo **100% das 40 competências essenciais de TI** e **100% das 35 novas tecnologias de TI** |

---

## 3. Rotina periódica de manutenção e auditoria (somente leitura)

O script [`scripts/operacao/auditar_catalogo_cursos.py`](../scripts/operacao/auditar_catalogo_cursos.py) permite inspecionar periodicamente a saúde do catálogo **sem alterar nenhum registro automaticamente** e **sem fazer scraping abusivo**:

```bash
# Auditoria de prazos, cobertura e datas de verificação a partir do PostgreSQL (Docker)
python3 scripts/operacao/auditar_catalogo_cursos.py \
  --container-postgres protagoniza-postgres-1 \
  --janela-dias 30 \
  --max-dias-verificacao 90 \
  --saida relatorio-catalogo.md

# Simulação de virada de data (ex.: pós-encerramento do IFRS 2026B em 01/01/2027)
python3 scripts/operacao/auditar_catalogo_cursos.py \
  --container-postgres protagoniza-postgres-1 \
  --data-referencia 2027-01-01 \
  --janela-dias 90 \
  --saida relatorio-pos-ifrs.md

# Auditoria com verificação leve opcional dos links oficiais (pausa cortês entre requisições)
python3 scripts/operacao/auditar_catalogo_cursos.py \
  --container-postgres protagoniza-postgres-1 \
  --verificar-links \
  --saida relatorio-links.md
```

Em produção na VPS, a auditoria roda automaticamente **todo domingo às `04:00`** em modo somente leitura, gravando relatórios protegidos (`chmod 600`) em `/var/backups/protagoniza/auditoria-catalogo/`. Para consultar o relatório mais recente na VPS, execute `cat "$(ls -t /var/backups/protagoniza/auditoria-catalogo/auditoria_*.md | head -n 1)"` (detalhes em [deploy.md](deploy.md#8-auditoria-semanal-do-catálogo-de-cursos-somente-leitura)).

### Resultado real da auditoria executada em `2026-12-30` (e simulação `2027-01-01`)

| Indicador | Em `2026-12-30` (BRT) | Em `2027-01-01` (simulação pós-IFRS) |
| --- | ---: | ---: |
| Cursos gratuitos cadastrados | `220` | `220` |
| Ofertas disponíveis (inscrições abertas) | `220` | `192` |
| Ofertas com inscrições encerradas | `0` | `28` (IFRS 2026B) |
| Instituições com ofertas abertas | `7` | `6` (IFRS sai automaticamente das abertas) |
| Ofertas próximas do encerramento | `28` (IFRS 2026B, vencem em `2026-12-31`) | `10` (Santander Open Academy, janela 90d: `2027-03-31`) |
| Competências sem oferta disponível | `18` | `33` (`18` originais + `15` exclusivas do IFRS 2026B) |
| Ofertas sem `last_verified_at` (lote `V9`) | `71` | `71` |

---

## 4. Procedimento de pesquisa, verificação e inclusão de novas turmas

Quando uma instituição abrir novas turmas (por exemplo, **IFRS 2027A** ou novas ofertas contínuas):

1. **Pesquisa exclusivamente em fontes oficiais:** consultar diretamente o catálogo oficial da instituição (ex.: `moodle.ifrs.edu.br`, `escolavirtual.gov.br`, `ev.org.br`, `sebrae.com.br`, `santanderopenacademy.com`, `udemy.com/pt/courses/free/`, `cursoemvideo.com`). Nunca inventar URLs, cargas horárias ou certificados.
2. **Conferência individual de cada curso:** confirmar manualmente gratuidade de acesso (`is_free = true`), carga horária em minutos (`duracao_minutos >= 1` em horas-relógio), política de certificado (`GRATUITO`, `PAGO`, `NAO_OFERECE` ou `NAO_INFORMADO`), idioma (`language`), prazo de inscrição (`enrollment_deadline`, vazio quando contínuo) e data da conferência (`last_verified_at`).
3. **Atualização ou inclusão via migration incremental Flyway:**
   - **Novas ofertas:** preencher `cursos.csv` e `cursos_competencias.csv` seguindo [importacao-catalogo.md](importacao-catalogo.md), validar com `py -3 -B scripts/importar_catalogo.py <pasta>` e gerar nova migration (`V23+`), sem jamais editar migrations `V1`–`V22`.
   - **Renovação de prazo de oferta existente:** criar migration incremental com `UPDATE courses SET enrollment_deadline = DATE 'AAAA-MM-DD', last_verified_at = DATE 'AAAA-MM-DD' WHERE institution = '...' AND access_url = '...';` preservando o `id` e os vínculos em `course_skills`.
4. **Validação pré-publicação:** executar `mvnw clean verify`, `ng test`, `unittest`, `validar_composicao.py`, testar restauração de backup e solicitar aprovação explícita antes do commit e deploy.

A rotina identifica:
1. **Ofertas com prazo próximo do encerramento** (padrão: 30 dias em `America/Sao_Paulo`).
2. **Ofertas com inscrições encerradas** (`enrollment_deadline < hoje`).
3. **Ofertas sem data de verificação ou desatualizadas** (`last_verified_at` nulo ou superior ao limite configurável).
4. **Competências sem nenhuma oferta gratuita disponível no momento**.
5. **Verificação opcional de links (`--verificar-links`)**, classificando sinais com cautela:
   - `HTTP 200..399` → ativo.
   - `HTTP 403`, `HTTP 429`, `HTTP 5xx` ou `timeout` → **não** tratados como indisponibilidade definitiva (bloqueio antibot ou instabilidade temporária; validar manualmente).
   - `HTTP 404` / `HTTP 410` → sinalizados como *potencialmente indisponíveis* para conferência manual antes de qualquer decisão futura.

---

## 2. Resultado da auditoria de disponibilidade (`2026-12-28`)

### Fundação Bradesco (`30` cursos cadastrados na `V14`)
- **30/30 cursos ativos (HTTP `200 OK`)**, **0 erros `404`**.
- **Esclarecimento importante:** os erros `HTTP 404` observados durante a pesquisa da ampliação de TI ocorreram apenas em **URLs legadas não cadastradas** no Protagoniza (`linguagem-de-programacao-python-basico`, `modelagem-de-dados`, `fundamentos-de-ti-hardware-e-software`), que já não fazem parte dos 46 cursos ativos do portal `ev.org.br`. Nenhum dos 30 cursos cadastrados na `V14` está indisponível.

### IFRS 2026B (`28` cursos cadastrados na `V9`, prazo `2026-12-31`)
- **13/28** responderam `HTTP 200 OK` dentro de 12 s.
- **14/28** apresentaram **timeout** (>12 s) e **1/28** retornou **`HTTP 503`** (*Assistente de Tesouraria*) — sobrecarga temporária do Moodle IFRS, **não** indisponibilidade definitiva (`404`/`410`).
- Todos os 28 cursos já possuem `enrollment_deadline = DATE '2026-12-31'` na tabela `courses` (`V10`). A partir de `2027-01-01`, deixam de ser recomendados para novas metas automaticamente (`availableOnly = true`), preservando seus registros históricos.

### Udemy (`54` cursos: `29` da `V14` + `25` da `V20`)
- Clientes HTTP automatizados recebem `HTTP 403` da camada antibot Cloudflare; a verificação individual em navegador real confirmou disponibilidade, gratuidade (`Free`) e duração oficial de todas as ofertas.

---

## 3. Classificação técnica de alertas de URL

| Sinal observado | Classificação | Ação recomendada |
| --- | --- | --- |
| `HTTP 403` (Cloudflare / WAF) | **Bloqueio antibot** | Validar manualmente no navegador; **não** desativar automaticamente |
| `HTTP 429` / `HTTP 502` / `HTTP 503` / `Timeout` | **Erro temporário / instabilidade** | Revalidar em outro horário; **não** desativar na primeira ocorrência |
| `HTTP 404` / `HTTP 410` confirmado em 2 verificações ou oferta convertida em paga | **Indisponibilidade definitiva confirmada** | Desativar de forma não destrutiva após aprovação da participante |

---

## 4. Proposta não destrutiva para ofertas definitivamente indisponíveis (sem alterar dados agora)

Para preservar integridade referencial, histórico de planos/estimativas e auditoria — **sem jamais executar `DELETE` em `courses`** — propõe-se, quando houver aprovação futura da participante:

1. **Migration incremental futura (ex.: `V23`):** adicionar em `courses`:
   - `active BOOLEAN NOT NULL DEFAULT true`
   - `unavailable_since DATE` (nulo enquanto ativa)
   - `unavailable_reason VARCHAR(255)` (ex.: `"Oferta removida em 404 confirmada"`, `"Curso convertido em pago"`)
2. **Comportamento na consulta (`availableOnly = true`):**
   - Filtrar `c.active IS TRUE AND (c.enrollment_deadline IS NULL OR c.enrollment_deadline >= CURRENT_DATE)`.
3. **Preservação histórica:**
   - Todos os registros de `courses` e `course_skills` permanecem preservados para auditoria; cursos desativados apenas deixam de aparecer nas recomendações de novas metas.
