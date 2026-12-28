# Auditoria de Disponibilidade e Proposta de Desativação de Ofertas

**Data da verificação:** `2026-12-28`  
**Escopo:** diferenciação entre cursos cadastrados (`220`) e ofertas atualmente disponíveis (`220` até `31/12/2026`; `192` a partir de `01/01/2027`), revisão das ofertas IFRS 2026B e Fundação Bradesco (`V14`), e proposta de tratamento não destrutivo para indisponibilidades definitivas futuras.

---

## 1. Cursos cadastrados × ofertas disponíveis

| Categoria | Quantidade | Observação |
| --- | ---: | --- |
| **Total de cursos cadastrados (`V9` + `V14` + `V20`)** | **220** | 7 instituições (`Udemy: 54`, `EV.G: 48`, `Fundação Bradesco: 30`, `IFRS: 28`, `Curso em Vídeo: 22`, `Santander Open Academy: 20`, `Sebrae: 18`) |
| **Ofertas contínuas (`enrollment_deadline IS NULL`)** | **172** | Sem data de encerramento conhecida (`EV.G`, `Fundação Bradesco`, `Sebrae`, `Udemy`, `Curso em Vídeo`) |
| **Ofertas com prazo em 2027 (Santander Open Academy)** | **20** | Inscrições até `2027-03-31` ou `2027-06-30` |
| **Ofertas IFRS 2026B com prazo `2026-12-31`** | **28** | Filtradas automaticamente por `availableOnly=true` a partir de `2027-01-01` |
| **Ofertas disponíveis após `31/12/2026`** | **192** | Cobrem **167/200 competências (83,5%)**, sendo **100% das 40 competências essenciais de TI** e **100% das 35 novas tecnologias de TI** |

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

1. **Migration incremental futura (ex.: `V21`):** adicionar em `courses`:
   - `active BOOLEAN NOT NULL DEFAULT true`
   - `unavailable_since DATE` (nulo enquanto ativa)
   - `unavailable_reason VARCHAR(255)` (ex.: `"Oferta removida em 404 confirmada"`, `"Curso convertido em pago"`)
2. **Comportamento na consulta (`availableOnly = true`):**
   - Filtrar `c.active IS TRUE AND (c.enrollment_deadline IS NULL OR c.enrollment_deadline >= CURRENT_DATE)`.
3. **Preservação histórica:**
   - Todos os registros de `courses` e `course_skills` permanecem preservados para auditoria; cursos desativados apenas deixam de aparecer nas recomendações de novas metas.
