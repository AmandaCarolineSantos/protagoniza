# Proposta de Ampliação do Catálogo de Tecnologia da Informação

**Branch:** `feat/ampliacao-catalogo-ti` (a partir do commit `1e113fe` em produção)  
**Data da auditoria e verificação individual:** `2026-12-28`  
**Status:** **Aguardando aprovação da participante** (nenhuma migration gerada, nenhum dado importado, VPS intacta)

---

## 1. Auditoria do catálogo atual de TI (`V1`–`V19`)

O catálogo em produção possui **8 áreas**, **80 profissões**, **165 competências**, **574 sinônimos**, **400 vínculos profissão–competência**, **150 cursos gratuitos** e **6 instituições** (`EV.G`, `Fundação Bradesco`, `IFRS`, `Santander Open Academy`, `Sebrae`, `Udemy`).

Na área **Tecnologia da Informação**, há **10 profissões** e **40 competências distintas** (50 vínculos profissão–competência) atendidas atualmente por **68 cursos distintos** (`EV.G`: 14, `Fundação Bradesco`: 17, `IFRS`: 7, `Santander Open Academy`: 11, `Sebrae`: 2, `Udemy`: 17).

### Profissões de TI e suas 5 competências essenciais atuais
1. **Desenvolvedora Back-end:** Lógica de Programação, Programação Orientada a Objetos, Desenvolvimento de APIs REST, Banco de Dados SQL, Resolução de Problemas
2. **Desenvolvedora Front-end:** HTML e CSS, JavaScript, Desenvolvimento Web Responsivo, Frameworks Front-end, Resolução de Problemas
3. **Desenvolvedora Full Stack:** Desenvolvimento Front-end, Desenvolvimento Back-end, Desenvolvimento de APIs REST, Banco de Dados SQL, Git
4. **Analista de Dados:** Análise de Dados, Excel, Banco de Dados SQL, Business Intelligence, Pensamento Analítico
5. **Analista de Sistemas:** Levantamento de Requisitos, Modelagem de Sistemas, Banco de Dados SQL, Documentação Técnica, Comunicação
6. **Analista de Testes (QA):** Testes de Software, Automação de Testes, Testes de APIs, Documentação Técnica, Atenção aos Detalhes
7. **Analista de Segurança da Informação:** Segurança da Informação, Redes de Computadores, Gestão de Riscos, Segurança Cibernética, Pensamento Analítico
8. **Analista de Suporte Técnico:** Sistemas Operacionais, Redes de Computadores, Suporte Técnico, Atendimento ao Cliente, Resolução de Problemas
9. **UX/UI Designer:** Design de Interfaces, Pesquisa com Usuários, Prototipagem, Acessibilidade Digital, Criatividade
10. **Engenheira de Dados:** Banco de Dados SQL, Python, Processamento de Dados, ETL, Modelagem de Dados

### Lacunas críticas identificadas na auditoria
- **Competência de TI sem nenhum curso (1):** `Levantamento de Requisitos`.
- **Competências que perdem 100% da cobertura em `31/12/2026` (encerramento IFRS 2026B) (2):** `Redes de Computadores` e `Suporte Técnico`.
- **Competências com apenas 1 curso permanente (16):** `Banco de Dados SQL` (apenas minicurso de 42 min), `Python` (apenas 1 curso de 20h), `JavaScript` (apenas 1 minicurso de 133 min), `Programação Orientada a Objetos` (apenas Python), `Desenvolvimento de APIs REST` (apenas 66 min de Postman), `Frameworks Front-end` (apenas React iniciante), `Desenvolvimento Web Responsivo` (apenas 86 min de CSS), `Sistemas Operacionais` (apenas 39 min de Docker, sem Linux), `Modelagem de Dados`, `Modelagem de Sistemas`, `ETL`, `Testes de APIs`, `Segurança Cibernética`, `Acessibilidade Digital`, `Prototipagem` e `Gestão de Riscos`.
- **Verificação das 68 URLs atuais de TI:** `48` responderam HTTP `2xx`/`3xx` diretamente; `17` da Udemy retornaram `403` para cliente HTTP simples devido à proteção antibot Cloudflare (não indica link quebrado); `3` do IFRS deram timeout de 10 s (todas já com prazo final `2026-12-31`).
- **Observação relevante sobre a Fundação Bradesco (`ev.org.br`):** o catálogo ativo atual da instituição possui 46 cursos; os cursos legados de Python, Java, C#, HTML/CSS/JS, Modelagem/Banco de Dados, Redes e Hardware foram removidos do portal (retornam HTTP `404`).

---

## 2. Resumo quantitativo da proposta

| Dimensão | Atual (`V19`) | Proposto (`V20`) | Variação |
| --- | ---: | ---: | ---: |
| Instituições | 6 | **7** (+Curso em Vídeo) | +1 |
| Cursos gratuitos totais | 150 | **220** | **+70** |
| Vínculos curso–competência | 367 | **593** | **+226** (`+139` em existentes / `+87` em novas) |
| Competências cadastradas | 165 | **200** *(Alternativa A)* | **+35** (100% com ≥1 curso) |
| Sinônimos ativos | 574 | **631** | **+57** |
| Profissões / Vínculos profissão–competência | 80 / 400 | **80 / 400** | **Preservados** |
| Competências de TI sem curso | 1 | **0** | **−1 (100% cobertas)** |
| Competências de TI que perdem 100% após `31/12/2026` | 2 | **0** | **−2 (risco eliminado)** |

### Distribuição dos 70 novos cursos verificados (`2026-12-28`)
- **Por instituição:**
  - **Curso em Vídeo** *(nova instituição)*: **22 cursos** (gratuidade confirmada nas aulas; certificado `PAGO` — R$ 59 avulso / plano apoiador; sem prazo de encerramento).
  - **EV.G**: **23 cursos** (gratuidade confirmada; certificado `GRATUITO`; sem prazo de encerramento).
  - **Udemy (pt-BR)**: **25 cursos** (gratuidade confirmada `Free`; certificado `NAO_OFERECE`; sem prazo de encerramento).
  - **PUCRS Online**: **0 cursos** (mantida fora conforme decisão anterior até confirmação oficial de horas-aula em minutos).
- **Por nível de capacitação (documentado em `auditoria_cursos_ti.csv`):**
  - `Iniciante`: **42** cursos
  - `Intermediário`: **25** cursos
  - `Avançado`: **2** cursos (*Segurança Cibernética: Controles 13 a 18* da EV.G e *SQL Server Query Tuning Grátis* da Udemy)
  - `Não informado`: **1** curso (*Segurança da Informação: Módulo 02* do Curso em Vídeo — sem rótulo explícito na página)
- **Por situação do certificado:** `GRATUITO`: **23** · `PAGO`: **22** · `NAO_OFERECE`: **25** · `NAO_INFORMADO`: **0**.

---

## 3. Decisões arquiteturais propostas para aprovação

### 3.1. Competências de TI: Alternativa A (Recomendada) vs Alternativa B

| Critério | Alternativa A *(Recomendada)*: Preservar 5 essenciais/profissão + 35 competências independentes de tecnologia | Alternativa B: Alterar regra de 5 competências ou criar sub-profissões por stack |
| --- | --- | --- |
| **Regra de 5 competências / 400 vínculos** | 100% preservada (sem exigir Java + Node.js + C# + PHP ao mesmo tempo para Back-end) | Quebra a regra atual ou multiplica profissões além das 80 aprovadas |
| **Análise de currículo PDF** | Passa a reconhecer explicitamente `Java`, `Spring Boot`, `Angular`, `React`, `TypeScript`, `PostgreSQL`, `Docker`, `Kubernetes`, `Linux`, `CI/CD`, `Playwright`, `Pandas`, `Machine Learning` etc. | Também reconhece, mas acoplado a planos mais rígidos |
| **Filtro na tela de Cursos gratuitos** | Filtro `skillId` já existente passa a permitir buscar diretamente por linguagem/tecnologia **sem alterar contrato HTTP** | Exigiria novas rotas ou filtros adicionais |
| **Compatibilidade com planos e metas existentes** | 100% compatível; metas concluídas e planos existentes permanecem intactos e ganham recomendações dos 70 novos cursos | Alto risco de impacto em planos e testes quantitativos |

> **Opção conservadora disponível:** caso prefira manter exatamente **165 competências** nesta etapa, o arquivo `cursos_competencias_somente_existentes.csv` já está pronto para importar os **70 novos cursos** vinculados exclusivamente às competências existentes (`+139` vínculos).

### 3.2. Campo de nível (`Iniciante` / `Intermediário` / `Avançado`)
- **Recomendação:** manter a classificação de nível **exclusivamente na documentação de auditoria (`auditoria_cursos_ti.csv`)** nesta etapa, sem criar coluna na tabela `courses` nem alterar o contrato HTTP/Angular.
- **Justificativa:** EV.G e Curso em Vídeo não exibem metadado estruturado uniforme de nível (parte das classificações decorre da ementa/pré-requisitos), e manter o contrato atual reduz risco antes da apresentação do Sisters Build.

### 3.3. Regras de sinônimos (57 novos sinônimos sem ambiguidade)
Todos os **574 sinônimos** atuais (`V17`–`V19`) são preservados. Os **57 novos sinônimos** em `sinonimos_novos.csv` seguem estritamente a separação técnica:
- `Java` ≠ `JavaScript` · `Java` ≠ `Spring Boot` · `JavaScript` ≠ `TypeScript`
- `SQL` ≠ `MongoDB` · `Git` ≠ `GitHub` · `Linguagem C` ≠ `C++` ≠ `C#` · `Angular` ≠ `React` ≠ `Vue.js`
- Nenhuma sigla ambígua de 1 ou 2 letras (`C`, `R`, `TS`, `IA`) foi cadastrada isoladamente para evitar falsos positivos na análise de currículo PDF (`Linguagem C`, `Linguagem R`, `Linguagem TypeScript`, `IA Generativa`).

---

## 4. Arquivos CSV da proposta (prontos para auditoria e importação após aprovação)

Todos os arquivos estão em `docs/proposta-ampliacao-ti/` seguindo os cabeçalhos oficiais de `docs/catalogo/modelos/`:

1. `cursos.csv` — 70 novos cursos gratuitos verificados (`instituicao,url,titulo,descricao,duracao_minutos,gratuito,certificado,data_limite_inscricao,idioma,data_verificacao`).
2. `competencias_novas.csv` — 35 novas competências independentes de TI (`competencia`).
3. `sinonimos_novos.csv` — 57 sinônimos tecnicamente equivalentes sem ambiguidade (`competencia,sinonimo`).
4. `cursos_competencias.csv` — 226 vínculos curso–competência (139 em competências existentes + 87 nas 35 novas).
5. `cursos_competencias_somente_existentes.csv` — 139 vínculos apenas nas competências já existentes (alternativa conservadora).
6. `auditoria_cursos_ti.csv` — planilha completa com horas, nível, justificativa do nível e mapeamento de competências.
7. `cursos_descartados.csv` — 11 grupos/ofertas descartados com justificativa oficial (sem carga horária, pagos, 404 na Fundação Bradesco, `pt-PT`, ou PUCRS).

---

## 5. Lacunas residuais após a ampliação proposta

Mesmo com os 70 novos cursos verificados, algumas tecnologias específicas da lista prioritária não tiveram oferta gratuita verificada em `pt-BR` com carga horária comprovada nas fontes consultadas:
- **Sem oferta gratuita pt-BR verificada nesta rodada:** `Mockito`, `Selenium` *(única oferta gratuita encontrada na Udemy tinha `inLanguage=pt-PT`, descartada pelo critério `pt-BR`)*, `Swagger / OpenAPI` (dedicado), `Autenticação JWT` (dedicado), `Arquitetura Hexagonal` (dedicado), `Apache Kafka` / `Mensageria` (dedicado) e `OWASP` (dedicado — parcialmente coberto pelos módulos AppSec e Pentest do CIS Controls da EV.G).
- **Oracle PL/SQL:** segue coberto pela oferta IFRS até `31/12/2026`, enquanto `Banco de Dados SQL` passa a ter cobertura permanente robusta com `MySQL [40h]`, `Python + PostgreSQL`, `SQL Server Query Tuning` e `Dominando Hibernate e Spring Data JPA`.

---

## 6. Próximo passo (aguardando sua aprovação)

Confirme por favor como deseja prosseguir para eu gerar a migration `V20`, atualizar testes e rodar toda a validação automatizada:

1. **Aprovar a importação dos 70 novos cursos gratuitos** (22 Curso em Vídeo + 23 EV.G + 25 Udemy, com inclusão do **Curso em Vídeo** como 7ª instituição)?
2. **Qual opção de competências prefere?**
   - **Opção 1 (Alternativa A — Recomendada):** adicionar as **35 novas competências independentes de TI** (`165 → 200`) + **57 sinônimos** (`574 → 631`) + **226 vínculos**, preservando integralmente as **80 profissões** e **400 vínculos** atuais (5 essenciais por profissão).
   - **Opção 2 (Conservadora):** manter exatamente **165 competências** e **574 sinônimos**, importando os **70 novos cursos** vinculados apenas às competências existentes (`139` vínculos).
3. **Campo de nível:** confirmar manutenção do nível apenas na auditoria (`auditoria_cursos_ti.csv`), preservando o contrato atual de banco e API.
