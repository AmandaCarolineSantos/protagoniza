# Ampliação do Catálogo — Pesquisa e Auditoria PUCRS Online

- **Data da pesquisa e verificação:** `2026-12-26`
- **Fonte oficial principal:** `https://online.pucrs.br/cursos/formacao-gratuita` (páginas `?page=1` a `?page=4`, 22 filtros de área e `https://online.pucrs.br/central-de-duvidas?section=cursos-de-extensao`)
- **Situação da migration `V17__add_pucrs_free_courses.sql`:** **Não gerada** — decisão da participante registrada abaixo (Opção C).

---

## 0. Decisão da participante (`2026-12-26`) — Opção C aprovada

A participante aprovou a **Opção C**:

- Os **31 cursos aderentes da PUCRS Online** permanecem **pendentes de confirmação oficial da carga horária** (`10 horas-aula` sem equivalência em minutos informada pela instituição).
- **Nenhuma conversão de horas-aula em minutos** será feita sem confirmação oficial da PUCRS Online.
- **Não foi gerada a migration `V17`**, os cursos **não foram importados** e **não houve alteração no banco de dados nem nos contratos da aplicação** (importador, entidades, DTOs e endpoints permanecem inalterados).
- O catálogo vigente continua sendo o da `V14`: **6 instituições, 150 cursos, 367 vínculos curso–competência, 146 competências cobertas e 19 sem curso**.
- Os critérios de catálogo previamente aprovados (gratuidade confirmada, carga horária positiva obrigatória, certificado classificado, URL oficial individual) foram mantidos.
- Os relatórios desta pesquisa ficam preservados em `docs/catalogo/auditoria/pucrs/` como base para importação futura, caso a PUCRS Online confirme oficialmente a equivalência da hora-aula.

**Próximo passo condicionado:** obter confirmação oficial por escrito da PUCRS Online (ex.: canal de atendimento ou regulamento de extensão) sobre a duração da hora-aula dos cursos gratuitos; somente então revalidar as 31 ofertas (disponibilidade pode mudar, pois são anunciadas como `"Oferta por tempo limitado"`) e submeter nova proposta de migration incremental à participante.

---

## 1. Achado Crítico — Pendência de Equivalência da Carga Horária (`10 horas-aula`)

Durante a verificação exaustiva em todas as 45 páginas de cursos gratuitos ativos da PUCRS Online, na Central de Dúvidas (`?section=cursos-de-extensao`), em `/como-funciona`, `/institucional`, `/cursos/certificacao` e nas páginas legadas `/formacao-gratuita/*`:

1. **Todos os 45 cursos gratuitos ativos anunciam exatamente `10 horas-aula`.**
2. **Nenhuma página da PUCRS Online informa a equivalência em minutos** (`60 min`, `50 min` ou `45 min`) nem especifica se o certificado de extensão emite `10h` relógio (`600 min`) ou `10 horas-aula` de `45 min` (`450 min`). A Central de Dúvidas informa apenas: *"Sim, é emitido um certificado digital de conclusão do curso de extensão, com carga horária conforme informações que constam no site de cada curso."*
3. No Guia Acadêmico geral da PUCRS (ensino presencial), 1 hora-aula equivale a `45 minutos`, enquanto os cursos gratuitos da PUCRS Online combinam cerca de 3 horas de videoaulas gravadas com livro/materiais complementares sem explicitar a conversão em minutos.

Em cumprimento estrito à regra definida pela participante:

> *"Não converta automaticamente 10 horas-aula em 600 minutos sem verificar a unidade utilizada. Se a equivalência não puder ser confirmada, registre o curso como pendência de verificação, sem incluí-lo na estimativa de desenvolvimento."*

**Decisão tomada nesta etapa:**

- **Nenhum valor de `duracao_minutos` foi inventado ou presumido.**
- A migration `V17__add_pucrs_free_courses.sql` **não foi gerada** com duração artificial, e o contrato do importador (`duracao_minutos >= 1`) não foi alterado sem autorização.
- Todos os **31 cursos aderentes às 165 competências** foram auditados, mapeados e registrados com pendência explícita de carga horária em `docs/catalogo/auditoria/pucrs/cursos_pucrs_elegiveis.csv`.

### Opções para decisão da participante antes de gerar `V17__add_pucrs_free_courses.sql`

- **Opção A (recomendada para respeitar integralmente a regra sem inventar minutos):** Autorizar a importação dos 31 cursos com `duration_minutes = NULL` (que o banco e a aplicação já suportam: o curso é exibido e recomendado normalmente com o aviso *"Carga horária indisponível"* e **não é contabilizado na estimativa de tempo de estudo**). Exigiria apenas um flag explícito ou aceite controlado no importador para pendência documentada.
- **Opção B:** Confirmar junto à PUCRS Online (ou aprovar explicitamente) uma equivalência oficial em minutos (por exemplo, `450` min se adotada a hora-aula de 45 min do Guia Acadêmico da PUCRS, ou `600` min se confirmado que o certificado emite 10h relógio) e então gerar `V17` com `duracao_minutos` preenchido.
- **Opção C:** Manter todos os cursos da PUCRS Online como pendentes de verificação até resposta oficial por escrito da instituição, sem gerar `V17` neste momento.

---

## 2. Regras Oficiais Verificadas na PUCRS Online

| Aspecto | Evidência oficial verificada em `online.pucrs.br` (`2026-12-26`) |
| --- | --- |
| **Total no catálogo oficial** | **45 cursos gratuitos ativos** (`?page=1` a `?page=4`: 12 + 12 + 12 + 9; `?page=5` retorna `"Nenhum curso encontrado"`). Os 22 filtros por área não adicionam cursos fora dos 45. |
| **Gratuidade do conteúdo** | 100% gratuito (`"Formação Gratuita"`, botão `"inscreva-se gratuitamente"`), sem exigência de assinatura paga, graduação ou pós-graduação. *(Observação: o FAQ no rodapé das páginas modernas exibe por padrão texto genérico de pós-graduação/MBA; as regras oficiais de cursos livres/extensão constam em `/central-de-duvidas?section=cursos-de-extensao` e nas páginas legadas `/formacao-gratuita/*`.)* |
| **Certificado** | **`GRATUITO`** — modal de inscrição intitulado `"Certificação Gratuita"`; Central de Dúvidas confirma emissão gratuita de certificado digital de extensão ao assistir 75% das videoaulas, sem avaliações e sem taxa de emissão. |
| **Carga horária** | **`10 horas-aula`** em todos os 45 cursos — **equivalência em minutos não confirmada oficialmente**. |
| **Prazo de inscrição e acesso** | Inscrição anuncia apenas `"Oferta por tempo limitado"` (sem data limite fixa -> `data_limite_inscricao` vazia). Após inscrição, acesso por 3 meses segundo a Central de Dúvidas. |
| **Modalidade e idioma** | 100% online (aulas gravadas), Português do Brasil (`pt-BR`). |

---

## 3. Verificação Individual dos 9 Candidatos Iniciais

| # | Curso candidato | Situação em `2026-12-26` | URL canônica oficial |
| ---: | --- | --- | --- |
| 1 | Gestão do Conhecimento e Transformação Digital | **Ativo e aderente** (pendente carga horária) | `https://online.pucrs.br/curso/formacao-gratuita/gestao-conhecimento-transformacao-digital` |
| 2 | Métricas e Mensuração de Resultados no Ambiente Digital | **Ativo e aderente** (pendente carga horária) | `https://online.pucrs.br/curso/formacao-gratuita/metricas-e-mensuracao-de-resultados-no-ambiente-digital` |
| 3 | Comunicação Não Violenta, Empatia e Cooperação | **Indisponível (Rejeitado)** — redireciona para catálogo geral; `/curso/...` retorna HTTP 404 | — |
| 4 | Indústria 4.0 | **Ativo e aderente** (pendente carga horária) | `https://online.pucrs.br/curso/formacao-gratuita/industria-40` |
| 5 | Auditoria, Incertezas, Fraudes e Riscos Corporativos | **Ativo e aderente** (pendente carga horária) | `https://online.pucrs.br/curso/formacao-gratuita/auditoria-incertezas-fraudes-e-riscos-corporativos` |
| 6 | Gestão de Tecnologia: Plataforma e Ambientes Educacionais | **Indisponível (Rejeitado)** — redireciona para catálogo geral; `/curso/...` retorna HTTP 404 | — |
| 7 | Internet das Coisas, IA e a revolução conectada | **Ativo e aderente** (pendente carga horária) | `https://online.pucrs.br/curso/formacao-gratuita/internet-ia-revolucao` |
| 8 | Tecnologia e Proteção de Dados nas Relações de Trabalho | **Indisponível (Rejeitado)** — redireciona para catálogo geral; `/curso/...` retorna HTTP 404 | — |
| 9 | Mensuração de resultados | **Ativo e aderente** (pendente carga horária) | `https://online.pucrs.br/curso/formacao-gratuita/mensuracao-de-resultados` |

---

## 4. Resumo da Triagem dos 48 Cursos Pesquisados

- **Total pesquisado:** **48** (45 ativos no catálogo oficial + 3 links candidatos indisponíveis).
- **Aderentes às 165 competências (pendentes apenas de definição sobre `10 horas-aula`):** **31 cursos** (**87 vínculos curso–competência** propostos, todos `GRATUITO`, `pt-BR`, online).
- **Rejeitados:** **17 cursos**
  - **3 indisponíveis** (redirecionamento para catálogo geral / HTTP 404).
  - **14 fora do escopo das 165 competências** (História da Arte, Literatura, Psicanálise clínica, Psicologia Positiva geral, Urbanismo, Pesquisa em Saúde, Direito Penal/Previdenciário, Direitos Humanos, Neurobiologia evolutiva, Arquitetura/Cor em ambientes, Filosofia geral, Processo Civil, Burnout docente).

A lista integral com URLs, justificativas e competências está nos 6 relatórios CSV gerados em `docs/catalogo/auditoria/pucrs/`:

- `fontes_cursos_pucrs.csv`
- `cursos_pucrs_elegiveis.csv`
- `cursos_pucrs_nao_elegiveis.csv`
- `cobertura_competencias_antes_depois.csv`
- `cobertura_por_area_antes_depois.csv`
- `competencias_sem_curso.csv`

---

## 5. Projeção de Cobertura (Antes — Atual `V14` vs. Projeção com os 31 Cursos PUCRS Online)

### 5.1. Consolidado Geral

| Métrica | Antes (Atual `V14`, confirmado) | Projeção Depois (+31 PUCRS Online) |
| --- | ---: | ---: |
| Instituições | 6 | 7 |
| Cursos cadastrados | 150 | 181 (+31) |
| Vínculos curso–competência | 367 | 454 (+87) |
| Competências cobertas (todos os cadastrados) | 146 / 165 (88,5%) | 148 / 165 (89,7%) |
| Competências cobertas (ofertas abertas em 26/12/2026) | 146 / 165 (88,5%) | 148 / 165 (89,7%) |
| Competências cobertas após encerramento IFRS 2026B (`> 31/12/2026`) | 129 / 165 (78,2%) | 137 / 165 (83,0%) |
| Competências cobertas com certificado gratuito | 121 / 165 (73,3%) | 129 / 165 (78,2%) |
| Competências sem curso | 19 | 17 |

- **2 competências atualmente sem curso que passariam a ter cobertura:** `Gestão de Operações` e `Desenvolvimento Infantil`.
- **6 competências hoje dependentes exclusivamente do IFRS 2026B que ganhariam cobertura perene:** `Educação Inclusiva`, `Gestão Logística`, `Gestão de Suprimentos`, `Legislação Tributária`, `Rotinas de Recursos Humanos` e `Treinamento e Desenvolvimento`.

### 5.2. Projeção por Área Profissional

| Área profissional | Total competências | Antes (Atual) | Projeção Depois | Pós-IFRS Antes | Pós-IFRS Projeção |
| --- | ---: | ---: | ---: | ---: | ---: |
| Administração e Gestão | 31 | 31 (100,0%) | 31 (100,0%) | 30 | 30 |
| Comercial e Atendimento | 24 | 23 (95,8%) | 23 (95,8%) | 22 | 22 |
| Educação | 27 | 25 (92,6%) | 26 (96,3%) | 22 | 24 |
| Financeiro e Contabilidade | 30 | 24 (80,0%) | 24 (80,0%) | 20 | 21 |
| Logística e Operações | 26 | 20 (76,9%) | 21 (80,8%) | 14 | 17 |
| Marketing e Comunicação | 30 | 30 (100,0%) | 30 (100,0%) | 30 | 30 |
| Recursos Humanos | 29 | 26 (89,7%) | 26 (89,7%) | 24 | 26 |
| Tecnologia da Informação | 40 | 39 (97,5%) | 39 (97,5%) | 37 | 37 |

---

## 6. Procedimento de Revalidação Futura

Como a PUCRS Online anuncia `"Oferta por tempo limitado"` sem data limite explícita (e 3 dos 9 links candidatos iniciais já não estão mais ativos):

1. Revisar mensalmente as URLs canônicas em `https://online.pucrs.br/curso/formacao-gratuita/<slug>` sem scraping automatizado.
2. Caso algum curso passe a redirecionar para o catálogo geral (`/cursos/formacao-gratuita`) ou retorne `404`, aplicar migration Flyway incremental definindo `enrollment_deadline` para uma data anterior (retirando de novas recomendações sem apagar o histórico de metas das usuárias).
3. Atualizar `last_verified_at` sempre que uma oferta for reconferida.
