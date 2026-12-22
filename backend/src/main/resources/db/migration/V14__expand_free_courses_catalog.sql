-- Gerado por scripts/importar_catalogo.py a partir de um lote aprovado.
SET LOCAL standard_conforming_strings = on;
LOCK TABLE courses IN SHARE ROW EXCLUSIVE MODE;
-- cursos.csv:2
INSERT INTO courses (institution, access_url, title, description, duration_minutes, is_free, certificate_type, language, last_verified_at) VALUES ('Fundação Bradesco', 'https://www.ev.org.br/cursos/Contabilidade-Empresarial', CASE WHEN (SELECT id FROM courses WHERE institution = 'Fundação Bradesco' AND access_url = 'https://www.ev.org.br/cursos/Contabilidade-Empresarial') IS NULL THEN 'Contabilidade Empresarial' ELSE NULL END, 'Conceitos essenciais da contabilidade empresarial, princípios contábeis e sua aplicação na gestão de empresas.', 600, true, 'GRATUITO', 'pt-BR', DATE '2026-12-22');
-- cursos.csv:3
INSERT INTO courses (institution, access_url, title, description, duration_minutes, is_free, certificate_type, language, last_verified_at) VALUES ('Fundação Bradesco', 'https://www.ev.org.br/cursos/Analise-de-Balan%C3%A7os', CASE WHEN (SELECT id FROM courses WHERE institution = 'Fundação Bradesco' AND access_url = 'https://www.ev.org.br/cursos/Analise-de-Balan%C3%A7os') IS NULL THEN 'Análise de Balanços' ELSE NULL END, 'Interpretação do Balanço Patrimonial, capital de giro, EBIT/EBITDA, fluxo de caixa e indicadores financeiros.', 600, true, 'GRATUITO', 'pt-BR', DATE '2026-12-22');
-- cursos.csv:4
INSERT INTO courses (institution, access_url, title, description, duration_minutes, is_free, certificate_type, language, last_verified_at) VALUES ('Fundação Bradesco', 'https://www.ev.org.br/cursos/educacao-financeira', CASE WHEN (SELECT id FROM courses WHERE institution = 'Fundação Bradesco' AND access_url = 'https://www.ev.org.br/cursos/educacao-financeira') IS NULL THEN 'Educação Financeira' ELSE NULL END, 'Gestão de finanças, controle de despesas, uso consciente do crédito e planejamento financeiro.', 240, true, 'GRATUITO', 'pt-BR', DATE '2026-12-22');
-- cursos.csv:5
INSERT INTO courses (institution, access_url, title, description, duration_minutes, is_free, certificate_type, language, last_verified_at) VALUES ('Fundação Bradesco', 'https://www.ev.org.br/cursos/Construindo-minha-Protecao-Financeira', CASE WHEN (SELECT id FROM courses WHERE institution = 'Fundação Bradesco' AND access_url = 'https://www.ev.org.br/cursos/Construindo-minha-Protecao-Financeira') IS NULL THEN 'Construindo minha Proteção Financeira' ELSE NULL END, 'Mapeamento de receitas, despesas e compromissos financeiros para alcançar metas com segurança.', 120, true, 'GRATUITO', 'pt-BR', DATE '2026-12-22');
-- cursos.csv:6
INSERT INTO courses (institution, access_url, title, description, duration_minutes, is_free, certificate_type, language, last_verified_at) VALUES ('Fundação Bradesco', 'https://www.ev.org.br/cursos/excel-na-pratica', CASE WHEN (SELECT id FROM courses WHERE institution = 'Fundação Bradesco' AND access_url = 'https://www.ev.org.br/cursos/excel-na-pratica') IS NULL THEN 'Excel na Prática' ELSE NULL END, 'Construção de planilhas eficientes, análise de dados e automação de rotinas no Microsoft Excel.', 960, true, 'GRATUITO', 'pt-BR', DATE '2026-12-22');
-- cursos.csv:7
INSERT INTO courses (institution, access_url, title, description, duration_minutes, is_free, certificate_type, language, last_verified_at) VALUES ('Fundação Bradesco', 'https://www.ev.org.br/cursos/microsoft-excel-2016-basico', CASE WHEN (SELECT id FROM courses WHERE institution = 'Fundação Bradesco' AND access_url = 'https://www.ev.org.br/cursos/microsoft-excel-2016-basico') IS NULL THEN 'Microsoft Excel 2016 - Básico' ELSE NULL END, 'Introdução a planilhas, formatação, gráficos, ordenação de dados, fórmulas e funções básicas.', 900, true, 'GRATUITO', 'pt-BR', DATE '2026-12-22');
-- cursos.csv:8
INSERT INTO courses (institution, access_url, title, description, duration_minutes, is_free, certificate_type, language, last_verified_at) VALUES ('Fundação Bradesco', 'https://www.ev.org.br/cursos/microsoft-excel-2016-intermediario', CASE WHEN (SELECT id FROM courses WHERE institution = 'Fundação Bradesco' AND access_url = 'https://www.ev.org.br/cursos/microsoft-excel-2016-intermediario') IS NULL THEN 'Microsoft Excel 2016 - Intermediário' ELSE NULL END, 'Criação de modelos de pastas de trabalho, funções intermediárias e elementos gráficos no Excel.', 1200, true, 'GRATUITO', 'pt-BR', DATE '2026-12-22');
-- cursos.csv:9
INSERT INTO courses (institution, access_url, title, description, duration_minutes, is_free, certificate_type, language, last_verified_at) VALUES ('Fundação Bradesco', 'https://www.ev.org.br/cursos/microsoft-excel-2016-avancado', CASE WHEN (SELECT id FROM courses WHERE institution = 'Fundação Bradesco' AND access_url = 'https://www.ev.org.br/cursos/microsoft-excel-2016-avancado') IS NULL THEN 'Microsoft Excel 2016 - Avançado' ELSE NULL END, 'Células nomeadas, subtotais, filtros avançados, importação/exportação de dados e análise de cenários.', 1800, true, 'GRATUITO', 'pt-BR', DATE '2026-12-22');
-- cursos.csv:10
INSERT INTO courses (institution, access_url, title, description, duration_minutes, is_free, certificate_type, language, last_verified_at) VALUES ('Fundação Bradesco', 'https://www.ev.org.br/cursos/github', CASE WHEN (SELECT id FROM courses WHERE institution = 'Fundação Bradesco' AND access_url = 'https://www.ev.org.br/cursos/github') IS NULL THEN 'Soluções de IA no GitHub' ELSE NULL END, 'Introdução ao GitHub, controle de versão distribuído com Git, linha de comando e colaboração em software.', 900, true, 'GRATUITO', 'pt-BR', DATE '2026-12-22');
-- cursos.csv:11
INSERT INTO courses (institution, access_url, title, description, duration_minutes, is_free, certificate_type, language, last_verified_at) VALUES ('Fundação Bradesco', 'https://www.ev.org.br/cursos/introducao-ao-scratch-linguagem-de-programacao-na-computacao-criativa', CASE WHEN (SELECT id FROM courses WHERE institution = 'Fundação Bradesco' AND access_url = 'https://www.ev.org.br/cursos/introducao-ao-scratch-linguagem-de-programacao-na-computacao-criativa') IS NULL THEN 'Introdução ao Scratch: Linguagem de Programação na Computação Criativa' ELSE NULL END, 'Conceitos introdutórios de lógica e programação em blocos na computação criativa.', 360, true, 'GRATUITO', 'pt-BR', DATE '2026-12-22');
-- cursos.csv:12
INSERT INTO courses (institution, access_url, title, description, duration_minutes, is_free, certificate_type, language, last_verified_at) VALUES ('Fundação Bradesco', 'https://www.ev.org.br/cursos/scratch-suas-extensoes-e-computacao-fisica', CASE WHEN (SELECT id FROM courses WHERE institution = 'Fundação Bradesco' AND access_url = 'https://www.ev.org.br/cursos/scratch-suas-extensoes-e-computacao-fisica') IS NULL THEN 'Scratch, suas extensões e computação física' ELSE NULL END, 'Integração entre lógica de programação, extensões do Scratch e projetos práticos educacionais.', 360, true, 'GRATUITO', 'pt-BR', DATE '2026-12-22');
-- cursos.csv:13
INSERT INTO courses (institution, access_url, title, description, duration_minutes, is_free, certificate_type, language, last_verified_at) VALUES ('Fundação Bradesco', 'https://www.ev.org.br/cursos/AI900Azure', CASE WHEN (SELECT id FROM courses WHERE institution = 'Fundação Bradesco' AND access_url = 'https://www.ev.org.br/cursos/AI900Azure') IS NULL THEN 'AI-900 - Fundamentos de IA no Azure' ELSE NULL END, 'Fundamentos de inteligência artificial no Microsoft Azure e integração em aplicações web e móveis.', 960, true, 'GRATUITO', 'pt-BR', DATE '2026-12-22');
-- cursos.csv:14
INSERT INTO courses (institution, access_url, title, description, duration_minutes, is_free, certificate_type, language, last_verified_at) VALUES ('Fundação Bradesco', 'https://www.ev.org.br/cursos/IA_pratica', CASE WHEN (SELECT id FROM courses WHERE institution = 'Fundação Bradesco' AND access_url = 'https://www.ev.org.br/cursos/IA_pratica') IS NULL THEN 'IA na Prática: Como Dados bem Estruturados fazem a Diferença' ELSE NULL END, 'Estruturação e interpretação estratégica de dados para tomada de decisão.', 120, true, 'GRATUITO', 'pt-BR', DATE '2026-12-22');
-- cursos.csv:15
INSERT INTO courses (institution, access_url, title, description, duration_minutes, is_free, certificate_type, language, last_verified_at) VALUES ('Fundação Bradesco', 'https://www.ev.org.br/cursos/fluencia', CASE WHEN (SELECT id FROM courses WHERE institution = 'Fundação Bradesco' AND access_url = 'https://www.ev.org.br/cursos/fluencia') IS NULL THEN 'FluêncIA em Inteligência Artificial' ELSE NULL END, 'Fundamentos de IA generativa e aplicações práticas de produtividade no dia a dia profissional.', 240, true, 'GRATUITO', 'pt-BR', DATE '2026-12-22');
-- cursos.csv:16
INSERT INTO courses (institution, access_url, title, description, duration_minutes, is_free, certificate_type, language, last_verified_at) VALUES ('Fundação Bradesco', 'https://www.ev.org.br/cursos/etica_IA', CASE WHEN (SELECT id FROM courses WHERE institution = 'Fundação Bradesco' AND access_url = 'https://www.ev.org.br/cursos/etica_IA') IS NULL THEN 'Ética na Era da IA' ELSE NULL END, 'Princípios éticos, normas e responsabilidade profissional no uso de tecnologias digitais.', 120, true, 'GRATUITO', 'pt-BR', DATE '2026-12-22');
-- cursos.csv:17
INSERT INTO courses (institution, access_url, title, description, duration_minutes, is_free, certificate_type, language, last_verified_at) VALUES ('Fundação Bradesco', 'https://www.ev.org.br/cursos/comunicacao_escrita', CASE WHEN (SELECT id FROM courses WHERE institution = 'Fundação Bradesco' AND access_url = 'https://www.ev.org.br/cursos/comunicacao_escrita') IS NULL THEN 'Comunicação Escrita: Ortografia, Gramática e Texto' ELSE NULL END, 'Ortografia, acentuação, crase, pontuação, verbos, pronomes e coesão textual na escrita profissional.', 960, true, 'GRATUITO', 'pt-BR', DATE '2026-12-22');
-- cursos.csv:18
INSERT INTO courses (institution, access_url, title, description, duration_minutes, is_free, certificate_type, language, last_verified_at) VALUES ('Fundação Bradesco', 'https://www.ev.org.br/cursos/introducao-a-gestao-de-projetos', CASE WHEN (SELECT id FROM courses WHERE institution = 'Fundação Bradesco' AND access_url = 'https://www.ev.org.br/cursos/introducao-a-gestao-de-projetos') IS NULL THEN 'Introdução à Gestão de Projetos' ELSE NULL END, 'Conceitos fundamentais, regras e boas práticas para planejar e executar projetos com eficiência.', 600, true, 'GRATUITO', 'pt-BR', DATE '2026-12-22');
-- cursos.csv:19
INSERT INTO courses (institution, access_url, title, description, duration_minutes, is_free, certificate_type, language, last_verified_at) VALUES ('Fundação Bradesco', 'https://www.ev.org.br/cursos/desenvolvimento-profissional', CASE WHEN (SELECT id FROM courses WHERE institution = 'Fundação Bradesco' AND access_url = 'https://www.ev.org.br/cursos/desenvolvimento-profissional') IS NULL THEN 'Desenvolvimento Profissional' ELSE NULL END, 'Autoconhecimento, planejamento de carreira e preparação para desafios do mercado de trabalho.', 480, true, 'GRATUITO', 'pt-BR', DATE '2026-12-22');
-- cursos.csv:20
INSERT INTO courses (institution, access_url, title, description, duration_minutes, is_free, certificate_type, language, last_verified_at) VALUES ('Fundação Bradesco', 'https://www.ev.org.br/cursos/Como-Conseguir-um-Novo-Emprego', CASE WHEN (SELECT id FROM courses WHERE institution = 'Fundação Bradesco' AND access_url = 'https://www.ev.org.br/cursos/Como-Conseguir-um-Novo-Emprego') IS NULL THEN 'Como Conseguir um Novo Emprego' ELSE NULL END, 'Elaboração de currículo, busca de vagas, preparação para entrevistas e perfil profissional.', 240, true, 'GRATUITO', 'pt-BR', DATE '2026-12-22');
-- cursos.csv:21
INSERT INTO courses (institution, access_url, title, description, duration_minutes, is_free, certificate_type, language, last_verified_at) VALUES ('Fundação Bradesco', 'https://www.ev.org.br/cursos/design-thinking-para-educadores', CASE WHEN (SELECT id FROM courses WHERE institution = 'Fundação Bradesco' AND access_url = 'https://www.ev.org.br/cursos/design-thinking-para-educadores') IS NULL THEN 'Design Thinking para Educadores' ELSE NULL END, 'Metodologia de design thinking aplicada à educação: descoberta, mapa de empatia, ideação e prototipagem.', 1200, true, 'GRATUITO', 'pt-BR', DATE '2026-12-22');
-- cursos.csv:22
INSERT INTO courses (institution, access_url, title, description, duration_minutes, is_free, certificate_type, language, last_verified_at) VALUES ('Fundação Bradesco', 'https://www.ev.org.br/cursos/microsoft-word-2016-basico', CASE WHEN (SELECT id FROM courses WHERE institution = 'Fundação Bradesco' AND access_url = 'https://www.ev.org.br/cursos/microsoft-word-2016-basico') IS NULL THEN 'Microsoft Word 2016 - Básico' ELSE NULL END, 'Criação, edição, formatação básica e impressão de documentos de texto no Microsoft Word.', 540, true, 'GRATUITO', 'pt-BR', DATE '2026-12-22');
-- cursos.csv:23
INSERT INTO courses (institution, access_url, title, description, duration_minutes, is_free, certificate_type, language, last_verified_at) VALUES ('Fundação Bradesco', 'https://www.ev.org.br/cursos/microsoft-word-2016-intermediario', CASE WHEN (SELECT id FROM courses WHERE institution = 'Fundação Bradesco' AND access_url = 'https://www.ev.org.br/cursos/microsoft-word-2016-intermediario') IS NULL THEN 'Microsoft Word 2016 - Intermediário' ELSE NULL END, 'Uso de imagens, tabelas, gráficos, cabeçalhos, rodapés e estilos em documentos no Word.', 720, true, 'GRATUITO', 'pt-BR', DATE '2026-12-22');
-- cursos.csv:24
INSERT INTO courses (institution, access_url, title, description, duration_minutes, is_free, certificate_type, language, last_verified_at) VALUES ('Fundação Bradesco', 'https://www.ev.org.br/cursos/microsoft-word-2016-avancado', CASE WHEN (SELECT id FROM courses WHERE institution = 'Fundação Bradesco' AND access_url = 'https://www.ev.org.br/cursos/microsoft-word-2016-avancado') IS NULL THEN 'Microsoft Word 2016 - Avançado' ELSE NULL END, 'Recursos avançados do Microsoft Word para padronização e estruturação de documentos complexos.', 480, true, 'GRATUITO', 'pt-BR', DATE '2026-12-22');
-- cursos.csv:25
INSERT INTO courses (institution, access_url, title, description, duration_minutes, is_free, certificate_type, language, last_verified_at) VALUES ('Fundação Bradesco', 'https://www.ev.org.br/cursos/word-na-pratica', CASE WHEN (SELECT id FROM courses WHERE institution = 'Fundação Bradesco' AND access_url = 'https://www.ev.org.br/cursos/word-na-pratica') IS NULL THEN 'Word na Prática' ELSE NULL END, 'Elaboração, formatação e revisão de relatórios, ofícios, memorandos, contratos e manuais.', 960, true, 'GRATUITO', 'pt-BR', DATE '2026-12-22');
-- cursos.csv:26
INSERT INTO courses (institution, access_url, title, description, duration_minutes, is_free, certificate_type, language, last_verified_at) VALUES ('Fundação Bradesco', 'https://www.ev.org.br/cursos/microsoft-powerpoint-2016-basico', CASE WHEN (SELECT id FROM courses WHERE institution = 'Fundação Bradesco' AND access_url = 'https://www.ev.org.br/cursos/microsoft-powerpoint-2016-basico') IS NULL THEN 'Microsoft PowerPoint 2016 - Básico' ELSE NULL END, 'Criação, edição e organização de apresentações visuais com imagens, formas e caixas de texto.', 480, true, 'GRATUITO', 'pt-BR', DATE '2026-12-22');
-- cursos.csv:27
INSERT INTO courses (institution, access_url, title, description, duration_minutes, is_free, certificate_type, language, last_verified_at) VALUES ('Fundação Bradesco', 'https://www.ev.org.br/cursos/microsoft-powerpoint-2016-avancado', CASE WHEN (SELECT id FROM courses WHERE institution = 'Fundação Bradesco' AND access_url = 'https://www.ev.org.br/cursos/microsoft-powerpoint-2016-avancado') IS NULL THEN 'Microsoft PowerPoint 2016 - Avançado' ELSE NULL END, 'Recursos multimídia, SmartArt, vídeo e áudio para apresentações profissionais.', 480, true, 'GRATUITO', 'pt-BR', DATE '2026-12-22');
-- cursos.csv:28
INSERT INTO courses (institution, access_url, title, description, duration_minutes, is_free, certificate_type, language, last_verified_at) VALUES ('Fundação Bradesco', 'https://www.ev.org.br/cursos/powerpoint-na-pratica', CASE WHEN (SELECT id FROM courses WHERE institution = 'Fundação Bradesco' AND access_url = 'https://www.ev.org.br/cursos/powerpoint-na-pratica') IS NULL THEN 'PowerPoint na Prática' ELSE NULL END, 'Criação de apresentações personalizadas para reuniões, projetos e palestras.', 960, true, 'GRATUITO', 'pt-BR', DATE '2026-12-22');
-- cursos.csv:29
INSERT INTO courses (institution, access_url, title, description, duration_minutes, is_free, certificate_type, language, last_verified_at) VALUES ('Fundação Bradesco', 'https://www.ev.org.br/cursos/microsoft-office-365-conhecendo-o-teams', CASE WHEN (SELECT id FROM courses WHERE institution = 'Fundação Bradesco' AND access_url = 'https://www.ev.org.br/cursos/microsoft-office-365-conhecendo-o-teams') IS NULL THEN 'Microsoft Office 365 - Conhecendo o Teams' ELSE NULL END, 'Funcionalidades do Microsoft Teams para comunicação, reuniões e colaboração em equipe.', 60, true, 'GRATUITO', 'pt-BR', DATE '2026-12-22');
-- cursos.csv:30
INSERT INTO courses (institution, access_url, title, description, duration_minutes, is_free, certificate_type, language, last_verified_at) VALUES ('Fundação Bradesco', 'https://www.ev.org.br/cursos/microsoft-office-365-conhecendo-o-outlook', CASE WHEN (SELECT id FROM courses WHERE institution = 'Fundação Bradesco' AND access_url = 'https://www.ev.org.br/cursos/microsoft-office-365-conhecendo-o-outlook') IS NULL THEN 'Microsoft Office 365 - Conhecendo o Outlook' ELSE NULL END, 'Organização de e-mails, calendários e compromissos profissionais no Microsoft Outlook.', 60, true, 'GRATUITO', 'pt-BR', DATE '2026-12-22');
-- cursos.csv:31
INSERT INTO courses (institution, access_url, title, description, duration_minutes, is_free, certificate_type, language, last_verified_at) VALUES ('Fundação Bradesco', 'https://www.ev.org.br/cursos/pmes', CASE WHEN (SELECT id FROM courses WHERE institution = 'Fundação Bradesco' AND access_url = 'https://www.ev.org.br/cursos/pmes') IS NULL THEN 'Inteligência Artificial para Pequenas e Médias Empresas' ELSE NULL END, 'Aplicação prática de IA para automação de rotinas, fluxo de caixa e campanhas de redes sociais.', 240, true, 'GRATUITO', 'pt-BR', DATE '2026-12-22');
-- cursos.csv:32
INSERT INTO courses (institution, access_url, title, description, duration_minutes, is_free, certificate_type, enrollment_deadline, language, last_verified_at) VALUES ('Santander Open Academy', 'https://app.santanderopenacademy.com/pt-BR/course/excel', CASE WHEN (SELECT id FROM courses WHERE institution = 'Santander Open Academy' AND access_url = 'https://app.santanderopenacademy.com/pt-BR/course/excel') IS NULL THEN 'Curso Santander Excel – do básico ao intermediário' ELSE NULL END, 'Fundamentos e recursos intermediários de planilhas no Excel. Vagas ilimitadas com acesso direto.', 480, true, 'GRATUITO', DATE '2027-03-31', 'pt-BR', DATE '2026-12-22');
-- cursos.csv:33
INSERT INTO courses (institution, access_url, title, description, duration_minutes, is_free, certificate_type, enrollment_deadline, language, last_verified_at) VALUES ('Santander Open Academy', 'https://app.santanderopenacademy.com/pt-BR/course/excel-intermediate-advanced-online-course', CASE WHEN (SELECT id FROM courses WHERE institution = 'Santander Open Academy' AND access_url = 'https://app.santanderopenacademy.com/pt-BR/course/excel-intermediate-advanced-online-course') IS NULL THEN 'Curso Santander Excel – do intermediário ao avançado' ELSE NULL END, 'Análise de dados, fórmulas avançadas e produtividade em planilhas no Excel.', 480, true, 'GRATUITO', DATE '2027-06-30', 'pt-BR', DATE '2026-12-22');
-- cursos.csv:34
INSERT INTO courses (institution, access_url, title, description, duration_minutes, is_free, certificate_type, enrollment_deadline, language, last_verified_at) VALUES ('Santander Open Academy', 'https://app.santanderopenacademy.com/pt-BR/course/python-programming-online-course', CASE WHEN (SELECT id FROM courses WHERE institution = 'Santander Open Academy' AND access_url = 'https://app.santanderopenacademy.com/pt-BR/course/python-programming-online-course') IS NULL THEN 'Curso Santander Introdução à programação com Python' ELSE NULL END, 'Lógica de programação, sintaxe e fundamentos práticos da linguagem Python.', 480, true, 'GRATUITO', DATE '2027-06-30', 'pt-BR', DATE '2026-12-22');
-- cursos.csv:35
INSERT INTO courses (institution, access_url, title, description, duration_minutes, is_free, certificate_type, enrollment_deadline, language, last_verified_at) VALUES ('Santander Open Academy', 'https://app.santanderopenacademy.com/pt-BR/course/python-cursor-ai-development-online-course', CASE WHEN (SELECT id FROM courses WHERE institution = 'Santander Open Academy' AND access_url = 'https://app.santanderopenacademy.com/pt-BR/course/python-cursor-ai-development-online-course') IS NULL THEN 'Curso Santander Cursor com Python: desenvolvimento inteligente com IA' ELSE NULL END, 'Desenvolvimento de software em Python com apoio de ferramentas de IA.', 480, true, 'GRATUITO', DATE '2027-06-30', 'pt-BR', DATE '2026-12-22');
-- cursos.csv:36
INSERT INTO courses (institution, access_url, title, description, duration_minutes, is_free, certificate_type, enrollment_deadline, language, last_verified_at) VALUES ('Santander Open Academy', 'https://app.santanderopenacademy.com/pt-BR/course/power-bi-intermediate-data-analysis-and-modeling', CASE WHEN (SELECT id FROM courses WHERE institution = 'Santander Open Academy' AND access_url = 'https://app.santanderopenacademy.com/pt-BR/course/power-bi-intermediate-data-analysis-and-modeling') IS NULL THEN 'Curso Santander Power BI Intermediário: Análise e Modelagem de Dados' ELSE NULL END, 'Modelagem de dados, indicadores e dashboards interativos com Power BI.', 480, true, 'GRATUITO', DATE '2027-03-31', 'pt-BR', DATE '2026-12-22');
-- cursos.csv:37
INSERT INTO courses (institution, access_url, title, description, duration_minutes, is_free, certificate_type, enrollment_deadline, language, last_verified_at) VALUES ('Santander Open Academy', 'https://app.santanderopenacademy.com/pt-BR/course/smart-decisions-data-ai-how-data-driven-businesses-think', CASE WHEN (SELECT id FROM courses WHERE institution = 'Santander Open Academy' AND access_url = 'https://app.santanderopenacademy.com/pt-BR/course/smart-decisions-data-ai-how-data-driven-businesses-think') IS NULL THEN 'Curso Santander Decisões inteligentes com dados e IA: Como pensam as empresas data-driven' ELSE NULL END, 'Cultura analítica e tomada de decisão baseada em dados nas organizações.', 120, true, 'GRATUITO', DATE '2027-06-30', 'pt-BR', DATE '2026-12-22');
-- cursos.csv:38
INSERT INTO courses (institution, access_url, title, description, duration_minutes, is_free, certificate_type, enrollment_deadline, language, last_verified_at) VALUES ('Santander Open Academy', 'https://app.santanderopenacademy.com/pt-BR/course/metrics-quality-data-preparation', CASE WHEN (SELECT id FROM courses WHERE institution = 'Santander Open Academy' AND access_url = 'https://app.santanderopenacademy.com/pt-BR/course/metrics-quality-data-preparation') IS NULL THEN 'Curso Santander Métricas, qualidade e preparação de dados' ELSE NULL END, 'Definição de métricas, qualidade e preparação de bases para análise e relatórios.', 120, true, 'GRATUITO', DATE '2027-06-30', 'pt-BR', DATE '2026-12-22');
-- cursos.csv:39
INSERT INTO courses (institution, access_url, title, description, duration_minutes, is_free, certificate_type, enrollment_deadline, language, last_verified_at) VALUES ('Santander Open Academy', 'https://app.santanderopenacademy.com/pt-BR/course/cybersecurity-fundamentals-online-course', CASE WHEN (SELECT id FROM courses WHERE institution = 'Santander Open Academy' AND access_url = 'https://app.santanderopenacademy.com/pt-BR/course/cybersecurity-fundamentals-online-course') IS NULL THEN 'Curso Santander Fundamentos de Segurança Cibernética' ELSE NULL END, 'Conceitos essenciais de proteção de sistemas, prevenção a ameaças e segurança digital.', 120, true, 'GRATUITO', DATE '2027-06-30', 'pt-BR', DATE '2026-12-22');
-- cursos.csv:40
INSERT INTO courses (institution, access_url, title, description, duration_minutes, is_free, certificate_type, enrollment_deadline, language, last_verified_at) VALUES ('Santander Open Academy', 'https://app.santanderopenacademy.com/pt-BR/course/copilot-ai-fundamentals', CASE WHEN (SELECT id FROM courses WHERE institution = 'Santander Open Academy' AND access_url = 'https://app.santanderopenacademy.com/pt-BR/course/copilot-ai-fundamentals') IS NULL THEN 'Curso Santander Copilot: Fundamentos de IA da Microsoft' ELSE NULL END, 'Uso prático de assistentes de IA no ambiente corporativo para produtividade e documentos.', 480, true, 'GRATUITO', DATE '2027-03-31', 'pt-BR', DATE '2026-12-22');
-- cursos.csv:41
INSERT INTO courses (institution, access_url, title, description, duration_minutes, is_free, certificate_type, enrollment_deadline, language, last_verified_at) VALUES ('Santander Open Academy', 'https://app.santanderopenacademy.com/pt-BR/course/google-practical-ai-for-marketing', CASE WHEN (SELECT id FROM courses WHERE institution = 'Santander Open Academy' AND access_url = 'https://app.santanderopenacademy.com/pt-BR/course/google-practical-ai-for-marketing') IS NULL THEN 'Curso Santander Google: IA prática para marketing' ELSE NULL END, 'Planejamento de conteúdo, campanhas e estratégias digitais com apoio de ferramentas do Google.', 120, true, 'GRATUITO', DATE '2027-03-31', 'pt-BR', DATE '2026-12-22');
-- cursos.csv:42
INSERT INTO courses (institution, access_url, title, description, duration_minutes, is_free, certificate_type, enrollment_deadline, language, last_verified_at) VALUES ('Santander Open Academy', 'https://app.santanderopenacademy.com/pt-BR/course/social-media-advertising', CASE WHEN (SELECT id FROM courses WHERE institution = 'Santander Open Academy' AND access_url = 'https://app.santanderopenacademy.com/pt-BR/course/social-media-advertising') IS NULL THEN 'Curso Santander Publicidade nas Redes Sociais' ELSE NULL END, 'Estratégias de anúncios, segmentação de público e gestão de campanhas em redes sociais.', 300, true, 'GRATUITO', DATE '2027-03-31', 'pt-BR', DATE '2026-12-22');
-- cursos.csv:43
INSERT INTO courses (institution, access_url, title, description, duration_minutes, is_free, certificate_type, enrollment_deadline, language, last_verified_at) VALUES ('Santander Open Academy', 'https://app.santanderopenacademy.com/pt-BR/course/marketing-automation', CASE WHEN (SELECT id FROM courses WHERE institution = 'Santander Open Academy' AND access_url = 'https://app.santanderopenacademy.com/pt-BR/course/marketing-automation') IS NULL THEN 'Curso Santander Fundamentos de Automação de Marketing' ELSE NULL END, 'Jornadas automatizadas, nutrição de leads e análise de resultados em marketing digital.', 420, true, 'GRATUITO', DATE '2027-03-31', 'pt-BR', DATE '2026-12-22');
-- cursos.csv:44
INSERT INTO courses (institution, access_url, title, description, duration_minutes, is_free, certificate_type, enrollment_deadline, language, last_verified_at) VALUES ('Santander Open Academy', 'https://app.santanderopenacademy.com/pt-BR/course/lead-with-impact', CASE WHEN (SELECT id FROM courses WHERE institution = 'Santander Open Academy' AND access_url = 'https://app.santanderopenacademy.com/pt-BR/course/lead-with-impact') IS NULL THEN 'Curso Santander Gestão eficaz de projetos e equipes' ELSE NULL END, 'Planejamento, acompanhamento de entregas e coordenação de equipes em projetos.', 480, true, 'GRATUITO', DATE '2027-03-31', 'pt-BR', DATE '2026-12-22');
-- cursos.csv:45
INSERT INTO courses (institution, access_url, title, description, duration_minutes, is_free, certificate_type, enrollment_deadline, language, last_verified_at) VALUES ('Santander Open Academy', 'https://app.santanderopenacademy.com/pt-BR/course/high-performance-leadership', CASE WHEN (SELECT id FROM courses WHERE institution = 'Santander Open Academy' AND access_url = 'https://app.santanderopenacademy.com/pt-BR/course/high-performance-leadership') IS NULL THEN 'Curso Santander Liderança de alta performance: Lições da Fórmula 1®' ELSE NULL END, 'Práticas de liderança, tomada de decisão sob pressão e desenvolvimento organizacional.', 240, true, 'GRATUITO', DATE '2027-03-31', 'pt-BR', DATE '2026-12-22');
-- cursos.csv:46
INSERT INTO courses (institution, access_url, title, description, duration_minutes, is_free, certificate_type, enrollment_deadline, language, last_verified_at) VALUES ('Santander Open Academy', 'https://app.santanderopenacademy.com/pt-BR/course/communicating-with-power-and-impact', CASE WHEN (SELECT id FROM courses WHERE institution = 'Santander Open Academy' AND access_url = 'https://app.santanderopenacademy.com/pt-BR/course/communicating-with-power-and-impact') IS NULL THEN 'Curso Santander Comunicar com impacto e influência' ELSE NULL END, 'Técnicas de comunicação clara, oratória, escuta ativa e apresentações persuasivas.', 300, true, 'GRATUITO', DATE '2027-03-31', 'pt-BR', DATE '2026-12-22');
-- cursos.csv:47
INSERT INTO courses (institution, access_url, title, description, duration_minutes, is_free, certificate_type, enrollment_deadline, language, last_verified_at) VALUES ('Santander Open Academy', 'https://app.santanderopenacademy.com/pt-BR/course/tools-for-financial-education', CASE WHEN (SELECT id FROM courses WHERE institution = 'Santander Open Academy' AND access_url = 'https://app.santanderopenacademy.com/pt-BR/course/tools-for-financial-education') IS NULL THEN 'Curso Santander Organize suas finanças e dê o primeiro passo hoje' ELSE NULL END, 'Ferramentas práticas de educação e organização financeira.', 120, true, 'GRATUITO', DATE '2027-06-30', 'pt-BR', DATE '2026-12-22');
-- cursos.csv:48
INSERT INTO courses (institution, access_url, title, description, duration_minutes, is_free, certificate_type, enrollment_deadline, language, last_verified_at) VALUES ('Santander Open Academy', 'https://app.santanderopenacademy.com/pt-BR/course/hubspot-crm-foundation-efficient-sales-process', CASE WHEN (SELECT id FROM courses WHERE institution = 'Santander Open Academy' AND access_url = 'https://app.santanderopenacademy.com/pt-BR/course/hubspot-crm-foundation-efficient-sales-process') IS NULL THEN 'Curso Santander HubSpot CRM como base de um processo comercial eficiente' ELSE NULL END, 'Estruturação de funil comercial, rotinas de vendas consultivas e uso de CRM.', 120, true, 'GRATUITO', DATE '2027-06-30', 'pt-BR', DATE '2026-12-22');
-- cursos.csv:49
INSERT INTO courses (institution, access_url, title, description, duration_minutes, is_free, certificate_type, enrollment_deadline, language, last_verified_at) VALUES ('Santander Open Academy', 'https://app.santanderopenacademy.com/pt-BR/course/customer-journey-map-build-validate', CASE WHEN (SELECT id FROM courses WHERE institution = 'Santander Open Academy' AND access_url = 'https://app.santanderopenacademy.com/pt-BR/course/customer-journey-map-build-validate') IS NULL THEN 'Curso Santander Customer Journey Map: construa e valide a jornada do seu cliente' ELSE NULL END, 'Mapeamento e validação da jornada do cliente, escuta ativa e fidelização.', 120, true, 'GRATUITO', DATE '2027-06-30', 'pt-BR', DATE '2026-12-22');
-- cursos.csv:50
INSERT INTO courses (institution, access_url, title, description, duration_minutes, is_free, certificate_type, enrollment_deadline, language, last_verified_at) VALUES ('Santander Open Academy', 'https://app.santanderopenacademy.com/pt-BR/course/uxui-design-research-strategy-and-information-architecture', CASE WHEN (SELECT id FROM courses WHERE institution = 'Santander Open Academy' AND access_url = 'https://app.santanderopenacademy.com/pt-BR/course/uxui-design-research-strategy-and-information-architecture') IS NULL THEN 'Curso Santander Design UX/UI: Pesquisa, Estratégia e Arquitetura da Informação' ELSE NULL END, 'Pesquisa com usuários, arquitetura da informação e estratégia em design de interfaces.', 240, true, 'GRATUITO', DATE '2027-06-30', 'pt-BR', DATE '2026-12-22');
-- cursos.csv:51
INSERT INTO courses (institution, access_url, title, description, duration_minutes, is_free, certificate_type, enrollment_deadline, language, last_verified_at) VALUES ('Santander Open Academy', 'https://app.santanderopenacademy.com/pt-BR/course/time-management', CASE WHEN (SELECT id FROM courses WHERE institution = 'Santander Open Academy' AND access_url = 'https://app.santanderopenacademy.com/pt-BR/course/time-management') IS NULL THEN 'Curso Santander Aprenda a gerir o seu tempo' ELSE NULL END, 'Priorização de tarefas, organização de agendas e gestão do tempo no trabalho.', 120, true, 'GRATUITO', DATE '2027-03-31', 'pt-BR', DATE '2026-12-22');
-- cursos.csv:52
INSERT INTO courses (institution, access_url, title, description, duration_minutes, is_free, certificate_type, language, last_verified_at) VALUES ('Udemy', 'https://www.udemy.com/course/git-para-iniciantes/', CASE WHEN (SELECT id FROM courses WHERE institution = 'Udemy' AND access_url = 'https://www.udemy.com/course/git-para-iniciantes/') IS NULL THEN 'Git para iniciantes' ELSE NULL END, 'Comandos fundamentais de versionamento de código e fluxo de trabalho com Git.', 64, true, 'NAO_OFERECE', 'pt-BR', DATE '2026-12-22');
-- cursos.csv:53
INSERT INTO courses (institution, access_url, title, description, duration_minutes, is_free, certificate_type, language, last_verified_at) VALUES ('Udemy', 'https://www.udemy.com/course/react-para-iniciantes-free/', CASE WHEN (SELECT id FROM courses WHERE institution = 'Udemy' AND access_url = 'https://www.udemy.com/course/react-para-iniciantes-free/') IS NULL THEN 'React para Iniciantes' ELSE NULL END, 'Conceitos introdutórios de componentes, estado e propriedades com React no front-end.', 121, true, 'NAO_OFERECE', 'pt-BR', DATE '2026-12-22');
-- cursos.csv:54
INSERT INTO courses (institution, access_url, title, description, duration_minutes, is_free, certificate_type, language, last_verified_at) VALUES ('Udemy', 'https://www.udemy.com/course/introducao-a-linguagem-html/', CASE WHEN (SELECT id FROM courses WHERE institution = 'Udemy' AND access_url = 'https://www.udemy.com/course/introducao-a-linguagem-html/') IS NULL THEN 'Introdução à Linguagem HTML' ELSE NULL END, 'Estruturação semântica de páginas web com HTML para iniciantes.', 57, true, 'NAO_OFERECE', 'pt-BR', DATE '2026-12-22');
-- cursos.csv:55
INSERT INTO courses (institution, access_url, title, description, duration_minutes, is_free, certificate_type, language, last_verified_at) VALUES ('Udemy', 'https://www.udemy.com/course/introducao-a-linguagem-css/', CASE WHEN (SELECT id FROM courses WHERE institution = 'Udemy' AND access_url = 'https://www.udemy.com/course/introducao-a-linguagem-css/') IS NULL THEN 'Introdução à linguagem CSS' ELSE NULL END, 'Estilização, layout e bases de desenvolvimento web responsivo com CSS.', 86, true, 'NAO_OFERECE', 'pt-BR', DATE '2026-12-22');
-- cursos.csv:56
INSERT INTO courses (institution, access_url, title, description, duration_minutes, is_free, certificate_type, language, last_verified_at) VALUES ('Udemy', 'https://www.udemy.com/course/introducao-ao-javascript/', CASE WHEN (SELECT id FROM courses WHERE institution = 'Udemy' AND access_url = 'https://www.udemy.com/course/introducao-ao-javascript/') IS NULL THEN 'Introdução ao JavaScript' ELSE NULL END, 'Fundamentos da linguagem JavaScript para interatividade em aplicações web.', 133, true, 'NAO_OFERECE', 'pt-BR', DATE '2026-12-22');
-- cursos.csv:57
INSERT INTO courses (institution, access_url, title, description, duration_minutes, is_free, certificate_type, language, last_verified_at) VALUES ('Udemy', 'https://www.udemy.com/course/testes-unidade-automaticos-software-junit/', CASE WHEN (SELECT id FROM courses WHERE institution = 'Udemy' AND access_url = 'https://www.udemy.com/course/testes-unidade-automaticos-software-junit/') IS NULL THEN 'Testes Unitários em Java Utilizando o JUnit' ELSE NULL END, 'Escrita e execução de testes automatizados de unidade em Java com JUnit.', 116, true, 'NAO_OFERECE', 'pt-BR', DATE '2026-12-22');
-- cursos.csv:58
INSERT INTO courses (institution, access_url, title, description, duration_minutes, is_free, certificate_type, language, last_verified_at) VALUES ('Udemy', 'https://www.udemy.com/course/fundamentos-do-postman-iniciando-com-testes-de-api/', CASE WHEN (SELECT id FROM courses WHERE institution = 'Udemy' AND access_url = 'https://www.udemy.com/course/fundamentos-do-postman-iniciando-com-testes-de-api/') IS NULL THEN 'Fundamentos do Postman: Iniciando com Testes de API' ELSE NULL END, 'Validação de requisições, respostas e automação inicial de testes de APIs REST com Postman.', 66, true, 'NAO_OFERECE', 'pt-BR', DATE '2026-12-22');
-- cursos.csv:59
INSERT INTO courses (institution, access_url, title, description, duration_minutes, is_free, certificate_type, language, last_verified_at) VALUES ('Udemy', 'https://www.udemy.com/pt/course/introducao-aos-testes-automatizados/', CASE WHEN (SELECT id FROM courses WHERE institution = 'Udemy' AND access_url = 'https://www.udemy.com/pt/course/introducao-aos-testes-automatizados/') IS NULL THEN 'Introdução aos testes automatizados' ELSE NULL END, 'Conceitos essenciais e prática inicial de automação de testes de software.', 101, true, 'NAO_OFERECE', 'pt-BR', DATE '2026-12-22');
-- cursos.csv:60
INSERT INTO courses (institution, access_url, title, description, duration_minutes, is_free, certificate_type, language, last_verified_at) VALUES ('Udemy', 'https://www.udemy.com/pt/course/mysql_phpmyadmin/', CASE WHEN (SELECT id FROM courses WHERE institution = 'Udemy' AND access_url = 'https://www.udemy.com/pt/course/mysql_phpmyadmin/') IS NULL THEN 'Introdução a banco de dados com MySQL & PHPMyAdmin' ELSE NULL END, 'Criação de tabelas, consultas SQL e administração básica de banco de dados relacional.', 42, true, 'NAO_OFERECE', 'pt-BR', DATE '2026-12-22');
-- cursos.csv:61
INSERT INTO courses (institution, access_url, title, description, duration_minutes, is_free, certificate_type, language, last_verified_at) VALUES ('Udemy', 'https://www.udemy.com/pt/course/intro_python/', CASE WHEN (SELECT id FROM courses WHERE institution = 'Udemy' AND access_url = 'https://www.udemy.com/pt/course/intro_python/') IS NULL THEN 'Introdução à linguagem Python' ELSE NULL END, 'Primeiros passos na programação em Python com exemplos práticos.', 120, true, 'NAO_OFERECE', 'pt-BR', DATE '2026-12-22');
-- cursos.csv:62
INSERT INTO courses (institution, access_url, title, description, duration_minutes, is_free, certificate_type, language, last_verified_at) VALUES ('Udemy', 'https://www.udemy.com/pt/course/masterclass-docker-para-devs/', CASE WHEN (SELECT id FROM courses WHERE institution = 'Udemy' AND access_url = 'https://www.udemy.com/pt/course/masterclass-docker-para-devs/') IS NULL THEN 'MasterClass Docker para Devs' ELSE NULL END, 'Conceitos práticos de contêineres e empacotamento de aplicações com Docker.', 39, true, 'NAO_OFERECE', 'pt-BR', DATE '2026-12-22');
-- cursos.csv:63
INSERT INTO courses (institution, access_url, title, description, duration_minutes, is_free, certificate_type, language, last_verified_at) VALUES ('Udemy', 'https://www.udemy.com/pt/course/curso-de-figma-em-portugues-gratis/', CASE WHEN (SELECT id FROM courses WHERE institution = 'Udemy' AND access_url = 'https://www.udemy.com/pt/course/curso-de-figma-em-portugues-gratis/') IS NULL THEN 'Curso de Figma em português [O mais assistido do Brasil]' ELSE NULL END, 'Interface, componentes e prototipagem de telas digitais utilizando o Figma.', 110, true, 'NAO_OFERECE', 'pt-BR', DATE '2026-12-22');
-- cursos.csv:64
INSERT INTO courses (institution, access_url, title, description, duration_minutes, is_free, certificate_type, language, last_verified_at) VALUES ('Udemy', 'https://www.udemy.com/pt/course/introducao-ao-design-uxui/', CASE WHEN (SELECT id FROM courses WHERE institution = 'Udemy' AND access_url = 'https://www.udemy.com/pt/course/introducao-ao-design-uxui/') IS NULL THEN 'Introdução ao Design UX/UI' ELSE NULL END, 'Princípios de experiência da usuária, interface digital e pesquisa com usuários.', 78, true, 'NAO_OFERECE', 'pt-BR', DATE '2026-12-22');
-- cursos.csv:65
INSERT INTO courses (institution, access_url, title, description, duration_minutes, is_free, certificate_type, language, last_verified_at) VALUES ('Udemy', 'https://www.udemy.com/pt/course/photoshop-express/', CASE WHEN (SELECT id FROM courses WHERE institution = 'Udemy' AND access_url = 'https://www.udemy.com/pt/course/photoshop-express/') IS NULL THEN 'Photoshop CC 2021: Edição de Imagens e Fotos para Iniciantes' ELSE NULL END, 'Tratamento e edição básica de imagens digitais no Adobe Photoshop.', 105, true, 'NAO_OFERECE', 'pt-BR', DATE '2026-12-22');
-- cursos.csv:66
INSERT INTO courses (institution, access_url, title, description, duration_minutes, is_free, certificate_type, language, last_verified_at) VALUES ('Udemy', 'https://www.udemy.com/pt/course/gimp_gnu-image-manipulation-program/', CASE WHEN (SELECT id FROM courses WHERE institution = 'Udemy' AND access_url = 'https://www.udemy.com/pt/course/gimp_gnu-image-manipulation-program/') IS NULL THEN 'GIMP: o editor de imagens gratuito para Windows, Linux e Mac' ELSE NULL END, 'Manipulação e edição de imagens utilizando a ferramenta gratuita GIMP.', 60, true, 'NAO_OFERECE', 'pt-BR', DATE '2026-12-22');
-- cursos.csv:67
INSERT INTO courses (institution, access_url, title, description, duration_minutes, is_free, certificate_type, language, last_verified_at) VALUES ('Udemy', 'https://www.udemy.com/pt/course/curso-canva-design/', CASE WHEN (SELECT id FROM courses WHERE institution = 'Udemy' AND access_url = 'https://www.udemy.com/pt/course/curso-canva-design/') IS NULL THEN 'Curso Canva Design (GRÁTIS)' ELSE NULL END, 'Criação de peças gráficas, identidade visual e materiais para redes sociais no Canva.', 51, true, 'NAO_OFERECE', 'pt-BR', DATE '2026-12-22');
-- cursos.csv:68
INSERT INTO courses (institution, access_url, title, description, duration_minutes, is_free, certificate_type, language, last_verified_at) VALUES ('Udemy', 'https://www.udemy.com/pt/course/seo-para-iniciantes-2018/', CASE WHEN (SELECT id FROM courses WHERE institution = 'Udemy' AND access_url = 'https://www.udemy.com/pt/course/seo-para-iniciantes-2018/') IS NULL THEN 'SEO para Iniciantes 2018' ELSE NULL END, 'Fundamentos de otimização para mecanismos de busca e pesquisa de palavras-chave.', 52, true, 'NAO_OFERECE', 'pt-BR', DATE '2026-12-22');
-- cursos.csv:69
INSERT INTO courses (institution, access_url, title, description, duration_minutes, is_free, certificate_type, language, last_verified_at) VALUES ('Udemy', 'https://www.udemy.com/pt/course/marketing-digital-para-iniciantes/', CASE WHEN (SELECT id FROM courses WHERE institution = 'Udemy' AND access_url = 'https://www.udemy.com/pt/course/marketing-digital-para-iniciantes/') IS NULL THEN 'Marketing Digital para Iniciantes' ELSE NULL END, 'Visão geral de canais digitais, planejamento de conteúdo e atração de público.', 109, true, 'NAO_OFERECE', 'pt-BR', DATE '2026-12-22');
-- cursos.csv:70
INSERT INTO courses (institution, access_url, title, description, duration_minutes, is_free, certificate_type, language, last_verified_at) VALUES ('Udemy', 'https://www.udemy.com/pt/course/mini-curso-design/', CASE WHEN (SELECT id FROM courses WHERE institution = 'Udemy' AND access_url = 'https://www.udemy.com/pt/course/mini-curso-design/') IS NULL THEN 'Mini-Curso - Descomplicando o Design para Redes Sociais' ELSE NULL END, 'Composição visual, tipografia e criação de peças gráficas para redes sociais.', 108, true, 'NAO_OFERECE', 'pt-BR', DATE '2026-12-22');
-- cursos.csv:71
INSERT INTO courses (institution, access_url, title, description, duration_minutes, is_free, certificate_type, language, last_verified_at) VALUES ('Udemy', 'https://www.udemy.com/pt/course/premiere-em-20-minutos/', CASE WHEN (SELECT id FROM courses WHERE institution = 'Udemy' AND access_url = 'https://www.udemy.com/pt/course/premiere-em-20-minutos/') IS NULL THEN 'Adobe Premiere em 20 minutos. + Aula Extra.' ELSE NULL END, 'Noções iniciais de corte, montagem e exportação de vídeos no Adobe Premiere.', 30, true, 'NAO_OFERECE', 'pt-BR', DATE '2026-12-22');
-- cursos.csv:72
INSERT INTO courses (institution, access_url, title, description, duration_minutes, is_free, certificate_type, language, last_verified_at) VALUES ('Udemy', 'https://www.udemy.com/pt/course/gravando-e-publicando-um-podcast-com-anchor-fm/', CASE WHEN (SELECT id FROM courses WHERE institution = 'Udemy' AND access_url = 'https://www.udemy.com/pt/course/gravando-e-publicando-um-podcast-com-anchor-fm/') IS NULL THEN 'Gravando e Publicando um Podcast com Anchor FM' ELSE NULL END, 'Gravação, tratamento básico de áudio e publicação de episódios em formato podcast.', 42, true, 'NAO_OFERECE', 'pt-BR', DATE '2026-12-22');
-- cursos.csv:73
INSERT INTO courses (institution, access_url, title, description, duration_minutes, is_free, certificate_type, language, last_verified_at) VALUES ('Udemy', 'https://www.udemy.com/pt/course/contabilidade-para-nao-contadores-essencial/', CASE WHEN (SELECT id FROM courses WHERE institution = 'Udemy' AND access_url = 'https://www.udemy.com/pt/course/contabilidade-para-nao-contadores-essencial/') IS NULL THEN 'contabilidade para não contadores (Essencial)' ELSE NULL END, 'Conceitos essenciais de contabilidade, lançamentos e demonstrações contábeis.', 58, true, 'NAO_OFERECE', 'pt-BR', DATE '2026-12-22');
-- cursos.csv:74
INSERT INTO courses (institution, access_url, title, description, duration_minutes, is_free, certificate_type, language, last_verified_at) VALUES ('Udemy', 'https://www.udemy.com/pt/course/excel-basico-20132016/', CASE WHEN (SELECT id FROM courses WHERE institution = 'Udemy' AND access_url = 'https://www.udemy.com/pt/course/excel-basico-20132016/') IS NULL THEN 'Excel básico 2013/2016' ELSE NULL END, 'Conceitos básicos de planilhas, células e fórmulas no Microsoft Excel.', 106, true, 'NAO_OFERECE', 'pt-BR', DATE '2026-12-22');
-- cursos.csv:75
INSERT INTO courses (institution, access_url, title, description, duration_minutes, is_free, certificate_type, language, last_verified_at) VALUES ('Udemy', 'https://www.udemy.com/pt/course/power-bi-para-todos-facil-e-simples/', CASE WHEN (SELECT id FROM courses WHERE institution = 'Udemy' AND access_url = 'https://www.udemy.com/pt/course/power-bi-para-todos-facil-e-simples/') IS NULL THEN 'Power BI para Todos: Fácil e Simples!' ELSE NULL END, 'Construção inicial de painéis e relatórios visuais no Microsoft Power BI.', 119, true, 'NAO_OFERECE', 'pt-BR', DATE '2026-12-22');
-- cursos.csv:76
INSERT INTO courses (institution, access_url, title, description, duration_minutes, is_free, certificate_type, language, last_verified_at) VALUES ('Udemy', 'https://www.udemy.com/pt/course/minicurso-gratuito-folha-de-pagamento/', CASE WHEN (SELECT id FROM courses WHERE institution = 'Udemy' AND access_url = 'https://www.udemy.com/pt/course/minicurso-gratuito-folha-de-pagamento/') IS NULL THEN 'GRATUITO: Folha de Pagamento para Departamento Pessoal' ELSE NULL END, 'Fundamentos de cálculos e rotinas de folha de pagamento no departamento pessoal.', 100, true, 'NAO_OFERECE', 'pt-BR', DATE '2026-12-22');
-- cursos.csv:77
INSERT INTO courses (institution, access_url, title, description, duration_minutes, is_free, certificate_type, language, last_verified_at) VALUES ('Udemy', 'https://www.udemy.com/pt/course/negocie-como-um-lobo/', CASE WHEN (SELECT id FROM courses WHERE institution = 'Udemy' AND access_url = 'https://www.udemy.com/pt/course/negocie-como-um-lobo/') IS NULL THEN 'Negocie como um Lobo - Técnicas de Vendas' ELSE NULL END, 'Técnicas de negociação, abordagem comercial e vendas consultivas.', 60, true, 'NAO_OFERECE', 'pt-BR', DATE '2026-12-22');
-- cursos.csv:78
INSERT INTO courses (institution, access_url, title, description, duration_minutes, is_free, certificate_type, language, last_verified_at) VALUES ('Udemy', 'https://www.udemy.com/pt/course/5segredosapple/', CASE WHEN (SELECT id FROM courses WHERE institution = 'Udemy' AND access_url = 'https://www.udemy.com/pt/course/5segredosapple/') IS NULL THEN 'Os 5 segredos incríveis da Apple para encantar seus clientes' ELSE NULL END, 'Práticas de excelência em atendimento ao cliente e escuta ativa.', 54, true, 'NAO_OFERECE', 'pt-BR', DATE '2026-12-22');
-- cursos.csv:79
INSERT INTO courses (institution, access_url, title, description, duration_minutes, is_free, certificate_type, language, last_verified_at) VALUES ('Udemy', 'https://www.udemy.com/pt/course/curso-scrum-basico-para-todos/', CASE WHEN (SELECT id FROM courses WHERE institution = 'Udemy' AND access_url = 'https://www.udemy.com/pt/course/curso-scrum-basico-para-todos/') IS NULL THEN 'Curso de Scrum Básico - para TODOS' ELSE NULL END, 'Papéis, eventos e artefatos essenciais de metodologias ágeis com Scrum.', 38, true, 'NAO_OFERECE', 'pt-BR', DATE '2026-12-22');
-- cursos.csv:80
INSERT INTO courses (institution, access_url, title, description, duration_minutes, is_free, certificate_type, language, last_verified_at) VALUES ('Udemy', 'https://www.udemy.com/pt/course/oratoria-e-apresentacao-de-alto-impacto-minicurso/', CASE WHEN (SELECT id FROM courses WHERE institution = 'Udemy' AND access_url = 'https://www.udemy.com/pt/course/oratoria-e-apresentacao-de-alto-impacto-minicurso/') IS NULL THEN 'Oratória e Apresentação de Alto Impacto | Minicurso' ELSE NULL END, 'Técnicas práticas de expressão verbal e apresentações em público.', 34, true, 'NAO_OFERECE', 'pt-BR', DATE '2026-12-22');
-- cursos_competencias.csv:2
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'Fundação Bradesco' AND access_url = 'https://www.ev.org.br/cursos/Contabilidade-Empresarial'), (SELECT id FROM skills WHERE name = 'Contabilidade'));
-- cursos_competencias.csv:3
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'Fundação Bradesco' AND access_url = 'https://www.ev.org.br/cursos/Contabilidade-Empresarial'), (SELECT id FROM skills WHERE name = 'Contabilidade Básica'));
-- cursos_competencias.csv:4
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'Fundação Bradesco' AND access_url = 'https://www.ev.org.br/cursos/Contabilidade-Empresarial'), (SELECT id FROM skills WHERE name = 'Contabilidade Gerencial'));
-- cursos_competencias.csv:5
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'Fundação Bradesco' AND access_url = 'https://www.ev.org.br/cursos/Contabilidade-Empresarial'), (SELECT id FROM skills WHERE name = 'Escrituração Contábil'));
-- cursos_competencias.csv:6
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'Fundação Bradesco' AND access_url = 'https://www.ev.org.br/cursos/Analise-de-Balan%C3%A7os'), (SELECT id FROM skills WHERE name = 'Demonstrações Contábeis'));
-- cursos_competencias.csv:7
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'Fundação Bradesco' AND access_url = 'https://www.ev.org.br/cursos/Analise-de-Balan%C3%A7os'), (SELECT id FROM skills WHERE name = 'Análise Financeira'));
-- cursos_competencias.csv:8
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'Fundação Bradesco' AND access_url = 'https://www.ev.org.br/cursos/Analise-de-Balan%C3%A7os'), (SELECT id FROM skills WHERE name = 'Controladoria'));
-- cursos_competencias.csv:9
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'Fundação Bradesco' AND access_url = 'https://www.ev.org.br/cursos/Analise-de-Balan%C3%A7os'), (SELECT id FROM skills WHERE name = 'Contabilidade Gerencial'));
-- cursos_competencias.csv:10
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'Fundação Bradesco' AND access_url = 'https://www.ev.org.br/cursos/educacao-financeira'), (SELECT id FROM skills WHERE name = 'Planejamento Financeiro'));
-- cursos_competencias.csv:11
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'Fundação Bradesco' AND access_url = 'https://www.ev.org.br/cursos/educacao-financeira'), (SELECT id FROM skills WHERE name = 'Gestão Financeira'));
-- cursos_competencias.csv:12
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'Fundação Bradesco' AND access_url = 'https://www.ev.org.br/cursos/Construindo-minha-Protecao-Financeira'), (SELECT id FROM skills WHERE name = 'Planejamento Financeiro'));
-- cursos_competencias.csv:13
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'Fundação Bradesco' AND access_url = 'https://www.ev.org.br/cursos/Construindo-minha-Protecao-Financeira'), (SELECT id FROM skills WHERE name = 'Gestão Orçamentária'));
-- cursos_competencias.csv:14
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'Fundação Bradesco' AND access_url = 'https://www.ev.org.br/cursos/excel-na-pratica'), (SELECT id FROM skills WHERE name = 'Excel'));
-- cursos_competencias.csv:15
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'Fundação Bradesco' AND access_url = 'https://www.ev.org.br/cursos/excel-na-pratica'), (SELECT id FROM skills WHERE name = 'Análise de Dados'));
-- cursos_competencias.csv:16
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'Fundação Bradesco' AND access_url = 'https://www.ev.org.br/cursos/excel-na-pratica'), (SELECT id FROM skills WHERE name = 'Informática Básica'));
-- cursos_competencias.csv:17
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'Fundação Bradesco' AND access_url = 'https://www.ev.org.br/cursos/microsoft-excel-2016-basico'), (SELECT id FROM skills WHERE name = 'Excel'));
-- cursos_competencias.csv:18
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'Fundação Bradesco' AND access_url = 'https://www.ev.org.br/cursos/microsoft-excel-2016-basico'), (SELECT id FROM skills WHERE name = 'Informática Básica'));
-- cursos_competencias.csv:19
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'Fundação Bradesco' AND access_url = 'https://www.ev.org.br/cursos/microsoft-excel-2016-intermediario'), (SELECT id FROM skills WHERE name = 'Excel'));
-- cursos_competencias.csv:20
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'Fundação Bradesco' AND access_url = 'https://www.ev.org.br/cursos/microsoft-excel-2016-intermediario'), (SELECT id FROM skills WHERE name = 'Elaboração de Relatórios'));
-- cursos_competencias.csv:21
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'Fundação Bradesco' AND access_url = 'https://www.ev.org.br/cursos/microsoft-excel-2016-avancado'), (SELECT id FROM skills WHERE name = 'Excel'));
-- cursos_competencias.csv:22
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'Fundação Bradesco' AND access_url = 'https://www.ev.org.br/cursos/microsoft-excel-2016-avancado'), (SELECT id FROM skills WHERE name = 'Análise de Dados'));
-- cursos_competencias.csv:23
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'Fundação Bradesco' AND access_url = 'https://www.ev.org.br/cursos/microsoft-excel-2016-avancado'), (SELECT id FROM skills WHERE name = 'Análise de Indicadores'));
-- cursos_competencias.csv:24
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'Fundação Bradesco' AND access_url = 'https://www.ev.org.br/cursos/github'), (SELECT id FROM skills WHERE name = 'Git'));
-- cursos_competencias.csv:25
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'Fundação Bradesco' AND access_url = 'https://www.ev.org.br/cursos/github'), (SELECT id FROM skills WHERE name = 'Documentação Técnica'));
-- cursos_competencias.csv:26
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'Fundação Bradesco' AND access_url = 'https://www.ev.org.br/cursos/introducao-ao-scratch-linguagem-de-programacao-na-computacao-criativa'), (SELECT id FROM skills WHERE name = 'Lógica de Programação'));
-- cursos_competencias.csv:27
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'Fundação Bradesco' AND access_url = 'https://www.ev.org.br/cursos/introducao-ao-scratch-linguagem-de-programacao-na-computacao-criativa'), (SELECT id FROM skills WHERE name = 'Didática'));
-- cursos_competencias.csv:28
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'Fundação Bradesco' AND access_url = 'https://www.ev.org.br/cursos/scratch-suas-extensoes-e-computacao-fisica'), (SELECT id FROM skills WHERE name = 'Lógica de Programação'));
-- cursos_competencias.csv:29
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'Fundação Bradesco' AND access_url = 'https://www.ev.org.br/cursos/scratch-suas-extensoes-e-computacao-fisica'), (SELECT id FROM skills WHERE name = 'Práticas Pedagógicas'));
-- cursos_competencias.csv:30
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'Fundação Bradesco' AND access_url = 'https://www.ev.org.br/cursos/AI900Azure'), (SELECT id FROM skills WHERE name = 'Processamento de Dados'));
-- cursos_competencias.csv:31
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'Fundação Bradesco' AND access_url = 'https://www.ev.org.br/cursos/AI900Azure'), (SELECT id FROM skills WHERE name = 'Análise de Dados'));
-- cursos_competencias.csv:32
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'Fundação Bradesco' AND access_url = 'https://www.ev.org.br/cursos/IA_pratica'), (SELECT id FROM skills WHERE name = 'Processamento de Dados'));
-- cursos_competencias.csv:33
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'Fundação Bradesco' AND access_url = 'https://www.ev.org.br/cursos/IA_pratica'), (SELECT id FROM skills WHERE name = 'Pensamento Analítico'));
-- cursos_competencias.csv:34
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'Fundação Bradesco' AND access_url = 'https://www.ev.org.br/cursos/fluencia'), (SELECT id FROM skills WHERE name = 'Informática Básica'));
-- cursos_competencias.csv:35
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'Fundação Bradesco' AND access_url = 'https://www.ev.org.br/cursos/fluencia'), (SELECT id FROM skills WHERE name = 'Organização'));
-- cursos_competencias.csv:36
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'Fundação Bradesco' AND access_url = 'https://www.ev.org.br/cursos/etica_IA'), (SELECT id FROM skills WHERE name = 'Ética Profissional'));
-- cursos_competencias.csv:37
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'Fundação Bradesco' AND access_url = 'https://www.ev.org.br/cursos/comunicacao_escrita'), (SELECT id FROM skills WHERE name = 'Gramática e Ortografia'));
-- cursos_competencias.csv:38
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'Fundação Bradesco' AND access_url = 'https://www.ev.org.br/cursos/comunicacao_escrita'), (SELECT id FROM skills WHERE name = 'Produção Textual'));
-- cursos_competencias.csv:39
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'Fundação Bradesco' AND access_url = 'https://www.ev.org.br/cursos/comunicacao_escrita'), (SELECT id FROM skills WHERE name = 'Revisão Textual'));
-- cursos_competencias.csv:40
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'Fundação Bradesco' AND access_url = 'https://www.ev.org.br/cursos/comunicacao_escrita'), (SELECT id FROM skills WHERE name = 'Redação Empresarial'));
-- cursos_competencias.csv:41
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'Fundação Bradesco' AND access_url = 'https://www.ev.org.br/cursos/comunicacao_escrita'), (SELECT id FROM skills WHERE name = 'Normalização de Textos'));
-- cursos_competencias.csv:42
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'Fundação Bradesco' AND access_url = 'https://www.ev.org.br/cursos/introducao-a-gestao-de-projetos'), (SELECT id FROM skills WHERE name = 'Gestão de Projetos'));
-- cursos_competencias.csv:43
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'Fundação Bradesco' AND access_url = 'https://www.ev.org.br/cursos/introducao-a-gestao-de-projetos'), (SELECT id FROM skills WHERE name = 'Planejamento'));
-- cursos_competencias.csv:44
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'Fundação Bradesco' AND access_url = 'https://www.ev.org.br/cursos/desenvolvimento-profissional'), (SELECT id FROM skills WHERE name = 'Planejamento'));
-- cursos_competencias.csv:45
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'Fundação Bradesco' AND access_url = 'https://www.ev.org.br/cursos/desenvolvimento-profissional'), (SELECT id FROM skills WHERE name = 'Inteligência Emocional'));
-- cursos_competencias.csv:46
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'Fundação Bradesco' AND access_url = 'https://www.ev.org.br/cursos/Como-Conseguir-um-Novo-Emprego'), (SELECT id FROM skills WHERE name = 'Comunicação'));
-- cursos_competencias.csv:47
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'Fundação Bradesco' AND access_url = 'https://www.ev.org.br/cursos/Como-Conseguir-um-Novo-Emprego'), (SELECT id FROM skills WHERE name = 'Recrutamento e Seleção'));
-- cursos_competencias.csv:48
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'Fundação Bradesco' AND access_url = 'https://www.ev.org.br/cursos/design-thinking-para-educadores'), (SELECT id FROM skills WHERE name = 'Planejamento Educacional'));
-- cursos_competencias.csv:49
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'Fundação Bradesco' AND access_url = 'https://www.ev.org.br/cursos/design-thinking-para-educadores'), (SELECT id FROM skills WHERE name = 'Práticas Pedagógicas'));
-- cursos_competencias.csv:50
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'Fundação Bradesco' AND access_url = 'https://www.ev.org.br/cursos/design-thinking-para-educadores'), (SELECT id FROM skills WHERE name = 'Gestão Pedagógica'));
-- cursos_competencias.csv:51
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'Fundação Bradesco' AND access_url = 'https://www.ev.org.br/cursos/design-thinking-para-educadores'), (SELECT id FROM skills WHERE name = 'Pesquisa com Usuários'));
-- cursos_competencias.csv:52
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'Fundação Bradesco' AND access_url = 'https://www.ev.org.br/cursos/microsoft-word-2016-basico'), (SELECT id FROM skills WHERE name = 'Informática Básica'));
-- cursos_competencias.csv:53
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'Fundação Bradesco' AND access_url = 'https://www.ev.org.br/cursos/microsoft-word-2016-basico'), (SELECT id FROM skills WHERE name = 'Organização de Documentos'));
-- cursos_competencias.csv:54
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'Fundação Bradesco' AND access_url = 'https://www.ev.org.br/cursos/microsoft-word-2016-intermediario'), (SELECT id FROM skills WHERE name = 'Organização de Documentos'));
-- cursos_competencias.csv:55
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'Fundação Bradesco' AND access_url = 'https://www.ev.org.br/cursos/microsoft-word-2016-intermediario'), (SELECT id FROM skills WHERE name = 'Elaboração de Relatórios'));
-- cursos_competencias.csv:56
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'Fundação Bradesco' AND access_url = 'https://www.ev.org.br/cursos/microsoft-word-2016-avancado'), (SELECT id FROM skills WHERE name = 'Documentação Técnica'));
-- cursos_competencias.csv:57
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'Fundação Bradesco' AND access_url = 'https://www.ev.org.br/cursos/microsoft-word-2016-avancado'), (SELECT id FROM skills WHERE name = 'Normalização de Textos'));
-- cursos_competencias.csv:58
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'Fundação Bradesco' AND access_url = 'https://www.ev.org.br/cursos/word-na-pratica'), (SELECT id FROM skills WHERE name = 'Elaboração de Relatórios'));
-- cursos_competencias.csv:59
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'Fundação Bradesco' AND access_url = 'https://www.ev.org.br/cursos/word-na-pratica'), (SELECT id FROM skills WHERE name = 'Documentação Técnica'));
-- cursos_competencias.csv:60
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'Fundação Bradesco' AND access_url = 'https://www.ev.org.br/cursos/word-na-pratica'), (SELECT id FROM skills WHERE name = 'Redação Empresarial'));
-- cursos_competencias.csv:61
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'Fundação Bradesco' AND access_url = 'https://www.ev.org.br/cursos/word-na-pratica'), (SELECT id FROM skills WHERE name = 'Rotinas Administrativas'));
-- cursos_competencias.csv:62
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'Fundação Bradesco' AND access_url = 'https://www.ev.org.br/cursos/microsoft-powerpoint-2016-basico'), (SELECT id FROM skills WHERE name = 'Informática Básica'));
-- cursos_competencias.csv:63
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'Fundação Bradesco' AND access_url = 'https://www.ev.org.br/cursos/microsoft-powerpoint-2016-basico'), (SELECT id FROM skills WHERE name = 'Comunicação'));
-- cursos_competencias.csv:64
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'Fundação Bradesco' AND access_url = 'https://www.ev.org.br/cursos/microsoft-powerpoint-2016-avancado'), (SELECT id FROM skills WHERE name = 'Comunicação'));
-- cursos_competencias.csv:65
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'Fundação Bradesco' AND access_url = 'https://www.ev.org.br/cursos/microsoft-powerpoint-2016-avancado'), (SELECT id FROM skills WHERE name = 'Oratória'));
-- cursos_competencias.csv:66
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'Fundação Bradesco' AND access_url = 'https://www.ev.org.br/cursos/powerpoint-na-pratica'), (SELECT id FROM skills WHERE name = 'Oratória'));
-- cursos_competencias.csv:67
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'Fundação Bradesco' AND access_url = 'https://www.ev.org.br/cursos/powerpoint-na-pratica'), (SELECT id FROM skills WHERE name = 'Comunicação'));
-- cursos_competencias.csv:68
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'Fundação Bradesco' AND access_url = 'https://www.ev.org.br/cursos/powerpoint-na-pratica'), (SELECT id FROM skills WHERE name = 'Elaboração de Relatórios'));
-- cursos_competencias.csv:69
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'Fundação Bradesco' AND access_url = 'https://www.ev.org.br/cursos/microsoft-office-365-conhecendo-o-teams'), (SELECT id FROM skills WHERE name = 'Trabalho em Equipe'));
-- cursos_competencias.csv:70
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'Fundação Bradesco' AND access_url = 'https://www.ev.org.br/cursos/microsoft-office-365-conhecendo-o-teams'), (SELECT id FROM skills WHERE name = 'Comunicação'));
-- cursos_competencias.csv:71
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'Fundação Bradesco' AND access_url = 'https://www.ev.org.br/cursos/microsoft-office-365-conhecendo-o-teams'), (SELECT id FROM skills WHERE name = 'Gestão de Agendas'));
-- cursos_competencias.csv:72
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'Fundação Bradesco' AND access_url = 'https://www.ev.org.br/cursos/microsoft-office-365-conhecendo-o-outlook'), (SELECT id FROM skills WHERE name = 'Gestão de Agendas'));
-- cursos_competencias.csv:73
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'Fundação Bradesco' AND access_url = 'https://www.ev.org.br/cursos/microsoft-office-365-conhecendo-o-outlook'), (SELECT id FROM skills WHERE name = 'Rotinas Administrativas'));
-- cursos_competencias.csv:74
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'Fundação Bradesco' AND access_url = 'https://www.ev.org.br/cursos/microsoft-office-365-conhecendo-o-outlook'), (SELECT id FROM skills WHERE name = 'Informática Básica'));
-- cursos_competencias.csv:75
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'Fundação Bradesco' AND access_url = 'https://www.ev.org.br/cursos/pmes'), (SELECT id FROM skills WHERE name = 'Gestão Administrativa'));
-- cursos_competencias.csv:76
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'Fundação Bradesco' AND access_url = 'https://www.ev.org.br/cursos/pmes'), (SELECT id FROM skills WHERE name = 'Redes Sociais'));
-- cursos_competencias.csv:77
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'Fundação Bradesco' AND access_url = 'https://www.ev.org.br/cursos/pmes'), (SELECT id FROM skills WHERE name = 'Gestão Financeira'));
-- cursos_competencias.csv:78
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'Santander Open Academy' AND access_url = 'https://app.santanderopenacademy.com/pt-BR/course/excel'), (SELECT id FROM skills WHERE name = 'Excel'));
-- cursos_competencias.csv:79
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'Santander Open Academy' AND access_url = 'https://app.santanderopenacademy.com/pt-BR/course/excel'), (SELECT id FROM skills WHERE name = 'Informática Básica'));
-- cursos_competencias.csv:80
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'Santander Open Academy' AND access_url = 'https://app.santanderopenacademy.com/pt-BR/course/excel-intermediate-advanced-online-course'), (SELECT id FROM skills WHERE name = 'Excel'));
-- cursos_competencias.csv:81
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'Santander Open Academy' AND access_url = 'https://app.santanderopenacademy.com/pt-BR/course/excel-intermediate-advanced-online-course'), (SELECT id FROM skills WHERE name = 'Análise de Dados'));
-- cursos_competencias.csv:82
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'Santander Open Academy' AND access_url = 'https://app.santanderopenacademy.com/pt-BR/course/excel-intermediate-advanced-online-course'), (SELECT id FROM skills WHERE name = 'Elaboração de Relatórios'));
-- cursos_competencias.csv:83
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'Santander Open Academy' AND access_url = 'https://app.santanderopenacademy.com/pt-BR/course/python-programming-online-course'), (SELECT id FROM skills WHERE name = 'Lógica de Programação'));
-- cursos_competencias.csv:84
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'Santander Open Academy' AND access_url = 'https://app.santanderopenacademy.com/pt-BR/course/python-programming-online-course'), (SELECT id FROM skills WHERE name = 'Desenvolvimento Back-end'));
-- cursos_competencias.csv:85
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'Santander Open Academy' AND access_url = 'https://app.santanderopenacademy.com/pt-BR/course/python-cursor-ai-development-online-course'), (SELECT id FROM skills WHERE name = 'Desenvolvimento Back-end'));
-- cursos_competencias.csv:86
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'Santander Open Academy' AND access_url = 'https://app.santanderopenacademy.com/pt-BR/course/python-cursor-ai-development-online-course'), (SELECT id FROM skills WHERE name = 'Processamento de Dados'));
-- cursos_competencias.csv:87
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'Santander Open Academy' AND access_url = 'https://app.santanderopenacademy.com/pt-BR/course/power-bi-intermediate-data-analysis-and-modeling'), (SELECT id FROM skills WHERE name = 'Business Intelligence'));
-- cursos_competencias.csv:88
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'Santander Open Academy' AND access_url = 'https://app.santanderopenacademy.com/pt-BR/course/power-bi-intermediate-data-analysis-and-modeling'), (SELECT id FROM skills WHERE name = 'Análise de Dados'));
-- cursos_competencias.csv:89
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'Santander Open Academy' AND access_url = 'https://app.santanderopenacademy.com/pt-BR/course/power-bi-intermediate-data-analysis-and-modeling'), (SELECT id FROM skills WHERE name = 'Análise de Indicadores'));
-- cursos_competencias.csv:90
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'Santander Open Academy' AND access_url = 'https://app.santanderopenacademy.com/pt-BR/course/smart-decisions-data-ai-how-data-driven-businesses-think'), (SELECT id FROM skills WHERE name = 'Pensamento Analítico'));
-- cursos_competencias.csv:91
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'Santander Open Academy' AND access_url = 'https://app.santanderopenacademy.com/pt-BR/course/smart-decisions-data-ai-how-data-driven-businesses-think'), (SELECT id FROM skills WHERE name = 'Análise de Dados'));
-- cursos_competencias.csv:92
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'Santander Open Academy' AND access_url = 'https://app.santanderopenacademy.com/pt-BR/course/smart-decisions-data-ai-how-data-driven-businesses-think'), (SELECT id FROM skills WHERE name = 'Planejamento Estratégico'));
-- cursos_competencias.csv:93
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'Santander Open Academy' AND access_url = 'https://app.santanderopenacademy.com/pt-BR/course/metrics-quality-data-preparation'), (SELECT id FROM skills WHERE name = 'Processamento de Dados'));
-- cursos_competencias.csv:94
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'Santander Open Academy' AND access_url = 'https://app.santanderopenacademy.com/pt-BR/course/metrics-quality-data-preparation'), (SELECT id FROM skills WHERE name = 'Análise de Métricas Digitais'));
-- cursos_competencias.csv:95
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'Santander Open Academy' AND access_url = 'https://app.santanderopenacademy.com/pt-BR/course/metrics-quality-data-preparation'), (SELECT id FROM skills WHERE name = 'Atenção aos Detalhes'));
-- cursos_competencias.csv:96
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'Santander Open Academy' AND access_url = 'https://app.santanderopenacademy.com/pt-BR/course/cybersecurity-fundamentals-online-course'), (SELECT id FROM skills WHERE name = 'Segurança da Informação'));
-- cursos_competencias.csv:97
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'Santander Open Academy' AND access_url = 'https://app.santanderopenacademy.com/pt-BR/course/copilot-ai-fundamentals'), (SELECT id FROM skills WHERE name = 'Informática Básica'));
-- cursos_competencias.csv:98
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'Santander Open Academy' AND access_url = 'https://app.santanderopenacademy.com/pt-BR/course/copilot-ai-fundamentals'), (SELECT id FROM skills WHERE name = 'Elaboração de Relatórios'));
-- cursos_competencias.csv:99
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'Santander Open Academy' AND access_url = 'https://app.santanderopenacademy.com/pt-BR/course/google-practical-ai-for-marketing'), (SELECT id FROM skills WHERE name = 'Marketing Digital'));
-- cursos_competencias.csv:100
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'Santander Open Academy' AND access_url = 'https://app.santanderopenacademy.com/pt-BR/course/google-practical-ai-for-marketing'), (SELECT id FROM skills WHERE name = 'Planejamento de Conteúdo'));
-- cursos_competencias.csv:101
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'Santander Open Academy' AND access_url = 'https://app.santanderopenacademy.com/pt-BR/course/google-practical-ai-for-marketing'), (SELECT id FROM skills WHERE name = 'Planejamento de Campanhas'));
-- cursos_competencias.csv:102
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'Santander Open Academy' AND access_url = 'https://app.santanderopenacademy.com/pt-BR/course/social-media-advertising'), (SELECT id FROM skills WHERE name = 'Redes Sociais'));
-- cursos_competencias.csv:103
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'Santander Open Academy' AND access_url = 'https://app.santanderopenacademy.com/pt-BR/course/social-media-advertising'), (SELECT id FROM skills WHERE name = 'Gestão de Redes Sociais'));
-- cursos_competencias.csv:104
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'Santander Open Academy' AND access_url = 'https://app.santanderopenacademy.com/pt-BR/course/social-media-advertising'), (SELECT id FROM skills WHERE name = 'Planejamento de Campanhas'));
-- cursos_competencias.csv:105
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'Santander Open Academy' AND access_url = 'https://app.santanderopenacademy.com/pt-BR/course/marketing-automation'), (SELECT id FROM skills WHERE name = 'Marketing Digital'));
-- cursos_competencias.csv:106
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'Santander Open Academy' AND access_url = 'https://app.santanderopenacademy.com/pt-BR/course/marketing-automation'), (SELECT id FROM skills WHERE name = 'Análise de Métricas Digitais'));
-- cursos_competencias.csv:107
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'Santander Open Academy' AND access_url = 'https://app.santanderopenacademy.com/pt-BR/course/marketing-automation'), (SELECT id FROM skills WHERE name = 'CRM'));
-- cursos_competencias.csv:108
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'Santander Open Academy' AND access_url = 'https://app.santanderopenacademy.com/pt-BR/course/lead-with-impact'), (SELECT id FROM skills WHERE name = 'Gestão de Projetos'));
-- cursos_competencias.csv:109
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'Santander Open Academy' AND access_url = 'https://app.santanderopenacademy.com/pt-BR/course/lead-with-impact'), (SELECT id FROM skills WHERE name = 'Gestão de Equipes'));
-- cursos_competencias.csv:110
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'Santander Open Academy' AND access_url = 'https://app.santanderopenacademy.com/pt-BR/course/lead-with-impact'), (SELECT id FROM skills WHERE name = 'Trabalho em Equipe'));
-- cursos_competencias.csv:111
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'Santander Open Academy' AND access_url = 'https://app.santanderopenacademy.com/pt-BR/course/lead-with-impact'), (SELECT id FROM skills WHERE name = 'Gestão de Pessoas'));
-- cursos_competencias.csv:112
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'Santander Open Academy' AND access_url = 'https://app.santanderopenacademy.com/pt-BR/course/high-performance-leadership'), (SELECT id FROM skills WHERE name = 'Gestão de Equipes'));
-- cursos_competencias.csv:113
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'Santander Open Academy' AND access_url = 'https://app.santanderopenacademy.com/pt-BR/course/high-performance-leadership'), (SELECT id FROM skills WHERE name = 'Gestão Estratégica de Pessoas'));
-- cursos_competencias.csv:114
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'Santander Open Academy' AND access_url = 'https://app.santanderopenacademy.com/pt-BR/course/high-performance-leadership'), (SELECT id FROM skills WHERE name = 'Desenvolvimento Organizacional'));
-- cursos_competencias.csv:115
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'Santander Open Academy' AND access_url = 'https://app.santanderopenacademy.com/pt-BR/course/communicating-with-power-and-impact'), (SELECT id FROM skills WHERE name = 'Oratória'));
-- cursos_competencias.csv:116
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'Santander Open Academy' AND access_url = 'https://app.santanderopenacademy.com/pt-BR/course/communicating-with-power-and-impact'), (SELECT id FROM skills WHERE name = 'Comunicação'));
-- cursos_competencias.csv:117
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'Santander Open Academy' AND access_url = 'https://app.santanderopenacademy.com/pt-BR/course/communicating-with-power-and-impact'), (SELECT id FROM skills WHERE name = 'Escuta Ativa'));
-- cursos_competencias.csv:118
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'Santander Open Academy' AND access_url = 'https://app.santanderopenacademy.com/pt-BR/course/tools-for-financial-education'), (SELECT id FROM skills WHERE name = 'Planejamento Financeiro'));
-- cursos_competencias.csv:119
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'Santander Open Academy' AND access_url = 'https://app.santanderopenacademy.com/pt-BR/course/tools-for-financial-education'), (SELECT id FROM skills WHERE name = 'Gestão Financeira'));
-- cursos_competencias.csv:120
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'Santander Open Academy' AND access_url = 'https://app.santanderopenacademy.com/pt-BR/course/hubspot-crm-foundation-efficient-sales-process'), (SELECT id FROM skills WHERE name = 'CRM'));
-- cursos_competencias.csv:121
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'Santander Open Academy' AND access_url = 'https://app.santanderopenacademy.com/pt-BR/course/hubspot-crm-foundation-efficient-sales-process'), (SELECT id FROM skills WHERE name = 'Rotinas Comerciais'));
-- cursos_competencias.csv:122
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'Santander Open Academy' AND access_url = 'https://app.santanderopenacademy.com/pt-BR/course/hubspot-crm-foundation-efficient-sales-process'), (SELECT id FROM skills WHERE name = 'Vendas Consultivas'));
-- cursos_competencias.csv:123
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'Santander Open Academy' AND access_url = 'https://app.santanderopenacademy.com/pt-BR/course/customer-journey-map-build-validate'), (SELECT id FROM skills WHERE name = 'Escuta Ativa'));
-- cursos_competencias.csv:124
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'Santander Open Academy' AND access_url = 'https://app.santanderopenacademy.com/pt-BR/course/customer-journey-map-build-validate'), (SELECT id FROM skills WHERE name = 'Atendimento ao Cliente'));
-- cursos_competencias.csv:125
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'Santander Open Academy' AND access_url = 'https://app.santanderopenacademy.com/pt-BR/course/customer-journey-map-build-validate'), (SELECT id FROM skills WHERE name = 'Pesquisa com Usuários'));
-- cursos_competencias.csv:126
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'Santander Open Academy' AND access_url = 'https://app.santanderopenacademy.com/pt-BR/course/uxui-design-research-strategy-and-information-architecture'), (SELECT id FROM skills WHERE name = 'Pesquisa com Usuários'));
-- cursos_competencias.csv:127
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'Santander Open Academy' AND access_url = 'https://app.santanderopenacademy.com/pt-BR/course/uxui-design-research-strategy-and-information-architecture'), (SELECT id FROM skills WHERE name = 'Design de Interfaces'));
-- cursos_competencias.csv:128
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'Santander Open Academy' AND access_url = 'https://app.santanderopenacademy.com/pt-BR/course/time-management'), (SELECT id FROM skills WHERE name = 'Gestão do Tempo'));
-- cursos_competencias.csv:129
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'Santander Open Academy' AND access_url = 'https://app.santanderopenacademy.com/pt-BR/course/time-management'), (SELECT id FROM skills WHERE name = 'Gestão de Agendas'));
-- cursos_competencias.csv:130
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'Santander Open Academy' AND access_url = 'https://app.santanderopenacademy.com/pt-BR/course/time-management'), (SELECT id FROM skills WHERE name = 'Organização'));
-- cursos_competencias.csv:131
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'Udemy' AND access_url = 'https://www.udemy.com/course/git-para-iniciantes/'), (SELECT id FROM skills WHERE name = 'Git'));
-- cursos_competencias.csv:132
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'Udemy' AND access_url = 'https://www.udemy.com/course/react-para-iniciantes-free/'), (SELECT id FROM skills WHERE name = 'Frameworks Front-end'));
-- cursos_competencias.csv:133
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'Udemy' AND access_url = 'https://www.udemy.com/course/react-para-iniciantes-free/'), (SELECT id FROM skills WHERE name = 'Desenvolvimento Front-end'));
-- cursos_competencias.csv:134
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'Udemy' AND access_url = 'https://www.udemy.com/course/introducao-a-linguagem-html/'), (SELECT id FROM skills WHERE name = 'HTML e CSS'));
-- cursos_competencias.csv:135
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'Udemy' AND access_url = 'https://www.udemy.com/course/introducao-a-linguagem-html/'), (SELECT id FROM skills WHERE name = 'Desenvolvimento Front-end'));
-- cursos_competencias.csv:136
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'Udemy' AND access_url = 'https://www.udemy.com/course/introducao-a-linguagem-css/'), (SELECT id FROM skills WHERE name = 'HTML e CSS'));
-- cursos_competencias.csv:137
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'Udemy' AND access_url = 'https://www.udemy.com/course/introducao-a-linguagem-css/'), (SELECT id FROM skills WHERE name = 'Desenvolvimento Web Responsivo'));
-- cursos_competencias.csv:138
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'Udemy' AND access_url = 'https://www.udemy.com/course/introducao-ao-javascript/'), (SELECT id FROM skills WHERE name = 'JavaScript'));
-- cursos_competencias.csv:139
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'Udemy' AND access_url = 'https://www.udemy.com/course/introducao-ao-javascript/'), (SELECT id FROM skills WHERE name = 'Desenvolvimento Front-end'));
-- cursos_competencias.csv:140
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'Udemy' AND access_url = 'https://www.udemy.com/course/testes-unidade-automaticos-software-junit/'), (SELECT id FROM skills WHERE name = 'Testes de Software'));
-- cursos_competencias.csv:141
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'Udemy' AND access_url = 'https://www.udemy.com/course/testes-unidade-automaticos-software-junit/'), (SELECT id FROM skills WHERE name = 'Automação de Testes'));
-- cursos_competencias.csv:142
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'Udemy' AND access_url = 'https://www.udemy.com/course/fundamentos-do-postman-iniciando-com-testes-de-api/'), (SELECT id FROM skills WHERE name = 'Testes de APIs'));
-- cursos_competencias.csv:143
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'Udemy' AND access_url = 'https://www.udemy.com/course/fundamentos-do-postman-iniciando-com-testes-de-api/'), (SELECT id FROM skills WHERE name = 'Testes de Software'));
-- cursos_competencias.csv:144
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'Udemy' AND access_url = 'https://www.udemy.com/course/fundamentos-do-postman-iniciando-com-testes-de-api/'), (SELECT id FROM skills WHERE name = 'Desenvolvimento de APIs REST'));
-- cursos_competencias.csv:145
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'Udemy' AND access_url = 'https://www.udemy.com/pt/course/introducao-aos-testes-automatizados/'), (SELECT id FROM skills WHERE name = 'Automação de Testes'));
-- cursos_competencias.csv:146
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'Udemy' AND access_url = 'https://www.udemy.com/pt/course/introducao-aos-testes-automatizados/'), (SELECT id FROM skills WHERE name = 'Testes de Software'));
-- cursos_competencias.csv:147
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'Udemy' AND access_url = 'https://www.udemy.com/pt/course/mysql_phpmyadmin/'), (SELECT id FROM skills WHERE name = 'Banco de Dados SQL'));
-- cursos_competencias.csv:148
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'Udemy' AND access_url = 'https://www.udemy.com/pt/course/mysql_phpmyadmin/'), (SELECT id FROM skills WHERE name = 'Modelagem de Sistemas'));
-- cursos_competencias.csv:149
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'Udemy' AND access_url = 'https://www.udemy.com/pt/course/intro_python/'), (SELECT id FROM skills WHERE name = 'Lógica de Programação'));
-- cursos_competencias.csv:150
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'Udemy' AND access_url = 'https://www.udemy.com/pt/course/intro_python/'), (SELECT id FROM skills WHERE name = 'Desenvolvimento Back-end'));
-- cursos_competencias.csv:151
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'Udemy' AND access_url = 'https://www.udemy.com/pt/course/masterclass-docker-para-devs/'), (SELECT id FROM skills WHERE name = 'Desenvolvimento Back-end'));
-- cursos_competencias.csv:152
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'Udemy' AND access_url = 'https://www.udemy.com/pt/course/masterclass-docker-para-devs/'), (SELECT id FROM skills WHERE name = 'Sistemas Operacionais'));
-- cursos_competencias.csv:153
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'Udemy' AND access_url = 'https://www.udemy.com/pt/course/curso-de-figma-em-portugues-gratis/'), (SELECT id FROM skills WHERE name = 'Ferramentas de Design'));
-- cursos_competencias.csv:154
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'Udemy' AND access_url = 'https://www.udemy.com/pt/course/curso-de-figma-em-portugues-gratis/'), (SELECT id FROM skills WHERE name = 'Design de Interfaces'));
-- cursos_competencias.csv:155
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'Udemy' AND access_url = 'https://www.udemy.com/pt/course/introducao-ao-design-uxui/'), (SELECT id FROM skills WHERE name = 'Design de Interfaces'));
-- cursos_competencias.csv:156
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'Udemy' AND access_url = 'https://www.udemy.com/pt/course/introducao-ao-design-uxui/'), (SELECT id FROM skills WHERE name = 'Pesquisa com Usuários'));
-- cursos_competencias.csv:157
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'Udemy' AND access_url = 'https://www.udemy.com/pt/course/photoshop-express/'), (SELECT id FROM skills WHERE name = 'Design Gráfico'));
-- cursos_competencias.csv:158
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'Udemy' AND access_url = 'https://www.udemy.com/pt/course/photoshop-express/'), (SELECT id FROM skills WHERE name = 'Ferramentas de Design'));
-- cursos_competencias.csv:159
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'Udemy' AND access_url = 'https://www.udemy.com/pt/course/gimp_gnu-image-manipulation-program/'), (SELECT id FROM skills WHERE name = 'Design Gráfico'));
-- cursos_competencias.csv:160
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'Udemy' AND access_url = 'https://www.udemy.com/pt/course/gimp_gnu-image-manipulation-program/'), (SELECT id FROM skills WHERE name = 'Ferramentas de Design'));
-- cursos_competencias.csv:161
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'Udemy' AND access_url = 'https://www.udemy.com/pt/course/curso-canva-design/'), (SELECT id FROM skills WHERE name = 'Design Gráfico'));
-- cursos_competencias.csv:162
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'Udemy' AND access_url = 'https://www.udemy.com/pt/course/curso-canva-design/'), (SELECT id FROM skills WHERE name = 'Ferramentas de Design'));
-- cursos_competencias.csv:163
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'Udemy' AND access_url = 'https://www.udemy.com/pt/course/curso-canva-design/'), (SELECT id FROM skills WHERE name = 'Identidade Visual'));
-- cursos_competencias.csv:164
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'Udemy' AND access_url = 'https://www.udemy.com/pt/course/curso-canva-design/'), (SELECT id FROM skills WHERE name = 'Redes Sociais'));
-- cursos_competencias.csv:165
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'Udemy' AND access_url = 'https://www.udemy.com/pt/course/seo-para-iniciantes-2018/'), (SELECT id FROM skills WHERE name = 'Pesquisa de Palavras-chave'));
-- cursos_competencias.csv:166
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'Udemy' AND access_url = 'https://www.udemy.com/pt/course/seo-para-iniciantes-2018/'), (SELECT id FROM skills WHERE name = 'Marketing Digital'));
-- cursos_competencias.csv:167
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'Udemy' AND access_url = 'https://www.udemy.com/pt/course/marketing-digital-para-iniciantes/'), (SELECT id FROM skills WHERE name = 'Marketing Digital'));
-- cursos_competencias.csv:168
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'Udemy' AND access_url = 'https://www.udemy.com/pt/course/marketing-digital-para-iniciantes/'), (SELECT id FROM skills WHERE name = 'Planejamento de Conteúdo'));
-- cursos_competencias.csv:169
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'Udemy' AND access_url = 'https://www.udemy.com/pt/course/mini-curso-design/'), (SELECT id FROM skills WHERE name = 'Design Gráfico'));
-- cursos_competencias.csv:170
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'Udemy' AND access_url = 'https://www.udemy.com/pt/course/mini-curso-design/'), (SELECT id FROM skills WHERE name = 'Tipografia'));
-- cursos_competencias.csv:171
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'Udemy' AND access_url = 'https://www.udemy.com/pt/course/mini-curso-design/'), (SELECT id FROM skills WHERE name = 'Redes Sociais'));
-- cursos_competencias.csv:172
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'Udemy' AND access_url = 'https://www.udemy.com/pt/course/mini-curso-design/'), (SELECT id FROM skills WHERE name = 'Identidade Visual'));
-- cursos_competencias.csv:173
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'Udemy' AND access_url = 'https://www.udemy.com/pt/course/premiere-em-20-minutos/'), (SELECT id FROM skills WHERE name = 'Edição de Vídeos'));
-- cursos_competencias.csv:174
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'Udemy' AND access_url = 'https://www.udemy.com/pt/course/gravando-e-publicando-um-podcast-com-anchor-fm/'), (SELECT id FROM skills WHERE name = 'Tratamento de Áudio'));
-- cursos_competencias.csv:175
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'Udemy' AND access_url = 'https://www.udemy.com/pt/course/contabilidade-para-nao-contadores-essencial/'), (SELECT id FROM skills WHERE name = 'Contabilidade'));
-- cursos_competencias.csv:176
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'Udemy' AND access_url = 'https://www.udemy.com/pt/course/contabilidade-para-nao-contadores-essencial/'), (SELECT id FROM skills WHERE name = 'Contabilidade Básica'));
-- cursos_competencias.csv:177
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'Udemy' AND access_url = 'https://www.udemy.com/pt/course/contabilidade-para-nao-contadores-essencial/'), (SELECT id FROM skills WHERE name = 'Demonstrações Contábeis'));
-- cursos_competencias.csv:178
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'Udemy' AND access_url = 'https://www.udemy.com/pt/course/excel-basico-20132016/'), (SELECT id FROM skills WHERE name = 'Excel'));
-- cursos_competencias.csv:179
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'Udemy' AND access_url = 'https://www.udemy.com/pt/course/power-bi-para-todos-facil-e-simples/'), (SELECT id FROM skills WHERE name = 'Business Intelligence'));
-- cursos_competencias.csv:180
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'Udemy' AND access_url = 'https://www.udemy.com/pt/course/power-bi-para-todos-facil-e-simples/'), (SELECT id FROM skills WHERE name = 'Análise de Dados'));
-- cursos_competencias.csv:181
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'Udemy' AND access_url = 'https://www.udemy.com/pt/course/minicurso-gratuito-folha-de-pagamento/'), (SELECT id FROM skills WHERE name = 'Folha de Pagamento'));
-- cursos_competencias.csv:182
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'Udemy' AND access_url = 'https://www.udemy.com/pt/course/minicurso-gratuito-folha-de-pagamento/'), (SELECT id FROM skills WHERE name = 'Rotinas de Departamento Pessoal'));
-- cursos_competencias.csv:183
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'Udemy' AND access_url = 'https://www.udemy.com/pt/course/minicurso-gratuito-folha-de-pagamento/'), (SELECT id FROM skills WHERE name = 'Legislação Trabalhista'));
-- cursos_competencias.csv:184
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'Udemy' AND access_url = 'https://www.udemy.com/pt/course/negocie-como-um-lobo/'), (SELECT id FROM skills WHERE name = 'Vendas Consultivas'));
-- cursos_competencias.csv:185
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'Udemy' AND access_url = 'https://www.udemy.com/pt/course/negocie-como-um-lobo/'), (SELECT id FROM skills WHERE name = 'Rotinas Comerciais'));
-- cursos_competencias.csv:186
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'Udemy' AND access_url = 'https://www.udemy.com/pt/course/5segredosapple/'), (SELECT id FROM skills WHERE name = 'Atendimento ao Cliente'));
-- cursos_competencias.csv:187
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'Udemy' AND access_url = 'https://www.udemy.com/pt/course/5segredosapple/'), (SELECT id FROM skills WHERE name = 'Escuta Ativa'));
-- cursos_competencias.csv:188
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'Udemy' AND access_url = 'https://www.udemy.com/pt/course/curso-scrum-basico-para-todos/'), (SELECT id FROM skills WHERE name = 'Metodologias Ágeis'));
-- cursos_competencias.csv:189
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'Udemy' AND access_url = 'https://www.udemy.com/pt/course/curso-scrum-basico-para-todos/'), (SELECT id FROM skills WHERE name = 'Gestão de Projetos'));
-- cursos_competencias.csv:190
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'Udemy' AND access_url = 'https://www.udemy.com/pt/course/oratoria-e-apresentacao-de-alto-impacto-minicurso/'), (SELECT id FROM skills WHERE name = 'Oratória'));
-- cursos_competencias.csv:191
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'Udemy' AND access_url = 'https://www.udemy.com/pt/course/oratoria-e-apresentacao-de-alto-impacto-minicurso/'), (SELECT id FROM skills WHERE name = 'Comunicação'));
