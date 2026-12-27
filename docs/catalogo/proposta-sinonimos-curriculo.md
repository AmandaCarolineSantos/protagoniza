# Proposta de Sinônimos de Competências para Análise de Currículos

- **Status:** **Consolidado e aprovado pela participante (`V17` + `V19`)** — removidos inicialmente 4 termos genéricos (`CLT`, `LinkedIn`, `Compras`, `Vendas`) na `V17` (585 sinônimos) e, na auditoria final, mais 11 associações ambíguas/duplicadas na migration incremental `V19__remove_ambiguous_skill_synonyms.sql` (`Apoio Administrativo` em *Gestão Administrativa*, `GitHub`, `Instagram`, `TikTok`, `Sales`, `Informática`, `Logística`, `LGPD`, `Analista de Dados`, `Secretariado`, `Assistente Comercial`).
- **Cobertura consolidada:** **165 / 165 competências** do catálogo definitivo (`V9`), totalizando **574 sinônimos ativos** (de 589 propostos originalmente), consolidados em `docs/catalogo/auditoria/sinonimos_aprovados_curriculo.csv`.
- **Preservação:** Os 165 nomes/IDs oficiais e os 400 vínculos profissão–competência permanecem inalterados.

## Pontos de atenção recomendados para revisão da participante

Alguns termos marcados na coluna **Possíveis ambiguidades** merecem decisão explícita antes da importação:
1. `CLT` em *Legislação Trabalhista* — pode aparecer apenas como regime de contrato ("vaga CLT").
2. `LinkedIn` em *Redes Sociais* — frequentemente aparece no cabeçalho de contato do currículo, sem indicar atuação profissional com redes sociais.
3. `Compras` isolado em *Gestão de Compras* e `Vendas` isolado em *Técnicas de Vendas* — podem aparecer em nomes genéricos de departamentos.
4. Ferramentas específicas (`Figma`, `Canva`, `React`, `Angular`, `HubSpot`, `Salesforce`, `Pandas`, `Windows`) — confirmar se deseja manter como sinônimos ou restringir a termos genéricos.

## Tabela completa das 165 competências

| # (ordem V9) | Competência cadastrada | Sinônimos propostos | Justificativa | Possíveis ambiguidades |
| ---: | --- | --- | --- | --- |
| 1 | Acessibilidade Digital | WCAG, Acessibilidade Web, Web Accessibility, A11y | Siglas e termos padrao em acessibilidade web/digital. | A11y e sigla tecnica; validar se desejavel para perfis nao tecnicos. |
| 2 | Administração de Benefícios | Gestão de Benefícios, Controle de Benefícios, Benefícios Corporativos | Variacoes usuais em vagas e curriculos de DP/RH. | Baixa ambiguidade. |
| 3 | Administração Escolar | Gestão Escolar, Secretaria Escolar | Termos equivalentes na rotina administrativa educacional. | Secretaria Escolar pode ter escopo mais operacional. |
| 4 | Análise de Crédito | Concessão de Crédito, Credit Analysis, Análise Cadastral e de Crédito | Termos comuns em bancos, varejo e financeiro. | Baixa ambiguidade. |
| 5 | Análise de Custos | Gestão de Custos, Controle de Custos, Apuração de Custos, Cost Analysis | Variacoes frequentes em controladoria e financas. | Baixa ambiguidade. |
| 6 | Análise de Dados | Data Analytics, Data Analysis, Analista de Dados | Termos em ingles e variacoes frequentes em curriculos. | Analista de Dados pode aparecer como cargo e nao apenas competencia. |
| 7 | Análise de Indicadores | KPIs, Indicadores de Desempenho, Indicadores Gerenciais, Gestão por Indicadores | KPIs e sinonimo amplamente adotado em gestao. | KPI e sigla curta; ja protegida por limite de palavra. |
| 8 | Análise de Métricas Digitais | Web Analytics, Google Analytics, Métricas Digitais, GA4 | Ferramentas e termos padrao em marketing digital. | Google Analytics/GA4 sao ferramentas especificas. |
| 9 | Análise de Perfis Profissionais | Triagem de Currículos, Mapeamento de Perfil, Hunting | Atividades equivalentes em selecao de pessoas. | Hunting e mais especifico para vagas executivas. |
| 10 | Análise Financeira | Financial Analysis, Análise Econômico-Financeira | Termo em ingles e variacao tecnica. | Baixa ambiguidade. |
| 11 | Apuração de Tributos | Apuração Fiscal, Apuração de Impostos, Cálculo de Tributos, Cálculo de Impostos | Variacoes comuns em contabilidade fiscal. | Baixa ambiguidade. |
| 12 | Atendimento ao Cliente | Customer Service, Customer Support, Atendimento ao Público, SAC, Suporte ao Cliente | Termos em portugues/ingles e sigla SAC. | SAC e sigla curta; protegida por fronteira de palavra. |
| 13 | Atenção aos Detalhes | Detalhista, Cuidado com Detalhes, Rigor nos Detalhes | Formas comuns de expressar essa competencia comportamental. | Baixa ambiguidade. |
| 14 | Automação de Testes | Test Automation, Testes Automatizados, Playwright, Cypress, Selenium | Termos e ferramentas consolidadas de QA. | Ferramentas especificas podem ser omitidas se preferir termos genericos. |
| 15 | Avaliação da Aprendizagem | Avaliação Escolar, Avaliação Pedagógica, Avaliação Educacional | Termos equivalentes na pratica docente. | Baixa ambiguidade. |
| 16 | Avaliação de Desempenho | Avaliação de Performance, Performance Review, Gestão de Desempenho, Feedback 360 | Variacoes usuais em RH. | Baixa ambiguidade. |
| 17 | Banco de Dados SQL | SQL, PostgreSQL, MySQL, Oracle SQL, SQL Server, Consultas SQL | Linguagem e SGBDs relacionais mais citados em curriculos. | SQL nao confunde com NoSQL no algoritmo atual. |
| 18 | Business Intelligence | BI, Power BI, Tableau, Looker Studio, Inteligência de Negócios | Sigla, traducao e ferramentas principais. | BI exige fronteira de palavra (ja garantida). |
| 19 | Comunicação | Comunicação Interpessoal, Comunicação Assertiva, Comunicação Eficaz, Comunicação Clara | Variacoes comportamentais muito frequentes. | Evitar sinonimos muito curtos. |
| 20 | Conciliação Bancária | Conferência Bancária, Conciliação Financeira | Variacoes usadas em rotinas financeiras. | Baixa ambiguidade. |
| 21 | Conciliação Contábil | Conciliação de Contas, Conciliação Patrimonial | Termos comuns em fechamento contabil. | Baixa ambiguidade. |
| 22 | Conferência de Mercadorias | Recebimento de Mercadorias, Conferência de Carga, Conferência Física | Atividades tipicas de armazenagem e logistica. | Baixa ambiguidade. |
| 23 | Contabilidade | Ciências Contábeis, Rotinas Contábeis, Accounting | Variacoes e termo em ingles. | Baixa ambiguidade. |
| 24 | Contabilidade Básica | Noções de Contabilidade, Fundamentos de Contabilidade | Expressoes comuns em perfis de primeiro emprego. | Baixa ambiguidade. |
| 25 | Contabilidade Gerencial | Managerial Accounting, Contabilidade de Gestão | Termo em ingles e variacao direta. | Baixa ambiguidade. |
| 26 | Contas a Pagar e a Receber | Contas a Pagar, Contas a Receber, CAP e CAR, Accounts Payable, Accounts Receivable | Divisao frequente em curriculos financeiros. | CAP/CAR podem ter outros sentidos fora de financas; avaliar se manter. |
| 27 | Controladoria | Controlling, Controle Orçamentário e Gerencial | Termo em ingles e descricao funcional. | Baixa ambiguidade. |
| 28 | Controle de Expedição | Expedição de Mercadorias, Rotinas de Expedição, Despacho de Mercadorias | Variacoes comuns em centros de distribuicao. | Baixa ambiguidade. |
| 29 | Controle de Mercadorias | Movimentação de Mercadorias, Entrada e Saída de Mercadorias | Termos operacionais de estoque/loja. | Baixa ambiguidade. |
| 30 | Criatividade | Pensamento Criativo, Inovação Criativa, Creative Thinking | Variacoes comportamentais comuns. | Baixa ambiguidade. |
| 31 | CRM | HubSpot, Salesforce, RD Station CRM, Pipedrive, Gestão de CRM | Plataformas lideres e expressao composta. | Ferramentas especificas podem ser revistas pela participante. |
| 32 | Demonstrações Contábeis | DRE, Balanço Patrimonial, DFC, Demonstrativos Financeiros, Demonstrações Financeiras | Siglas e nomes dos principais relatorios contabeis. | DRE/DFC sao siglas tecnicas bem especificas. |
| 33 | Desenvolvimento Back-end | Backend, Back end, Desenvolvimento Backend, Servidor e APIs | Variacoes de grafia com/sem hifen. | Baixa ambiguidade. |
| 34 | Desenvolvimento de APIs REST | APIs REST, API REST, RESTful, REST API, Web Services REST | Variacoes de escrita em curriculos de TI. | Baixa ambiguidade. |
| 35 | Desenvolvimento Front-end | Frontend, Front end, Desenvolvimento Frontend | Variacoes de grafia com/sem hifen. | Baixa ambiguidade. |
| 36 | Desenvolvimento Infantil | Educação Infantil, Primeira Infância, Desenvolvimento da Criança | Termos usuais em pedagogia. | Baixa ambiguidade. |
| 37 | Desenvolvimento Organizacional | Cultura Organizacional, Clima Organizacional, DHO, Desenvolvimento Humano e Organizacional | Sigla e termos correlatos em RH estrategico. | DHO e sigla de RH. |
| 38 | Desenvolvimento Web Responsivo | Design Responsivo, Layout Responsivo, Responsive Design, Mobile First | Termos comuns em desenvolvimento web. | Baixa ambiguidade. |
| 39 | Design de Interfaces | UI Design, UX/UI, Interface do Usuário, User Interface | Siglas e termos padrao em produto digital. | UX/UI mistura pesquisa e interface; validar se manter. |
| 40 | Design Gráfico | Graphic Design, Criação Gráfica, Artes Gráficas, Peças Gráficas | Variacoes em portugues e ingles. | Baixa ambiguidade. |
| 41 | Design Instrucional | Instructional Design, Desenho Instrucional, Roteirização Educacional | Termos padrao em educacao corporativa e EAD. | Baixa ambiguidade. |
| 42 | Didática | Metodologias de Ensino, Didática de Ensino, Ensino-Aprendizagem | Expressoes equivalentes na area educacional. | Baixa ambiguidade. |
| 43 | Documentação Técnica | Documentação de Sistemas, Manuais Técnicos, Technical Writing | Variacoes usuais em TI e processos. | Baixa ambiguidade. |
| 44 | Edição de Vídeos | Edição de Vídeo, Adobe Premiere, CapCut, DaVinci Resolve, Video Editing | Singular/plural e softwares principais. | Softwares especificos sao opcionais. |
| 45 | Educação a Distância | EAD, Ensino a Distância, Ensino Remoto, E-learning | Sigla e variacoes muito comuns. | EAD e sigla consolidada. |
| 46 | Educação Inclusiva | Inclusão Escolar, Educação Especial, Atendimento Educacional Especializado, AEE | Termos oficiais na educacao brasileira. | Baixa ambiguidade. |
| 47 | Elaboração de Relatórios | Relatórios Gerenciais, Criação de Relatórios, Reportes Gerenciais | Variacoes frequentes em cargos administrativos/analiticos. | Baixa ambiguidade. |
| 48 | Emissão de Notas Fiscais | NF-e, NFS-e, Nota Fiscal Eletrônica, Emissão de NF | Siglas oficiais de documentos fiscais no Brasil. | Baixa ambiguidade. |
| 49 | Entrevistas por Competências | Entrevista por Competências, Entrevista Comportamental, Condução de Entrevistas | Singular/plural e variacao de RH. | Baixa ambiguidade. |
| 50 | Escrituração Contábil | Lançamentos Contábeis, Classificação Contábil, Conciliação e Escrituração | Atividades tipicas de contabilidade. | Baixa ambiguidade. |
| 51 | Escrituração Fiscal | Lançamentos Fiscais, SPED Fiscal, Obrigações Acessórias, Rotinas Fiscais | Termos de departamento fiscal. | Baixa ambiguidade. |
| 52 | Escuta Ativa | Ouvir Ativamente, Active Listening, Empatia no Atendimento | Variacoes comportamentais. | Baixa ambiguidade. |
| 53 | eSocial | E-Social, Eventos do eSocial, Obrigações do eSocial | Variacoes de grafia com/sem hifen. | Baixa ambiguidade. |
| 54 | ETL | Extract Transform Load, Integração de Dados, Pipelines de Dados, Data Pipeline | Expansao da sigla e termos de engenharia de dados. | Baixa ambiguidade. |
| 55 | Excel | Microsoft Excel, MS Excel, Planilhas Eletrônicas, Excel Avançado, Excel Intermediário | Grafias e niveis citados em curriculos. | Nao atribui nivel automaticamente; apenas reconhece a ferramenta. |
| 56 | Faturamento | Rotinas de Faturamento, Faturamento de Notas, Billing | Variacoes administrativas e em ingles. | Baixa ambiguidade. |
| 57 | Ferramentas de Design | Figma, Canva, Adobe Photoshop, Adobe Illustrator, CorelDRAW | Principais softwares de criacao visual. | Lista de ferramentas sujeita a aprovacao da participante. |
| 58 | Fluxo de Caixa | Cash Flow, Controle de Fluxo de Caixa, Projeção de Fluxo de Caixa | Termo em ingles e variacoes financeiras. | Baixa ambiguidade. |
| 59 | Folha de Pagamento | Fechamento de Folha, Cálculo de Folha, Payroll, Processamento de Folha | Variacoes comuns em DP. | Baixa ambiguidade. |
| 60 | Frameworks Front-end | Angular, React, Vue.js, Next.js | Principais frameworks front-end do mercado. | Ferramentas especificas sujeitas a aprovacao. |
| 61 | Gestão Administrativa | Administração Geral, Rotinas de Gestão Administrativa, Apoio Administrativo | Variacoes usuais em administracao. | Baixa ambiguidade. |
| 62 | Gestão de Agendas | Controle de Agenda, Organização de Agendas, Agendamento de Reuniões, Secretariado | Atividades tipicas de apoio administrativo/executivo. | Baixa ambiguidade. |
| 63 | Gestão de Cargos e Salários | Cargos e Salários, Remuneração e Benefícios, Plano de Cargos e Salários | Termos padrao de RH. | Baixa ambiguidade. |
| 64 | Gestão de Compras | Compras, Procurement, Cotação de Compras, Suprimentos e Compras | Variacoes em portugues e ingles. | A palavra isolada "Compras" pode gerar falso positivo; preferir termos compostos. |
| 65 | Gestão de Conflitos | Mediação de Conflitos, Resolução de Conflitos, Conflict Management | Variacoes comportamentais. | Baixa ambiguidade. |
| 66 | Gestão de E-commerce | E-commerce, Comércio Eletrônico, Marketplace, Loja Virtual | Termos de vendas online. | Baixa ambiguidade. |
| 67 | Gestão de Equipes | Liderança de Equipes, Coordenação de Equipes, Team Management, Gestão de Times | Variacoes comuns em cargos de lideranca. | Baixa ambiguidade. |
| 68 | Gestão de Estoque | Controle de Estoque, Inventory Management, Administração de Estoque, Giro de Estoque | Termos equivalentes em logistica e varejo. | Baixa ambiguidade. |
| 69 | Gestão de Fornecedores | Relacionamento com Fornecedores, Homologação de Fornecedores, Vendor Management | Variacoes em compras e suprimentos. | Baixa ambiguidade. |
| 70 | Gestão de Materiais | Controle de Materiais, Almoxarifado, Administração de Materiais | Termos de operacoes e almoxarifado. | Baixa ambiguidade. |
| 71 | Gestão de Operações | Operations Management, Rotinas Operacionais, Gestão Operacional | Variacoes em portugues e ingles. | Baixa ambiguidade. |
| 72 | Gestão de Pessoas | People Management, Liderança de Pessoas, Desenvolvimento de Pessoas | Termos padrao de lideranca e RH. | Baixa ambiguidade. |
| 73 | Gestão de Processos | BPM, Mapeamento de Processos, Otimização de Processos, Process Management | Sigla e termos de processos. | BPM e sigla tecnica especifica. |
| 74 | Gestão de Projetos | Gerenciamento de Projetos, Project Management, PMBOK, Cronograma de Projetos | Variacoes em portugues e ingles. | Baixa ambiguidade. |
| 75 | Gestão de Redes Sociais | Social Media, Mídias Sociais, Gerenciamento de Redes Sociais | Termos comuns em marketing digital. | Baixa ambiguidade. |
| 76 | Gestão de Relacionamento com Clientes | Relacionamento com Clientes, Customer Success, Fidelização de Clientes, Pós-venda | Variacoes comerciais e de sucesso do cliente. | Baixa ambiguidade. |
| 77 | Gestão de Riscos | Risk Management, Análise de Riscos, Compliance e Riscos, Controles Internos | Termos de auditoria, governanca e projetos. | Baixa ambiguidade. |
| 78 | Gestão de Sala de Aula | Condução de Turmas, Mediação em Sala de Aula, Regência de Classe | Expressoes usuais em docencia. | Baixa ambiguidade. |
| 79 | Gestão de Suprimentos | Supply Chain, Cadeia de Suprimentos, Planejamento de Suprimentos | Termo em ingles e equivalente em portugues. | Baixa ambiguidade. |
| 80 | Gestão de Transportes | Gestão de Frotas, Controle de Fretes, Transporte e Distribuição | Termos usuais em logistica de transporte. | Baixa ambiguidade. |
| 81 | Gestão de Tráfego Pago | Tráfego Pago, Meta Ads, Google Ads, Mídia Paga, Anúncios Online | Principais canais e termos de midia paga. | Baixa ambiguidade. |
| 82 | Gestão do Tempo | Time Management, Organização do Tempo, Priorização de Tarefas | Variacoes comportamentais. | Baixa ambiguidade. |
| 83 | Gestão Estratégica de Pessoas | People Analytics, Business Partner de RH, RH Estratégico | Termos modernos de RH estrategico. | Baixa ambiguidade. |
| 84 | Gestão Financeira | Financial Management, Administração Financeira, Controle Financeiro | Variacoes comuns em financas. | Baixa ambiguidade. |
| 85 | Gestão Logística | Logística, Operações Logísticas, Logistics Management | Termos gerais de logistica. | Baixa ambiguidade. |
| 86 | Gestão Orçamentária | Orçamento Empresarial, Budget, Controle Orçamentário, Forecast | Termos em portugues e ingles de planejamento financeiro. | Baixa ambiguidade. |
| 87 | Gestão Pedagógica | Coordenação Pedagógica, Acompanhamento Pedagógico, Supervisão Pedagógica | Funcoes e atividades da area pedagogica. | Baixa ambiguidade. |
| 88 | Git | GitHub, GitLab, Controle de Versão, Versionamento de Código | Ferramentas e conceito de versionamento. | Baixa ambiguidade. |
| 89 | Gramática e Ortografia | Língua Portuguesa, Norma Culta, Domínio da Língua Portuguesa | Variacoes comuns em redacao e revisao. | Baixa ambiguidade. |
| 90 | HTML e CSS | HTML5, CSS3, HTML/CSS, HTML, CSS | Versoes e siglas separadas. | Confirmar se HTML ou CSS isolados devem sugerir a competencia combinada. |
| 91 | Identidade Visual | Branding Visual, Manual de Marca, Brandbook, Criação de Logotipos | Termos de design de marca. | Baixa ambiguidade. |
| 92 | Informática Básica | Pacote Office, Microsoft Office, Google Workspace, Informática | Suites de escritorio citadas em curriculos. | Baixa ambiguidade. |
| 93 | Inteligência Emocional | Emotional Intelligence, Autogestão Emocional, Equilíbrio Emocional | Variacoes comportamentais. | Baixa ambiguidade. |
| 94 | Inventário | Inventário de Estoque, Contagem de Estoque, Inventário Rotativo, Balanço de Estoque | Expressoes de logistica e varejo. | Baixa ambiguidade. |
| 95 | JavaScript | JS, TypeScript, ECMAScript, Node.js | Sigla e ecossistema relacionado. | JS e sigla curta; protegida por fronteira de palavra. TypeScript/Node.js sao opcionais. |
| 96 | Legislação Trabalhista | CLT, Direito do Trabalho, Leis Trabalhistas, Reforma Trabalhista | Sigla e expressoes do ambito trabalhista brasileiro. | CLT pode aparecer apenas como regime de contrato ("vaga CLT"); avaliar remocao de CLT isolado! |
| 97 | Legislação Tributária | Direito Tributário, Leis Fiscais, ICMS, ISS, PIS/COFINS | Tributos e termos fiscais. | Tributos especificos podem ser opcionais. |
| 98 | Levantamento de Requisitos | Análise de Requisitos, Engenharia de Requisitos, Requisitos Funcionais, Histórias de Usuário | Termos de analise de sistemas e produto. | Baixa ambiguidade. |
| 99 | Liderança | Leadership, Liderança de Times, Liderança Situacional | Variacoes comuns. | Baixa ambiguidade. |
| 100 | Logística Básica | Noções de Logística, Auxiliar de Logística, Rotinas Logísticas | Termos comuns em primeiro emprego na area. | Baixa ambiguidade. |
| 101 | Lógica de Programação | Algoritmos, Estruturas de Dados, Programming Logic, Fundamentos de Programação | Base de programacao. | Baixa ambiguidade. |
| 102 | Marketing Digital | Digital Marketing, Inbound Marketing, Growth Marketing | Variacoes e vertentes principais. | Baixa ambiguidade. |
| 103 | Matemática Básica | Cálculos Básicos, Raciocínio Lógico-Matemático, Operações Matemáticas | Expressoes equivalentes. | Baixa ambiguidade. |
| 104 | Matemática Financeira | Juros Compostos, HP 12C, Cálculos Financeiros | Conceitos e calculadora padrao. | Baixa ambiguidade. |
| 105 | Melhoria Contínua | Kaizen, PDCA, Lean, Six Sigma, Otimização Contínua | Metodologias consagradas de qualidade e processos. | Baixa ambiguidade. |
| 106 | Metodologias Ágeis | Scrum, Kanban, Agile, Ágil, Sprints | Frameworks e termos do ecossistema agil. | Baixa ambiguidade. |
| 107 | Modelagem de Dados | Data Modeling, Modelo Entidade-Relacionamento, MER, DER | Termos tecnicos de banco de dados. | Baixa ambiguidade. |
| 108 | Modelagem de Processos | BPMN, Fluxograma de Processos, Bizagi, Desenho de Processos | Notacao e ferramentas de processos. | Baixa ambiguidade. |
| 109 | Modelagem de Sistemas | UML, Arquitetura de Software, Diagramas de Sistemas | Notacao e conceito correlato. | Baixa ambiguidade. |
| 110 | Negociação | Técnicas de Negociação, Negociação Comercial, Negotiation | Variacoes comerciais e comportamentais. | Baixa ambiguidade. |
| 111 | Normalização de Textos | Normas ABNT, Formatação ABNT, Padronização Textual | Normas editoriais/academicas no Brasil. | Baixa ambiguidade. |
| 112 | Operações de Caixa | Frente de Caixa, Abertura e Fechamento de Caixa, Operadora de Caixa, PDV | Rotinas de varejo e atendimento. | Baixa ambiguidade. |
| 113 | Oratória | Falar em Público, Apresentações em Público, Public Speaking | Variacoes comportamentais. | Baixa ambiguidade. |
| 114 | Organização | Organização Pessoal, Organização no Trabalho, Senso de Organização | Variacoes comportamentais. | Baixa ambiguidade. |
| 115 | Organização de Documentos | Gestão Documental, Arquivamento, Controle de Documentos, Digitalização de Documentos | Rotinas administrativas. | Baixa ambiguidade. |
| 116 | Pensamento Analítico | Perfil Analítico, Capacidade Analítica, Analytical Thinking, Visão Analítica | Variacoes muito comuns em curriculos. | Baixa ambiguidade. |
| 117 | Pesquisa com Usuários | UX Research, Pesquisa de Usuários, Entrevistas com Usuários, Testes de Usabilidade | Termos padrao de UX. | Baixa ambiguidade. |
| 118 | Pesquisa de Mercado | Market Research, Inteligência de Mercado, Análise de Concorrência | Variacoes de marketing e estrategia. | Baixa ambiguidade. |
| 119 | Pesquisa de Palavras-chave | Keyword Research, Palavras-chave, Semrush, Google Keyword Planner | Termos e ferramentas de SEO. | Baixa ambiguidade. |
| 120 | Pesquisa Salarial | Benchmark Salarial, Estudo de Remuneração, Pesquisa de Remuneração | Termos de RH/remuneracao. | Baixa ambiguidade. |
| 121 | Planejamento | Planejamento de Atividades, Planejamento Operacional, Planning | Variacoes gerais. | Baixa ambiguidade. |
| 122 | Planejamento Comercial | Estratégia Comercial, Metas Comerciais, Planejamento de Vendas | Variacoes de vendas. | Baixa ambiguidade. |
| 123 | Planejamento de Campanhas | Campanhas Publicitárias, Gestão de Campanhas, Campanhas de Marketing | Variacoes de marketing. | Baixa ambiguidade. |
| 124 | Planejamento de Conteúdo | Calendário Editorial, Estratégia de Conteúdo, Content Planning | Termos de marketing de conteudo. | Baixa ambiguidade. |
| 125 | Planejamento de Marketing | Plano de Marketing, Estratégia de Marketing, Marketing Strategy | Variacoes de marketing. | Baixa ambiguidade. |
| 126 | Planejamento de Rotas | Roteirização, Otimização de Rotas, Rotas de Entrega | Termos de logistica e distribuicao. | Baixa ambiguidade. |
| 127 | Planejamento Educacional | Planejamento de Aulas, Plano de Ensino, Planejamento Pedagógico | Termos de docencia. | Baixa ambiguidade. |
| 128 | Planejamento Estratégico | Strategic Planning, OKRs, Análise SWOT, Estratégia Empresarial | Ferramentas e termos de gestao estrategica. | Baixa ambiguidade. |
| 129 | Planejamento Financeiro | Financial Planning, Orçamento Pessoal e Empresarial, Planejamento Orçamentário | Variacoes de financas. | Baixa ambiguidade. |
| 130 | Processamento de Dados | Tratamento de Dados, Limpeza de Dados, Data Processing, Manipulação de Dados | Termos de dados e planilhas. | Baixa ambiguidade. |
| 131 | Produção Audiovisual | Captação de Vídeo, Produção de Vídeos, Roteiro Audiovisual | Termos de comunicacao/midia. | Baixa ambiguidade. |
| 132 | Produção de Conteúdo | Criação de Conteúdo, Content Creation, Conteúdo Digital | Termos de marketing/redes sociais. | Baixa ambiguidade. |
| 133 | Produção Textual | Redação, Escrita Profissional, Elaboração de Textos | Variacoes de escrita. | Baixa ambiguidade. |
| 134 | Programação Orientada a Objetos | POO, OOP, Orientação a Objetos | Siglas em portugues e ingles. | Baixa ambiguidade. |
| 135 | Prospecção de Clientes | Prospecção Ativa, Outbound, Geração de Leads, Captação de Clientes | Termos comerciais. | Baixa ambiguidade. |
| 136 | Prototipagem | Prototipação, Wireframes, Protótipos Interativos, Prototyping | Termos de UX/UI e produto. | Baixa ambiguidade. |
| 137 | Práticas Pedagógicas | Metodologias Ativas, Prática Docente, Mediação Pedagógica | Termos educacionais. | Baixa ambiguidade. |
| 138 | Python | Python 3, Pandas, Scripts em Python | Versao e biblioteca mais associada. | Pandas e biblioteca especifica; avaliar se manter. |
| 139 | Recrutamento e Seleção | R&S, Atração e Seleção, Talent Acquisition, Recrutamento | Sigla e termos de RH. | Baixa ambiguidade. |
| 140 | Redação Empresarial | Redação Corporativa, Comunicação Escrita, E-mails Corporativos, Ofícios e Relatórios | Variacoes administrativas. | Baixa ambiguidade. |
| 141 | Redação Publicitária | Copywriting, Copywriter, Textos Persuasivos | Termos de marketing e publicidade. | Baixa ambiguidade. |
| 142 | Redes de Computadores | TCP/IP, Infraestrutura de Redes, Redes LAN/WAN, Cabeamento Estruturado | Termos tecnicos de redes. | Baixa ambiguidade. |
| 143 | Redes Sociais | Instagram, LinkedIn, TikTok, Mídias Digitais | Plataformas comuns. | LinkedIn pode aparecer apenas como link de contato no cabecalho do curriculo! Avaliar remover LinkedIn isolado. |
| 144 | Resolução de Problemas | Problem Solving, Solução de Problemas, Resolução de Conflitos Técnicos | Variacoes comportamentais. | Baixa ambiguidade. |
| 145 | Revisão Textual | Revisão de Textos, Revisão Gramatical, Copidesque, Proofreading | Termos editoriais. | Baixa ambiguidade. |
| 146 | Rotinas Administrativas | Apoio Administrativo, Auxiliar Administrativo, Processos Administrativos | Termos muito frequentes em curriculos administrativos. | Baixa ambiguidade. |
| 147 | Rotinas Comerciais | Apoio Comercial, Assistente Comercial, Processos Comerciais, Elaboração de Propostas | Termos comerciais. | Baixa ambiguidade. |
| 148 | Rotinas de Departamento Pessoal | Departamento Pessoal, Admissão e Demissão, Férias e Rescisão, Ponto Eletrônico | Termos de DP (evitar sigla DP isolada por ambiguidade). | Baixa ambiguidade. |
| 149 | Rotinas de Recursos Humanos | Recursos Humanos, RH, Human Resources, Onboarding | Termos e sigla de RH. | Sigla RH protegida por fronteira de palavra. |
| 150 | Segurança Cibernética | Cibersegurança, Cybersecurity, Segurança Digital | Variacoes em portugues e ingles. | Baixa ambiguidade. |
| 151 | Segurança da Informação | LGPD, Proteção de Dados, Information Security, ISO 27001 | Normas e termos de seguranca/privacidade. | Baixa ambiguidade. |
| 152 | SEO | Search Engine Optimization, Otimização para Buscadores, Otimização SEO | Expansao da sigla. | Baixa ambiguidade. |
| 153 | Sistemas Operacionais | Windows, Linux, macOS, Ubuntu | Principais sistemas operacionais. | Windows pode aparecer em contextos genericos; avaliar. |
| 154 | Storytelling | Narrativa de Marca, Comunicação Narrativa, Brand Storytelling | Variacoes de comunicacao/marketing. | Baixa ambiguidade. |
| 155 | Suporte Técnico | Help Desk, Service Desk, Atendimento de Chamados, Suporte de TI, N1/N2 | Termos consolidados de suporte de TI. | Baixa ambiguidade. |
| 156 | Tecnologias Educacionais | EdTech, Moodle, Google Classroom, Ambientes Virtuais de Aprendizagem, AVA | Plataformas e siglas educacionais. | Baixa ambiguidade. |
| 157 | Testes de APIs | Postman, Insomnia, Testes de API, Testes de Integração de API | Ferramentas e variacoes. | Baixa ambiguidade. |
| 158 | Testes de Software | QA, Quality Assurance, Garantia de Qualidade, Testes Manuais, Testes Unitários | Sigla e termos de QA. | QA e sigla curta; protegida por fronteira de palavra. |
| 159 | Tipografia | Tipografia Digital, Hierarquia Tipográfica, Typography | Termos de design. | Baixa ambiguidade. |
| 160 | Trabalho em Equipe | Teamwork, Colaboração em Equipe, Espírito de Equipe | Variacoes comportamentais. | Baixa ambiguidade. |
| 161 | Tratamento de Áudio | Edição de Áudio, Audacity, Mixagem de Áudio, Produção de Podcast | Termos e ferramenta de audio. | Baixa ambiguidade. |
| 162 | Treinamento e Desenvolvimento | T&D, Capacitação de Equipes, Educação Corporativa, Treinamento Corporativo | Sigla e termos de RH. | Baixa ambiguidade. |
| 163 | Técnicas de Vendas | Vendas, Fechamento de Vendas, Abordagem de Vendas, Sales | Termos comerciais. | A palavra "Vendas" isolada pode aparecer no nome do departamento. |
| 164 | Vendas Consultivas | Venda Consultiva, SPIN Selling, Consultoria Comercial, Vendas B2B | Metodologia e variacoes comerciais. | Baixa ambiguidade. |
| 165 | Ética Profissional | Conduta Ética, Integridade Profissional, Compliance Ético | Variacoes comportamentais e de governanca. | Baixa ambiguidade. |
