-- Gerado por scripts/importar_catalogo.py a partir de um lote aprovado.
SET LOCAL standard_conforming_strings = on;
-- competencias.csv:2
INSERT INTO skills (name) VALUES ('Java');
-- competencias.csv:3
INSERT INTO skills (name) VALUES ('Spring Boot');
-- competencias.csv:4
INSERT INTO skills (name) VALUES ('TypeScript');
-- competencias.csv:5
INSERT INTO skills (name) VALUES ('Node.js');
-- competencias.csv:6
INSERT INTO skills (name) VALUES ('C#');
-- competencias.csv:7
INSERT INTO skills (name) VALUES ('.NET');
-- competencias.csv:8
INSERT INTO skills (name) VALUES ('Linguagem C');
-- competencias.csv:9
INSERT INTO skills (name) VALUES ('C++');
-- competencias.csv:10
INSERT INTO skills (name) VALUES ('PHP');
-- competencias.csv:11
INSERT INTO skills (name) VALUES ('Kotlin');
-- competencias.csv:12
INSERT INTO skills (name) VALUES ('Angular');
-- competencias.csv:13
INSERT INTO skills (name) VALUES ('React');
-- competencias.csv:14
INSERT INTO skills (name) VALUES ('Vue.js');
-- competencias.csv:15
INSERT INTO skills (name) VALUES ('PostgreSQL');
-- competencias.csv:16
INSERT INTO skills (name) VALUES ('MySQL');
-- competencias.csv:17
INSERT INTO skills (name) VALUES ('SQL Server');
-- competencias.csv:18
INSERT INTO skills (name) VALUES ('MongoDB');
-- competencias.csv:19
INSERT INTO skills (name) VALUES ('Docker');
-- competencias.csv:20
INSERT INTO skills (name) VALUES ('Kubernetes');
-- competencias.csv:21
INSERT INTO skills (name) VALUES ('GitHub');
-- competencias.csv:22
INSERT INTO skills (name) VALUES ('CI/CD');
-- competencias.csv:23
INSERT INTO skills (name) VALUES ('Linux');
-- competencias.csv:24
INSERT INTO skills (name) VALUES ('Computação em Nuvem');
-- competencias.csv:25
INSERT INTO skills (name) VALUES ('DevOps');
-- competencias.csv:26
INSERT INTO skills (name) VALUES ('Arquitetura de Software');
-- competencias.csv:27
INSERT INTO skills (name) VALUES ('Microsserviços');
-- competencias.csv:28
INSERT INTO skills (name) VALUES ('TDD');
-- competencias.csv:29
INSERT INTO skills (name) VALUES ('Playwright');
-- competencias.csv:30
INSERT INTO skills (name) VALUES ('Pandas');
-- competencias.csv:31
INSERT INTO skills (name) VALUES ('Ciência de Dados');
-- competencias.csv:32
INSERT INTO skills (name) VALUES ('Machine Learning');
-- competencias.csv:33
INSERT INTO skills (name) VALUES ('Inteligência Artificial');
-- competencias.csv:34
INSERT INTO skills (name) VALUES ('Big Data');
-- competencias.csv:35
INSERT INTO skills (name) VALUES ('Linguagem R');
-- competencias.csv:36
INSERT INTO skills (name) VALUES ('LGPD');
-- sinonimos.csv:2
INSERT INTO skill_synonyms (skill_id, name) VALUES ((SELECT id FROM skills WHERE name = 'Java'), 'Linguagem Java');
-- sinonimos.csv:3
INSERT INTO skill_synonyms (skill_id, name) VALUES ((SELECT id FROM skills WHERE name = 'Java'), 'Java SE');
-- sinonimos.csv:4
INSERT INTO skill_synonyms (skill_id, name) VALUES ((SELECT id FROM skills WHERE name = 'Spring Boot'), 'Spring Boot 3');
-- sinonimos.csv:5
INSERT INTO skill_synonyms (skill_id, name) VALUES ((SELECT id FROM skills WHERE name = 'TypeScript'), 'Linguagem TypeScript');
-- sinonimos.csv:6
INSERT INTO skill_synonyms (skill_id, name) VALUES ((SELECT id FROM skills WHERE name = 'Node.js'), 'NodeJS');
-- sinonimos.csv:7
INSERT INTO skill_synonyms (skill_id, name) VALUES ((SELECT id FROM skills WHERE name = 'C#'), 'C Sharp');
-- sinonimos.csv:8
INSERT INTO skill_synonyms (skill_id, name) VALUES ((SELECT id FROM skills WHERE name = 'C#'), 'CSharp');
-- sinonimos.csv:9
INSERT INTO skill_synonyms (skill_id, name) VALUES ((SELECT id FROM skills WHERE name = '.NET'), 'ASP.NET');
-- sinonimos.csv:10
INSERT INTO skill_synonyms (skill_id, name) VALUES ((SELECT id FROM skills WHERE name = '.NET'), 'DotNet');
-- sinonimos.csv:11
INSERT INTO skill_synonyms (skill_id, name) VALUES ((SELECT id FROM skills WHERE name = 'Linguagem C'), 'Programação em C');
-- sinonimos.csv:12
INSERT INTO skill_synonyms (skill_id, name) VALUES ((SELECT id FROM skills WHERE name = 'Linguagem C'), 'ANSI C');
-- sinonimos.csv:13
INSERT INTO skill_synonyms (skill_id, name) VALUES ((SELECT id FROM skills WHERE name = 'C++'), 'CPP');
-- sinonimos.csv:14
INSERT INTO skill_synonyms (skill_id, name) VALUES ((SELECT id FROM skills WHERE name = 'C++'), 'Linguagem C++');
-- sinonimos.csv:15
INSERT INTO skill_synonyms (skill_id, name) VALUES ((SELECT id FROM skills WHERE name = 'PHP'), 'PHP 7');
-- sinonimos.csv:16
INSERT INTO skill_synonyms (skill_id, name) VALUES ((SELECT id FROM skills WHERE name = 'PHP'), 'PHP 8');
-- sinonimos.csv:17
INSERT INTO skill_synonyms (skill_id, name) VALUES ((SELECT id FROM skills WHERE name = 'PHP'), 'PHP Moderno');
-- sinonimos.csv:18
INSERT INTO skill_synonyms (skill_id, name) VALUES ((SELECT id FROM skills WHERE name = 'Kotlin'), 'Linguagem Kotlin');
-- sinonimos.csv:19
INSERT INTO skill_synonyms (skill_id, name) VALUES ((SELECT id FROM skills WHERE name = 'Angular'), 'Angular CLI');
-- sinonimos.csv:20
INSERT INTO skill_synonyms (skill_id, name) VALUES ((SELECT id FROM skills WHERE name = 'Angular'), 'Framework Angular');
-- sinonimos.csv:21
INSERT INTO skill_synonyms (skill_id, name) VALUES ((SELECT id FROM skills WHERE name = 'React'), 'React.js');
-- sinonimos.csv:22
INSERT INTO skill_synonyms (skill_id, name) VALUES ((SELECT id FROM skills WHERE name = 'React'), 'ReactJS');
-- sinonimos.csv:23
INSERT INTO skill_synonyms (skill_id, name) VALUES ((SELECT id FROM skills WHERE name = 'Vue.js'), 'VueJS');
-- sinonimos.csv:24
INSERT INTO skill_synonyms (skill_id, name) VALUES ((SELECT id FROM skills WHERE name = 'PostgreSQL'), 'Postgres');
-- sinonimos.csv:25
INSERT INTO skill_synonyms (skill_id, name) VALUES ((SELECT id FROM skills WHERE name = 'PostgreSQL'), 'PGSQL');
-- sinonimos.csv:26
INSERT INTO skill_synonyms (skill_id, name) VALUES ((SELECT id FROM skills WHERE name = 'MySQL'), 'MySQL Server');
-- sinonimos.csv:27
INSERT INTO skill_synonyms (skill_id, name) VALUES ((SELECT id FROM skills WHERE name = 'SQL Server'), 'Microsoft SQL Server');
-- sinonimos.csv:28
INSERT INTO skill_synonyms (skill_id, name) VALUES ((SELECT id FROM skills WHERE name = 'SQL Server'), 'MSSQL');
-- sinonimos.csv:29
INSERT INTO skill_synonyms (skill_id, name) VALUES ((SELECT id FROM skills WHERE name = 'MongoDB'), 'Mongo');
-- sinonimos.csv:30
INSERT INTO skill_synonyms (skill_id, name) VALUES ((SELECT id FROM skills WHERE name = 'Docker'), 'Docker Compose');
-- sinonimos.csv:31
INSERT INTO skill_synonyms (skill_id, name) VALUES ((SELECT id FROM skills WHERE name = 'Docker'), 'Contêineres');
-- sinonimos.csv:32
INSERT INTO skill_synonyms (skill_id, name) VALUES ((SELECT id FROM skills WHERE name = 'Kubernetes'), 'K8s');
-- sinonimos.csv:33
INSERT INTO skill_synonyms (skill_id, name) VALUES ((SELECT id FROM skills WHERE name = 'Kubernetes'), 'Orquestração de Contêineres');
-- sinonimos.csv:34
INSERT INTO skill_synonyms (skill_id, name) VALUES ((SELECT id FROM skills WHERE name = 'GitHub'), 'GitHub Pages');
-- sinonimos.csv:35
INSERT INTO skill_synonyms (skill_id, name) VALUES ((SELECT id FROM skills WHERE name = 'GitHub'), 'GitHub Codespaces');
-- sinonimos.csv:36
INSERT INTO skill_synonyms (skill_id, name) VALUES ((SELECT id FROM skills WHERE name = 'CI/CD'), 'Integração Contínua');
-- sinonimos.csv:37
INSERT INTO skill_synonyms (skill_id, name) VALUES ((SELECT id FROM skills WHERE name = 'CI/CD'), 'Entrega Contínua');
-- sinonimos.csv:38
INSERT INTO skill_synonyms (skill_id, name) VALUES ((SELECT id FROM skills WHERE name = 'CI/CD'), 'Pipeline CI/CD');
-- sinonimos.csv:39
INSERT INTO skill_synonyms (skill_id, name) VALUES ((SELECT id FROM skills WHERE name = 'Linux'), 'GNU/Linux');
-- sinonimos.csv:40
INSERT INTO skill_synonyms (skill_id, name) VALUES ((SELECT id FROM skills WHERE name = 'Linux'), 'Shell Linux');
-- sinonimos.csv:41
INSERT INTO skill_synonyms (skill_id, name) VALUES ((SELECT id FROM skills WHERE name = 'Linux'), 'Terminal Linux');
-- sinonimos.csv:42
INSERT INTO skill_synonyms (skill_id, name) VALUES ((SELECT id FROM skills WHERE name = 'Computação em Nuvem'), 'Cloud Computing');
-- sinonimos.csv:43
INSERT INTO skill_synonyms (skill_id, name) VALUES ((SELECT id FROM skills WHERE name = 'DevOps'), 'Cultura DevOps');
-- sinonimos.csv:44
INSERT INTO skill_synonyms (skill_id, name) VALUES ((SELECT id FROM skills WHERE name = 'Arquitetura de Software'), 'Arquitetura de Soluções');
-- sinonimos.csv:45
INSERT INTO skill_synonyms (skill_id, name) VALUES ((SELECT id FROM skills WHERE name = 'Arquitetura de Software'), 'Clean Architecture');
-- sinonimos.csv:46
INSERT INTO skill_synonyms (skill_id, name) VALUES ((SELECT id FROM skills WHERE name = 'Microsserviços'), 'Microservices');
-- sinonimos.csv:47
INSERT INTO skill_synonyms (skill_id, name) VALUES ((SELECT id FROM skills WHERE name = 'Microsserviços'), 'Arquitetura de Microsserviços');
-- sinonimos.csv:48
INSERT INTO skill_synonyms (skill_id, name) VALUES ((SELECT id FROM skills WHERE name = 'TDD'), 'Test-Driven Development');
-- sinonimos.csv:49
INSERT INTO skill_synonyms (skill_id, name) VALUES ((SELECT id FROM skills WHERE name = 'TDD'), 'Desenvolvimento Orientado a Testes');
-- sinonimos.csv:50
INSERT INTO skill_synonyms (skill_id, name) VALUES ((SELECT id FROM skills WHERE name = 'Playwright'), 'Playwright Test');
-- sinonimos.csv:51
INSERT INTO skill_synonyms (skill_id, name) VALUES ((SELECT id FROM skills WHERE name = 'Pandas'), 'Python Pandas');
-- sinonimos.csv:52
INSERT INTO skill_synonyms (skill_id, name) VALUES ((SELECT id FROM skills WHERE name = 'Ciência de Dados'), 'Data Science');
-- sinonimos.csv:53
INSERT INTO skill_synonyms (skill_id, name) VALUES ((SELECT id FROM skills WHERE name = 'Machine Learning'), 'Aprendizado de Máquina');
-- sinonimos.csv:54
INSERT INTO skill_synonyms (skill_id, name) VALUES ((SELECT id FROM skills WHERE name = 'Inteligência Artificial'), 'IA Generativa');
-- sinonimos.csv:55
INSERT INTO skill_synonyms (skill_id, name) VALUES ((SELECT id FROM skills WHERE name = 'Inteligência Artificial'), 'Artificial Intelligence');
-- sinonimos.csv:56
INSERT INTO skill_synonyms (skill_id, name) VALUES ((SELECT id FROM skills WHERE name = 'Big Data'), 'Processamento em Larga Escala');
-- sinonimos.csv:57
INSERT INTO skill_synonyms (skill_id, name) VALUES ((SELECT id FROM skills WHERE name = 'Linguagem R'), 'Programação em R');
-- sinonimos.csv:58
INSERT INTO skill_synonyms (skill_id, name) VALUES ((SELECT id FROM skills WHERE name = 'LGPD'), 'Lei Geral de Proteção de Dados');
LOCK TABLE courses IN SHARE ROW EXCLUSIVE MODE;
-- cursos.csv:2
INSERT INTO courses (institution, access_url, title, description, duration_minutes, is_free, certificate_type, language, last_verified_at) VALUES ('Curso em Vídeo', 'https://www.cursoemvideo.com/curso/curso-de-algoritmo/', CASE WHEN (SELECT id FROM courses WHERE institution = 'Curso em Vídeo' AND access_url = 'https://www.cursoemvideo.com/curso/curso-de-algoritmo/') IS NULL THEN 'Algoritmos e Lógica de Programação [40 Horas]' ELSE NULL END, 'Técnicas básicas para construção de programas e lógica de programação com algoritmos computacionais (16 aulas).', 2400, true, 'PAGO', 'pt-BR', DATE '2026-12-28');
-- cursos.csv:3
INSERT INTO courses (institution, access_url, title, description, duration_minutes, is_free, certificate_type, language, last_verified_at) VALUES ('Curso em Vídeo', 'https://www.cursoemvideo.com/curso/java-basico/', CASE WHEN (SELECT id FROM courses WHERE institution = 'Curso em Vídeo' AND access_url = 'https://www.cursoemvideo.com/curso/java-basico/') IS NULL THEN 'Java Básico [40 Horas]' ELSE NULL END, 'Fundamentos da linguagem Java, instalação do JDK, variáveis, operadores, condicionais, repetições, vetores, métodos e introdução a interfaces gráficas.', 2400, true, 'PAGO', 'pt-BR', DATE '2026-12-28');
-- cursos.csv:4
INSERT INTO courses (institution, access_url, title, description, duration_minutes, is_free, certificate_type, language, last_verified_at) VALUES ('Curso em Vídeo', 'https://www.cursoemvideo.com/curso/java-poo/', CASE WHEN (SELECT id FROM courses WHERE institution = 'Curso em Vídeo' AND access_url = 'https://www.cursoemvideo.com/curso/java-poo/') IS NULL THEN 'Java POO [40 Horas]' ELSE NULL END, 'Os quatro pilares da Programação Orientada a Objetos em Java: classes, objetos, visibilidade, construtores, encapsulamento, relacionamentos, herança e polimorfismo.', 2400, true, 'PAGO', 'pt-BR', DATE '2026-12-28');
-- cursos.csv:5
INSERT INTO courses (institution, access_url, title, description, duration_minutes, is_free, certificate_type, language, last_verified_at) VALUES ('Curso em Vídeo', 'https://www.cursoemvideo.com/curso/python-3-mundo-1/', CASE WHEN (SELECT id FROM courses WHERE institution = 'Curso em Vídeo' AND access_url = 'https://www.cursoemvideo.com/curso/python-3-mundo-1/') IS NULL THEN 'Python 3 – Mundo 1 [40 Horas]' ELSE NULL END, 'Introdução à programação com Python 3: primeiros passos, tratamento de dados, operações aritméticas, uso de módulos e estruturas condicionais.', 2400, true, 'PAGO', 'pt-BR', DATE '2026-12-28');
-- cursos.csv:6
INSERT INTO courses (institution, access_url, title, description, duration_minutes, is_free, certificate_type, language, last_verified_at) VALUES ('Curso em Vídeo', 'https://www.cursoemvideo.com/curso/python-3-mundo-2/', CASE WHEN (SELECT id FROM courses WHERE institution = 'Curso em Vídeo' AND access_url = 'https://www.cursoemvideo.com/curso/python-3-mundo-2/') IS NULL THEN 'Python 3 – Mundo 2 [40 Horas]' ELSE NULL END, 'Aprofundamento em controle de fluxo em Python 3 com condições aninhadas (if/elif) e estruturas de repetição (for e while).', 2400, true, 'PAGO', 'pt-BR', DATE '2026-12-28');
-- cursos.csv:7
INSERT INTO courses (institution, access_url, title, description, duration_minutes, is_free, certificate_type, language, last_verified_at) VALUES ('Curso em Vídeo', 'https://www.cursoemvideo.com/curso/python-3-mundo-3/', CASE WHEN (SELECT id FROM courses WHERE institution = 'Curso em Vídeo' AND access_url = 'https://www.cursoemvideo.com/curso/python-3-mundo-3/') IS NULL THEN 'Python 3 – Mundo 3 [40 Horas]' ELSE NULL END, 'Estruturas de dados compostas e modularização em Python 3: tuplas, listas, dicionários, funções, módulos, pacotes e tratamento de exceções.', 2400, true, 'PAGO', 'pt-BR', DATE '2026-12-28');
-- cursos.csv:8
INSERT INTO courses (institution, access_url, title, description, duration_minutes, is_free, certificate_type, language, last_verified_at) VALUES ('Curso em Vídeo', 'https://www.cursoemvideo.com/curso/javascript/', CASE WHEN (SELECT id FROM courses WHERE institution = 'Curso em Vídeo' AND access_url = 'https://www.cursoemvideo.com/curso/javascript/') IS NULL THEN 'Javascript [40 Horas]' ELSE NULL END, 'Fundamentos de JavaScript (ECMAScript), manipulação do DOM, estruturas condicionais, repetições, arrays e funções aplicadas à web.', 2400, true, 'PAGO', 'pt-BR', DATE '2026-12-28');
-- cursos.csv:9
INSERT INTO courses (institution, access_url, title, description, duration_minutes, is_free, certificate_type, language, last_verified_at) VALUES ('Curso em Vídeo', 'https://www.cursoemvideo.com/curso/html5-css3-modulo1/', CASE WHEN (SELECT id FROM courses WHERE institution = 'Curso em Vídeo' AND access_url = 'https://www.cursoemvideo.com/curso/html5-css3-modulo1/') IS NULL THEN 'Curso HTML5 e CSS3: módulo 1 de 5 [40 HORAS]' ELSE NULL END, 'Primeiros passos no desenvolvimento web com HTML5 e CSS3: ambiente, marcação semântica inicial e estilização básica.', 2400, true, 'PAGO', 'pt-BR', DATE '2026-12-28');
-- cursos.csv:10
INSERT INTO courses (institution, access_url, title, description, duration_minutes, is_free, certificate_type, language, last_verified_at) VALUES ('Curso em Vídeo', 'https://www.cursoemvideo.com/curso/curso-html5-e-css3-modulo-2-de-5-40-horas/', CASE WHEN (SELECT id FROM courses WHERE institution = 'Curso em Vídeo' AND access_url = 'https://www.cursoemvideo.com/curso/curso-html5-e-css3-modulo-2-de-5-40-horas/') IS NULL THEN 'Curso HTML5 e CSS3: módulo 2 de 5 [40 HORAS]' ELSE NULL END, 'Aprofundamento em CSS3 e design web: paletas de cores, tipografia, organização de código, box model e construção de projeto completo.', 2400, true, 'PAGO', 'pt-BR', DATE '2026-12-28');
-- cursos.csv:11
INSERT INTO courses (institution, access_url, title, description, duration_minutes, is_free, certificate_type, language, last_verified_at) VALUES ('Curso em Vídeo', 'https://www.cursoemvideo.com/curso/curso-html5-e-css3-modulo-3-de-5-40-horas/', CASE WHEN (SELECT id FROM courses WHERE institution = 'Curso em Vídeo' AND access_url = 'https://www.cursoemvideo.com/curso/curso-html5-e-css3-modulo-3-de-5-40-horas/') IS NULL THEN 'Curso HTML5 e CSS3: módulo 3 de 5 [40 HORAS]' ELSE NULL END, 'Versionamento e publicação de sites com Git, GitHub e GitHub Pages, CSS avançado, imagens de fundo e tabelas em HTML5.', 2400, true, 'PAGO', 'pt-BR', DATE '2026-12-28');
-- cursos.csv:12
INSERT INTO courses (institution, access_url, title, description, duration_minutes, is_free, certificate_type, language, last_verified_at) VALUES ('Curso em Vídeo', 'https://www.cursoemvideo.com/curso/curso-html5-e-css3-modulo-4-de-5-40-horas/', CASE WHEN (SELECT id FROM courses WHERE institution = 'Curso em Vídeo' AND access_url = 'https://www.cursoemvideo.com/curso/curso-html5-e-css3-modulo-4-de-5-40-horas/') IS NULL THEN 'Curso HTML5 e CSS3: módulo 4 de 5 [40 HORAS]' ELSE NULL END, 'Recursos avançados de HTML5 e CSS3: iframes seguros, formulários completos, media queries e design responsivo com abordagem mobile first.', 2400, true, 'PAGO', 'pt-BR', DATE '2026-12-28');
-- cursos.csv:13
INSERT INTO courses (institution, access_url, title, description, duration_minutes, is_free, certificate_type, language, last_verified_at) VALUES ('Curso em Vídeo', 'https://www.cursoemvideo.com/curso/curso-html5-e-css3-modulo-5-de-5-40-horas/', CASE WHEN (SELECT id FROM courses WHERE institution = 'Curso em Vídeo' AND access_url = 'https://www.cursoemvideo.com/curso/curso-html5-e-css3-modulo-5-de-5-40-horas/') IS NULL THEN 'Curso HTML5 e CSS3: Módulo 5 de 5 [40 HORAS]' ELSE NULL END, 'Técnicas modernas de layout responsivo em CSS3 com Flexbox e CSS Grid Layout, culminando em projeto prático de portfólio.', 2400, true, 'PAGO', 'pt-BR', DATE '2026-12-28');
-- cursos.csv:14
INSERT INTO courses (institution, access_url, title, description, duration_minutes, is_free, certificate_type, language, last_verified_at) VALUES ('Curso em Vídeo', 'https://www.cursoemvideo.com/curso/curso-de-php-moderno-modulo-01/', CASE WHEN (SELECT id FROM courses WHERE institution = 'Curso em Vídeo' AND access_url = 'https://www.cursoemvideo.com/curso/curso-de-php-moderno-modulo-01/') IS NULL THEN 'Curso de PHP Moderno: Módulo 01 [40 HORAS]' ELSE NULL END, 'Desenvolvimento backend com PHP 7 e 8: ambiente, tipos, strings, integração com HTML, superglobais, formulários e operadores modernos.', 2400, true, 'PAGO', 'pt-BR', DATE '2026-12-28');
-- cursos.csv:15
INSERT INTO courses (institution, access_url, title, description, duration_minutes, is_free, certificate_type, language, last_verified_at) VALUES ('Curso em Vídeo', 'https://www.cursoemvideo.com/curso/mysql/', CASE WHEN (SELECT id FROM courses WHERE institution = 'Curso em Vídeo' AND access_url = 'https://www.cursoemvideo.com/curso/mysql/') IS NULL THEN 'MySQL [40 Horas]' ELSE NULL END, 'Fundamentos de bancos de dados relacionais com MySQL: modelagem, criação de bancos e tabelas, chaves e comandos SQL de manipulação e consulta.', 2400, true, 'PAGO', 'pt-BR', DATE '2026-12-28');
-- cursos.csv:16
INSERT INTO courses (institution, access_url, title, description, duration_minutes, is_free, certificate_type, language, last_verified_at) VALUES ('Curso em Vídeo', 'https://www.cursoemvideo.com/curso/curso-de-git-e-github/', CASE WHEN (SELECT id FROM courses WHERE institution = 'Curso em Vídeo' AND access_url = 'https://www.cursoemvideo.com/curso/curso-de-git-e-github/') IS NULL THEN 'Git e GitHub [20 Horas]' ELSE NULL END, 'Controle de versão distribuído e colaboração em projetos: repositórios, commits, branches, pull requests e publicação no GitHub Pages.', 1200, true, 'PAGO', 'pt-BR', DATE '2026-12-28');
-- cursos.csv:17
INSERT INTO courses (institution, access_url, title, description, duration_minutes, is_free, certificate_type, language, last_verified_at) VALUES ('Curso em Vídeo', 'https://www.cursoemvideo.com/curso/linux/', CASE WHEN (SELECT id FROM courses WHERE institution = 'Curso em Vídeo' AND access_url = 'https://www.cursoemvideo.com/curso/linux/') IS NULL THEN 'Linux [40 Horas]' ELSE NULL END, 'Introdução ao sistema operacional Linux: software livre, distribuições, instalação, gerenciamento de pacotes e comandos essenciais de terminal.', 2400, true, 'PAGO', 'pt-BR', DATE '2026-12-28');
-- cursos.csv:18
INSERT INTO courses (institution, access_url, title, description, duration_minutes, is_free, certificate_type, language, last_verified_at) VALUES ('Curso em Vídeo', 'https://www.cursoemvideo.com/curso/redes-de-computadores/', CASE WHEN (SELECT id FROM courses WHERE institution = 'Curso em Vídeo' AND access_url = 'https://www.cursoemvideo.com/curso/redes-de-computadores/') IS NULL THEN 'Redes de Computadores [20 Horas]' ELSE NULL END, 'Fundamentos práticos de redes TCP/IP: endereçamento IPv4, DHCP, sub-redes, Wi-Fi, cabeamento UTP, controle de acesso e Cisco Packet Tracer.', 1200, true, 'PAGO', 'pt-BR', DATE '2026-12-28');
-- cursos.csv:19
INSERT INTO courses (institution, access_url, title, description, duration_minutes, is_free, certificate_type, language, last_verified_at) VALUES ('Curso em Vídeo', 'https://www.cursoemvideo.com/curso/hardware/', CASE WHEN (SELECT id FROM courses WHERE institution = 'Curso em Vídeo' AND access_url = 'https://www.cursoemvideo.com/curso/hardware/') IS NULL THEN 'Hardware [20 Horas]' ELSE NULL END, 'Arquitetura e montagem prática de computadores: seleção de placa-mãe, CPU, memória, armazenamento, montagem e instalação de Windows e Linux.', 1200, true, 'PAGO', 'pt-BR', DATE '2026-12-28');
-- cursos.csv:20
INSERT INTO courses (institution, access_url, title, description, duration_minutes, is_free, certificate_type, language, last_verified_at) VALUES ('Curso em Vídeo', 'https://www.cursoemvideo.com/curso/seguranca-da-informacao-modulo-00/', CASE WHEN (SELECT id FROM courses WHERE institution = 'Curso em Vídeo' AND access_url = 'https://www.cursoemvideo.com/curso/seguranca-da-informacao-modulo-00/') IS NULL THEN 'Segurança da Informação: Módulo 00 [20 HORAS]' ELSE NULL END, 'Fundamentos de segurança digital baseados na cartilha do CERT.br/NIC.br: identificação de ameaças e boas práticas de proteção de dados.', 1200, true, 'PAGO', 'pt-BR', DATE '2026-12-28');
-- cursos.csv:21
INSERT INTO courses (institution, access_url, title, description, duration_minutes, is_free, certificate_type, language, last_verified_at) VALUES ('Curso em Vídeo', 'https://www.cursoemvideo.com/curso/seguranca-da-informacao-modulo-01-20-horas/', CASE WHEN (SELECT id FROM courses WHERE institution = 'Curso em Vídeo' AND access_url = 'https://www.cursoemvideo.com/curso/seguranca-da-informacao-modulo-01-20-horas/') IS NULL THEN 'Segurança da Informação: Módulo 01 [20 HORAS]' ELSE NULL END, 'Segurança e privacidade em redes sociais: coleta de dados, prevenção a golpes e invasões, senhas seguras e autenticação em duas etapas.', 1200, true, 'PAGO', 'pt-BR', DATE '2026-12-28');
-- cursos.csv:22
INSERT INTO courses (institution, access_url, title, description, duration_minutes, is_free, certificate_type, language, last_verified_at) VALUES ('Curso em Vídeo', 'https://www.cursoemvideo.com/curso/seguranca-da-informacao-modulo-02-20-horas/', CASE WHEN (SELECT id FROM courses WHERE institution = 'Curso em Vídeo' AND access_url = 'https://www.cursoemvideo.com/curso/seguranca-da-informacao-modulo-02-20-horas/') IS NULL THEN 'Segurança da Informação: Módulo 02 [20 HORAS]' ELSE NULL END, 'Privacidade na era digital: exposição de dados pessoais, proteção contra ataques SIM Swap e clonagem VoIP e gestão de permissões.', 1200, true, 'PAGO', 'pt-BR', DATE '2026-12-28');
-- cursos.csv:23
INSERT INTO courses (institution, access_url, title, description, duration_minutes, is_free, certificate_type, language, last_verified_at) VALUES ('Curso em Vídeo', 'https://www.cursoemvideo.com/curso/seguranca-da-informacao-modulo-03-0-horas/', CASE WHEN (SELECT id FROM courses WHERE institution = 'Curso em Vídeo' AND access_url = 'https://www.cursoemvideo.com/curso/seguranca-da-informacao-modulo-03-0-horas/') IS NULL THEN 'Segurança da Informação: Módulo 03 [20 HORAS]' ELSE NULL END, 'Segurança em redes e estratégias de backup: proteção de roteadores, dispositivos conectados e cópias de segurança para continuidade.', 1200, true, 'PAGO', 'pt-BR', DATE '2026-12-28');
-- cursos.csv:24
INSERT INTO courses (institution, access_url, title, description, duration_minutes, is_free, certificate_type, language, last_verified_at) VALUES ('EV.G', 'https://www.escolavirtual.gov.br/cursos/solucoes-preditivas-baseadas-em-dados-com-o-uso-do-r-e-do-python', CASE WHEN (SELECT id FROM courses WHERE institution = 'EV.G' AND access_url = 'https://www.escolavirtual.gov.br/cursos/solucoes-preditivas-baseadas-em-dados-com-o-uso-do-r-e-do-python') IS NULL THEN 'Soluções Preditivas Baseadas em Dados com o Uso do R e do Python' ELSE NULL END, 'Desenvolvimento de soluções preditivas com aprendizado de máquina em R e Python, seleção de técnicas e algoritmos e implementação prática.', 1500, true, 'GRATUITO', 'pt-BR', DATE '2026-12-28');
-- cursos.csv:25
INSERT INTO courses (institution, access_url, title, description, duration_minutes, is_free, certificate_type, language, last_verified_at) VALUES ('EV.G', 'https://www.escolavirtual.gov.br/cursos/introducao-ao-processamento-de-linguagem-natural', CASE WHEN (SELECT id FROM courses WHERE institution = 'EV.G' AND access_url = 'https://www.escolavirtual.gov.br/cursos/introducao-ao-processamento-de-linguagem-natural') IS NULL THEN 'Introdução ao Processamento de Linguagem Natural' ELSE NULL END, 'Fundamentos de Processamento de Linguagem Natural (PLN), preparação de dados textuais e implementações práticas em Python e R.', 1500, true, 'GRATUITO', 'pt-BR', DATE '2026-12-28');
-- cursos.csv:26
INSERT INTO courses (institution, access_url, title, description, duration_minutes, is_free, certificate_type, language, last_verified_at) VALUES ('EV.G', 'https://www.escolavirtual.gov.br/cursos/analise-de-dados-em-linguagem-r', CASE WHEN (SELECT id FROM courses WHERE institution = 'EV.G' AND access_url = 'https://www.escolavirtual.gov.br/cursos/analise-de-dados-em-linguagem-r') IS NULL THEN 'Análise de Dados em Linguagem R' ELSE NULL END, 'Análise de dados com a linguagem R desde conceitos introdutórios e exploração estatística até visualização e introdução a Machine Learning.', 1200, true, 'GRATUITO', 'pt-BR', DATE '2026-12-28');
-- cursos.csv:27
INSERT INTO courses (institution, access_url, title, description, duration_minutes, is_free, certificate_type, language, last_verified_at) VALUES ('EV.G', 'https://www.escolavirtual.gov.br/cursos/github-copilot', CASE WHEN (SELECT id FROM courses WHERE institution = 'EV.G' AND access_url = 'https://www.escolavirtual.gov.br/cursos/github-copilot') IS NULL THEN 'Github Copilot' ELSE NULL END, 'Uso de IA generativa no desenvolvimento com GitHub Copilot no VS Code, engenharia de prompts, LLMs e aplicação prática em projetos JavaScript.', 480, true, 'GRATUITO', 'pt-BR', DATE '2026-12-28');
-- cursos.csv:28
INSERT INTO courses (institution, access_url, title, description, duration_minutes, is_free, certificate_type, language, last_verified_at) VALUES ('EV.G', 'https://www.escolavirtual.gov.br/cursos/github-actions', CASE WHEN (SELECT id FROM courses WHERE institution = 'EV.G' AND access_url = 'https://www.escolavirtual.gov.br/cursos/github-actions') IS NULL THEN 'GitHUB Actions' ELSE NULL END, 'Automação de fluxos de trabalho no GitHub Actions: workflows, eventos, jobs e pipelines de integração e entrega contínua (CI/CD).', 240, true, 'GRATUITO', 'pt-BR', DATE '2026-12-28');
-- cursos.csv:29
INSERT INTO courses (institution, access_url, title, description, duration_minutes, is_free, certificate_type, language, last_verified_at) VALUES ('EV.G', 'https://www.escolavirtual.gov.br/cursos/github-codespaces', CASE WHEN (SELECT id FROM courses WHERE institution = 'EV.G' AND access_url = 'https://www.escolavirtual.gov.br/cursos/github-codespaces') IS NULL THEN 'Github Codespaces' ELSE NULL END, 'Uso do GitHub Codespaces para configurar e programar em ambientes de desenvolvimento baseados em nuvem sem depender da máquina local.', 180, true, 'GRATUITO', 'pt-BR', DATE '2026-12-28');
-- cursos.csv:30
INSERT INTO courses (institution, access_url, title, description, duration_minutes, is_free, certificate_type, language, last_verified_at) VALUES ('EV.G', 'https://www.escolavirtual.gov.br/cursos/arquitetura-de-solucoes-para-transformacao-digital', CASE WHEN (SELECT id FROM courses WHERE institution = 'EV.G' AND access_url = 'https://www.escolavirtual.gov.br/cursos/arquitetura-de-solucoes-para-transformacao-digital') IS NULL THEN 'Arquitetura de Soluções para Transformação Digital' ELSE NULL END, 'Papel da arquitetura de soluções em plataformas digitais, integração com equipes DevOps e estruturação de sistemas escaláveis e seguros.', 1500, true, 'GRATUITO', 'pt-BR', DATE '2026-12-28');
-- cursos.csv:31
INSERT INTO courses (institution, access_url, title, description, duration_minutes, is_free, certificate_type, language, last_verified_at) VALUES ('EV.G', 'https://www.escolavirtual.gov.br/cursos/analise-de-negocios-no-desenvolvimento-de-solucoes-baseadas-em-dados', CASE WHEN (SELECT id FROM courses WHERE institution = 'EV.G' AND access_url = 'https://www.escolavirtual.gov.br/cursos/analise-de-negocios-no-desenvolvimento-de-solucoes-baseadas-em-dados') IS NULL THEN 'Análise de Negócios no Desenvolvimento de Soluções Baseadas em Dados' ELSE NULL END, 'Fundamentos de análise de negócios, noções básicas e técnicas de elicitação de requisitos aplicadas antes do desenvolvimento de soluções de dados.', 1500, true, 'GRATUITO', 'pt-BR', DATE '2026-12-28');
-- cursos.csv:32
INSERT INTO courses (institution, access_url, title, description, duration_minutes, is_free, certificate_type, language, last_verified_at) VALUES ('EV.G', 'https://www.escolavirtual.gov.br/cursos/o-papel-do-devops-na-transformacao-digital-dos-servicos-publicos', CASE WHEN (SELECT id FROM courses WHERE institution = 'EV.G' AND access_url = 'https://www.escolavirtual.gov.br/cursos/o-papel-do-devops-na-transformacao-digital-dos-servicos-publicos') IS NULL THEN 'O papel do DevOps na Transformação Digital dos Serviços Públicos' ELSE NULL END, 'Cultura e práticas DevOps integrando desenvolvimento e operações: planejamento, requisitos de ambiente, implantação e ferramentas.', 1200, true, 'GRATUITO', 'pt-BR', DATE '2026-12-28');
-- cursos.csv:33
INSERT INTO courses (institution, access_url, title, description, duration_minutes, is_free, certificate_type, language, last_verified_at) VALUES ('EV.G', 'https://www.escolavirtual.gov.br/cursos/administracao-de-servicos-na-nuvem-de-governo', CASE WHEN (SELECT id FROM courses WHERE institution = 'EV.G' AND access_url = 'https://www.escolavirtual.gov.br/cursos/administracao-de-servicos-na-nuvem-de-governo') IS NULL THEN 'Administração de Serviços na Nuvem de Governo' ELSE NULL END, 'Administração de infraestrutura em computação em nuvem: segurança em cloud, prevenção de vendor lock-in e gestão de custos.', 1800, true, 'GRATUITO', 'pt-BR', DATE '2026-12-28');
-- cursos.csv:34
INSERT INTO courses (institution, access_url, title, description, duration_minutes, is_free, certificate_type, language, last_verified_at) VALUES ('EV.G', 'https://www.escolavirtual.gov.br/cursos/como-trabalhar-com-computadores-e-dispositivos-moveis', CASE WHEN (SELECT id FROM courses WHERE institution = 'EV.G' AND access_url = 'https://www.escolavirtual.gov.br/cursos/como-trabalhar-com-computadores-e-dispositivos-moveis') IS NULL THEN 'Como Trabalhar com Computadores e Dispositivos Móveis' ELSE NULL END, 'Fundamentos de computadores e dispositivos móveis, sistemas operacionais de desktop, manutenção segura e uso produtivo de aplicativos.', 360, true, 'GRATUITO', 'pt-BR', DATE '2026-12-28');
-- cursos.csv:35
INSERT INTO courses (institution, access_url, title, description, duration_minutes, is_free, certificate_type, language, last_verified_at) VALUES ('EV.G', 'https://www.escolavirtual.gov.br/cursos/introducao-a-ciencia-de-dados-conceitos-e-ferramentas', CASE WHEN (SELECT id FROM courses WHERE institution = 'EV.G' AND access_url = 'https://www.escolavirtual.gov.br/cursos/introducao-a-ciencia-de-dados-conceitos-e-ferramentas') IS NULL THEN 'Introdução à Ciência de Dados - Conceitos e Ferramentas' ELSE NULL END, 'Ecossistema da Ciência de Dados diferenciando BI, Data Warehouse, Mineração de Dados e Machine Learning, com prática na ferramenta KNIME.', 240, true, 'GRATUITO', 'pt-BR', DATE '2026-12-28');
-- cursos.csv:36
INSERT INTO courses (institution, access_url, title, description, duration_minutes, is_free, certificate_type, language, last_verified_at) VALUES ('EV.G', 'https://www.escolavirtual.gov.br/cursos/introducao-a-ciencia-de-dados-modelos-de-classificacao', CASE WHEN (SELECT id FROM courses WHERE institution = 'EV.G' AND access_url = 'https://www.escolavirtual.gov.br/cursos/introducao-a-ciencia-de-dados-modelos-de-classificacao') IS NULL THEN 'Introdução à Ciência de Dados - Modelos de Classificação' ELSE NULL END, 'Aprendizado de máquina supervisionado com algoritmos de classificação: KNN, Naïve Bayes, Árvores de Decisão, Redes Neurais e SVM.', 480, true, 'GRATUITO', 'pt-BR', DATE '2026-12-28');
-- cursos.csv:37
INSERT INTO courses (institution, access_url, title, description, duration_minutes, is_free, certificate_type, language, last_verified_at) VALUES ('EV.G', 'https://www.escolavirtual.gov.br/cursos/introducao-a-ciencia-de-dados-tratamento-de-dados', CASE WHEN (SELECT id FROM courses WHERE institution = 'EV.G' AND access_url = 'https://www.escolavirtual.gov.br/cursos/introducao-a-ciencia-de-dados-tratamento-de-dados') IS NULL THEN 'Introdução à Ciência de Dados - Tratamento de Dados' ELSE NULL END, 'Pré-processamento de dados antes da modelagem: limpeza de inconsistências e valores ausentes, redução de dimensionalidade, normalização e discretização.', 120, true, 'GRATUITO', 'pt-BR', DATE '2026-12-28');
-- cursos.csv:38
INSERT INTO courses (institution, access_url, title, description, duration_minutes, is_free, certificate_type, language, last_verified_at) VALUES ('EV.G', 'https://www.escolavirtual.gov.br/cursos/big-data-em-apoio-a-tomada-de-decisao', CASE WHEN (SELECT id FROM courses WHERE institution = 'EV.G' AND access_url = 'https://www.escolavirtual.gov.br/cursos/big-data-em-apoio-a-tomada-de-decisao') IS NULL THEN 'Big Data em Apoio à Tomada de Decisão' ELSE NULL END, 'Conceitos de Big Data, coleta, gestão e processamento de grandes volumes de dados para apoiar decisões estratégicas e operacionais.', 1500, true, 'GRATUITO', 'pt-BR', DATE '2026-12-28');
-- cursos.csv:39
INSERT INTO courses (institution, access_url, title, description, duration_minutes, is_free, certificate_type, language, last_verified_at) VALUES ('EV.G', 'https://www.escolavirtual.gov.br/cursos/visualizacao-de-dados-aplicada-a-transformacao-digital', CASE WHEN (SELECT id FROM courses WHERE institution = 'EV.G' AND access_url = 'https://www.escolavirtual.gov.br/cursos/visualizacao-de-dados-aplicada-a-transformacao-digital') IS NULL THEN 'Visualização de Dados Aplicada à Transformação Digital' ELSE NULL END, 'Princípios de Data Visualization e Data Storytelling para construção de dashboards e painéis analíticos claros em serviços digitais.', 1500, true, 'GRATUITO', 'pt-BR', DATE '2026-12-28');
-- cursos.csv:40
INSERT INTO courses (institution, access_url, title, description, duration_minutes, is_free, certificate_type, language, last_verified_at) VALUES ('EV.G', 'https://www.escolavirtual.gov.br/cursos/capacitacao-em-governanca-de-dados', CASE WHEN (SELECT id FROM courses WHERE institution = 'EV.G' AND access_url = 'https://www.escolavirtual.gov.br/cursos/capacitacao-em-governanca-de-dados') IS NULL THEN 'Capacitação em Governança de Dados' ELSE NULL END, 'Governança, qualidade e arquitetura de dados: elementos estruturantes e ações práticas para implantação de programa de governança.', 1500, true, 'GRATUITO', 'pt-BR', DATE '2026-12-28');
-- cursos.csv:41
INSERT INTO courses (institution, access_url, title, description, duration_minutes, is_free, certificate_type, language, last_verified_at) VALUES ('EV.G', 'https://www.escolavirtual.gov.br/cursos/visao-geral-da-ia-no-azure', CASE WHEN (SELECT id FROM courses WHERE institution = 'EV.G' AND access_url = 'https://www.escolavirtual.gov.br/cursos/visao-geral-da-ia-no-azure') IS NULL THEN 'Visão Geral da IA no Azure' ELSE NULL END, 'Conceitos fundamentais de Inteligência Artificial, princípios de aprendizado de máquina e visão geral dos Serviços de IA no Microsoft Azure.', 240, true, 'GRATUITO', 'pt-BR', DATE '2026-12-28');
-- cursos.csv:42
INSERT INTO courses (institution, access_url, title, description, duration_minutes, is_free, certificate_type, language, last_verified_at) VALUES ('EV.G', 'https://www.escolavirtual.gov.br/cursos/fundamentos-da-seguranca-cibernetica-introducao-ao-cis-controls', CASE WHEN (SELECT id FROM courses WHERE institution = 'EV.G' AND access_url = 'https://www.escolavirtual.gov.br/cursos/fundamentos-da-seguranca-cibernetica-introducao-ao-cis-controls') IS NULL THEN 'Fundamentos da Segurança Cibernética - Introdução ao CIS Controls' ELSE NULL END, 'Base de segurança da informação e cibersegurança, estruturação de controles, gestão de riscos, frameworks e visão geral dos CIS Controls.', 1500, true, 'GRATUITO', 'pt-BR', DATE '2026-12-28');
-- cursos.csv:43
INSERT INTO courses (institution, access_url, title, description, duration_minutes, is_free, certificate_type, language, last_verified_at) VALUES ('EV.G', 'https://www.escolavirtual.gov.br/cursos/seguranca-cibernetica-controles-1-a-6-do-cis-controls', CASE WHEN (SELECT id FROM courses WHERE institution = 'EV.G' AND access_url = 'https://www.escolavirtual.gov.br/cursos/seguranca-cibernetica-controles-1-a-6-do-cis-controls') IS NULL THEN 'Segurança Cibernética: Controles 1 a 6 do CIS Controls' ELSE NULL END, 'Implementação técnica dos controles 1 a 6 do CIS Controls: inventário de ativos e software, proteção de dados, hardening e gestão de acessos (IAM).', 1500, true, 'GRATUITO', 'pt-BR', DATE '2026-12-28');
-- cursos.csv:44
INSERT INTO courses (institution, access_url, title, description, duration_minutes, is_free, certificate_type, language, last_verified_at) VALUES ('EV.G', 'https://www.escolavirtual.gov.br/cursos/seguranca-cibernetica-controles-7-a-12-do-cis-controls', CASE WHEN (SELECT id FROM courses WHERE institution = 'EV.G' AND access_url = 'https://www.escolavirtual.gov.br/cursos/seguranca-cibernetica-controles-7-a-12-do-cis-controls') IS NULL THEN 'Segurança Cibernética: Controles 7 a 12 do CIS Controls' ELSE NULL END, 'Controles 7 a 12 do CIS Controls: gestão contínua de vulnerabilidades, logs de auditoria, defesa contra malware, backup e segurança de redes.', 1500, true, 'GRATUITO', 'pt-BR', DATE '2026-12-28');
-- cursos.csv:45
INSERT INTO courses (institution, access_url, title, description, duration_minutes, is_free, certificate_type, language, last_verified_at) VALUES ('EV.G', 'https://www.escolavirtual.gov.br/cursos/seguranca-cibernetica-controles-13-a-18-do-cis-controls', CASE WHEN (SELECT id FROM courses WHERE institution = 'EV.G' AND access_url = 'https://www.escolavirtual.gov.br/cursos/seguranca-cibernetica-controles-13-a-18-do-cis-controls') IS NULL THEN 'Segurança Cibernética: Controles 13 a 18 do CIS Controls' ELSE NULL END, 'Etapa avançada do CIS Controls (13 a 18): defesa e monitoramento de rede, segurança de aplicações (AppSec), resposta a incidentes e pentest.', 1500, true, 'GRATUITO', 'pt-BR', DATE '2026-12-28');
-- cursos.csv:46
INSERT INTO courses (institution, access_url, title, description, duration_minutes, is_free, certificate_type, language, last_verified_at) VALUES ('EV.G', 'https://www.escolavirtual.gov.br/cursos/fundamentos-da-lei-geral-de-protecao-de-dados-lgpd', CASE WHEN (SELECT id FROM courses WHERE institution = 'EV.G' AND access_url = 'https://www.escolavirtual.gov.br/cursos/fundamentos-da-lei-geral-de-protecao-de-dados-lgpd') IS NULL THEN 'Fundamentos da Lei Geral de Proteção de Dados (LGPD)' ELSE NULL END, 'Conceitos da LGPD, direitos do titular, tratamento e compartilhamento de dados pessoais, segurança no tratamento e conformidade prática.', 900, true, 'GRATUITO', 'pt-BR', DATE '2026-12-28');
-- cursos.csv:47
INSERT INTO courses (institution, access_url, title, description, duration_minutes, is_free, certificate_type, language, last_verified_at) VALUES ('Udemy', 'https://www.udemy.com/course/criar-api-rest-spring-boot/', CASE WHEN (SELECT id FROM courses WHERE institution = 'Udemy' AND access_url = 'https://www.udemy.com/course/criar-api-rest-spring-boot/') IS NULL THEN 'Criando API REST com Spring Boot' ELSE NULL END, 'Construção e consumo de API RESTful em Java e Spring Boot com CRUD usando Hibernate, JPA e MySQL, além de testes de endpoints no Postman.', 42, true, 'NAO_OFERECE', 'pt-BR', DATE '2026-12-28');
-- cursos.csv:48
INSERT INTO courses (institution, access_url, title, description, duration_minutes, is_free, certificate_type, language, last_verified_at) VALUES ('Udemy', 'https://www.udemy.com/course/introducao-ao-java-e-orientacao-a-objetos/', CASE WHEN (SELECT id FROM courses WHERE institution = 'Udemy' AND access_url = 'https://www.udemy.com/course/introducao-ao-java-e-orientacao-a-objetos/') IS NULL THEN 'Introdução ao Java e Orientação a objetos' ELSE NULL END, 'Fundamentos da plataforma Java e Programação Orientada a Objetos estruturando classes, objetos e encapsulamento.', 71, true, 'NAO_OFERECE', 'pt-BR', DATE '2026-12-28');
-- cursos.csv:49
INSERT INTO courses (institution, access_url, title, description, duration_minutes, is_free, certificate_type, language, last_verified_at) VALUES ('Udemy', 'https://www.udemy.com/course/dominando-spring-data-jpa/', CASE WHEN (SELECT id FROM courses WHERE institution = 'Udemy' AND access_url = 'https://www.udemy.com/course/dominando-spring-data-jpa/') IS NULL THEN '[NOVO] Dominando Hibernate e Spring Data JPA - Spring Boot 3' ELSE NULL END, 'Persistência de dados em Java com Spring Boot 3: entidades, relacionamentos, herança, JPQL, Criteria API, Native Queries, Spring Data JPA e N+1.', 107, true, 'NAO_OFERECE', 'pt-BR', DATE '2026-12-28');
-- cursos.csv:50
INSERT INTO courses (institution, access_url, title, description, duration_minutes, is_free, certificate_type, language, last_verified_at) VALUES ('Udemy', 'https://www.udemy.com/course/des-web-quarkus-basico/', CASE WHEN (SELECT id FROM courses WHERE institution = 'Udemy' AND access_url = 'https://www.udemy.com/course/des-web-quarkus-basico/') IS NULL THEN 'Desenvolvimento Web com Quarkus - Básico' ELSE NULL END, 'Introdução ao framework Quarkus e MicroProfile para criação de microsserviços nativos em nuvem com Java.', 100, true, 'NAO_OFERECE', 'pt-BR', DATE '2026-12-28');
-- cursos.csv:51
INSERT INTO courses (institution, access_url, title, description, duration_minutes, is_free, certificate_type, language, last_verified_at) VALUES ('Udemy', 'https://www.udemy.com/course/consumindo-uma-api-de-filmes-com-react-e-ts/', CASE WHEN (SELECT id FROM courses WHERE institution = 'Udemy' AND access_url = 'https://www.udemy.com/course/consumindo-uma-api-de-filmes-com-react-e-ts/') IS NULL THEN 'Consumindo uma Api de filmes com React e TS' ELSE NULL END, 'Consumo prático de API REST externa com React e TypeScript, configurando rotas, páginas, componentes e exibição dinâmica de dados.', 112, true, 'NAO_OFERECE', 'pt-BR', DATE '2026-12-28');
-- cursos.csv:52
INSERT INTO courses (institution, access_url, title, description, duration_minutes, is_free, certificate_type, language, last_verified_at) VALUES ('Udemy', 'https://www.udemy.com/course/fundamentos-prisma-orm/', CASE WHEN (SELECT id FROM courses WHERE institution = 'Udemy' AND access_url = 'https://www.udemy.com/course/fundamentos-prisma-orm/') IS NULL THEN 'Fundamentos Prisma ORM' ELSE NULL END, 'Criação de API CRUD com Node.js, Express, TypeScript e Prisma ORM utilizando banco em Docker Compose, Git e deploy.', 65, true, 'NAO_OFERECE', 'pt-BR', DATE '2026-12-28');
-- cursos.csv:53
INSERT INTO courses (institution, access_url, title, description, duration_minutes, is_free, certificate_type, language, last_verified_at) VALUES ('Udemy', 'https://www.udemy.com/course/angular-9-essencial/', CASE WHEN (SELECT id FROM courses WHERE institution = 'Udemy' AND access_url = 'https://www.udemy.com/course/angular-9-essencial/') IS NULL THEN 'Angular 9 Essencial' ELSE NULL END, 'Desenvolvimento de SPA com Angular construindo CRUD na prática com componentes, diretivas, pipes, serviços e conceitos de RxJS.', 119, true, 'NAO_OFERECE', 'pt-BR', DATE '2026-12-28');
-- cursos.csv:54
INSERT INTO courses (institution, access_url, title, description, duration_minutes, is_free, certificate_type, language, last_verified_at) VALUES ('Udemy', 'https://www.udemy.com/course/introducao-ao-vue-js/', CASE WHEN (SELECT id FROM courses WHERE institution = 'Udemy' AND access_url = 'https://www.udemy.com/course/introducao-ao-vue-js/') IS NULL THEN 'Introdução ao Vue JS' ELSE NULL END, 'Reatividade com Vue.js, diretivas (v-model, v-if, v-for, v-on), propriedades de ciclo de vida e consumo de consulta de CEP.', 53, true, 'NAO_OFERECE', 'pt-BR', DATE '2026-12-28');
-- cursos.csv:55
INSERT INTO courses (institution, access_url, title, description, duration_minutes, is_free, certificate_type, language, last_verified_at) VALUES ('Udemy', 'https://www.udemy.com/course/node-js-express-typescript-formulario-com-imagem-next/', CASE WHEN (SELECT id FROM courses WHERE institution = 'Udemy' AND access_url = 'https://www.udemy.com/course/node-js-express-typescript-formulario-com-imagem-next/') IS NULL THEN 'Node Js Express Typescript - Formulário com imagem - Next' ELSE NULL END, 'Implementação de formulários multipart/form-data com upload de imagens em Node.js, Express, TypeScript e Multer integrado a Next.js.', 113, true, 'NAO_OFERECE', 'pt-BR', DATE '2026-12-28');
-- cursos.csv:56
INSERT INTO courses (institution, access_url, title, description, duration_minutes, is_free, certificate_type, language, last_verified_at) VALUES ('Udemy', 'https://www.udemy.com/course/c-e-c-fundamentos-para-logica-de-programacao/', CASE WHEN (SELECT id FROM courses WHERE institution = 'Udemy' AND access_url = 'https://www.udemy.com/course/c-e-c-fundamentos-para-logica-de-programacao/') IS NULL THEN 'Aprenda Linguagem C - Fundamentos Para Lógica de Programação' ELSE NULL END, 'Lógica de programação com linguagem C: variáveis, tipos primitivos, operações matemáticas, estruturas condicionais e conectivos lógicos.', 122, true, 'NAO_OFERECE', 'pt-BR', DATE '2026-12-28');
-- cursos.csv:57
INSERT INTO courses (institution, access_url, title, description, duration_minutes, is_free, certificate_type, language, last_verified_at) VALUES ('Udemy', 'https://www.udemy.com/course/cplusplus-intermediario/', CASE WHEN (SELECT id FROM courses WHERE institution = 'Udemy' AND access_url = 'https://www.udemy.com/course/cplusplus-intermediario/') IS NULL THEN 'Curso de C++ - Intermediário' ELSE NULL END, 'Recursos intermediários e otimização de código na linguagem C++ por meio de exemplos passo a passo em 134 aulas.', 1795, true, 'NAO_OFERECE', 'pt-BR', DATE '2026-12-28');
-- cursos.csv:58
INSERT INTO courses (institution, access_url, title, description, duration_minutes, is_free, certificate_type, language, last_verified_at) VALUES ('Udemy', 'https://www.udemy.com/course/introducao-ao-c-uma-abordagem-pratica-modulo-i/', CASE WHEN (SELECT id FROM courses WHERE institution = 'Udemy' AND access_url = 'https://www.udemy.com/course/introducao-ao-c-uma-abordagem-pratica-modulo-i/') IS NULL THEN 'Introdução ao C# - Uma Abordagem Prática (Módulo I)' ELSE NULL END, 'Visão prática da linguagem C#, ferramentas do ecossistema .NET e fundamentos de programação aplicados em pequenos projetos.', 107, true, 'NAO_OFERECE', 'pt-BR', DATE '2026-12-28');
-- cursos.csv:59
INSERT INTO courses (institution, access_url, title, description, duration_minutes, is_free, certificate_type, language, last_verified_at) VALUES ('Udemy', 'https://www.udemy.com/course/aspnet-mvc-com-ef/', CASE WHEN (SELECT id FROM courses WHERE institution = 'Udemy' AND access_url = 'https://www.udemy.com/course/aspnet-mvc-com-ef/') IS NULL THEN 'ASP.NET MVC' ELSE NULL END, 'Criação de aplicação web com ASP.NET MVC e C#, persistência em banco de dados com Entity Framework e controle de esquema com Migrations.', 56, true, 'NAO_OFERECE', 'pt-BR', DATE '2026-12-28');
-- cursos.csv:60
INSERT INTO courses (institution, access_url, title, description, duration_minutes, is_free, certificate_type, language, last_verified_at) VALUES ('Udemy', 'https://www.udemy.com/course/kotlin-aprenda-do-zero-modulo-basico/', CASE WHEN (SELECT id FROM courses WHERE institution = 'Udemy' AND access_url = 'https://www.udemy.com/course/kotlin-aprenda-do-zero-modulo-basico/') IS NULL THEN 'Aprenda o básico da linguagem Kotlin' ELSE NULL END, 'Sintaxe e fundamentos de Kotlin: variáveis, tipos primitivos, atributos, métodos, filas e listas como base para backend e Android.', 233, true, 'NAO_OFERECE', 'pt-BR', DATE '2026-12-28');
-- cursos.csv:61
INSERT INTO courses (institution, access_url, title, description, duration_minutes, is_free, certificate_type, language, last_verified_at) VALUES ('Udemy', 'https://www.udemy.com/course/gerenciador-de-banco-de-dados-python-postgressql/', CASE WHEN (SELECT id FROM courses WHERE institution = 'Udemy' AND access_url = 'https://www.udemy.com/course/gerenciador-de-banco-de-dados-python-postgressql/') IS NULL THEN 'Gerenciador de banco de dados - Python + PostgresSQL' ELSE NULL END, 'Construção prática de CRUD em Python conectado ao PostgreSQL com psycopg2, modelagem de tabelas relacionadas e proteção de credenciais com .env.', 68, true, 'NAO_OFERECE', 'pt-BR', DATE '2026-12-28');
-- cursos.csv:62
INSERT INTO courses (institution, access_url, title, description, duration_minutes, is_free, certificate_type, language, last_verified_at) VALUES ('Udemy', 'https://www.udemy.com/course/sqlserver-expert-querytuning/', CASE WHEN (SELECT id FROM courses WHERE institution = 'Udemy' AND access_url = 'https://www.udemy.com/course/sqlserver-expert-querytuning/') IS NULL THEN 'SQL Server Query Tuning Grátis' ELSE NULL END, 'Otimização de consultas (Query Tuning) no Microsoft SQL Server 2022: arquitetura de tabelas e índices, planos de execução e estatísticas.', 99, true, 'NAO_OFERECE', 'pt-BR', DATE '2026-12-28');
-- cursos.csv:63
INSERT INTO courses (institution, access_url, title, description, duration_minutes, is_free, certificate_type, language, last_verified_at) VALUES ('Udemy', 'https://www.udemy.com/course/introducao-ao-mongodb-facil-e-simples/', CASE WHEN (SELECT id FROM courses WHERE institution = 'Udemy' AND access_url = 'https://www.udemy.com/course/introducao-ao-mongodb-facil-e-simples/') IS NULL THEN 'Introdução ao MongoDB: Fácil e Simples' ELSE NULL END, 'Introdução a bancos NoSQL orientados a documentos com MongoDB: instalação, operações CRUD e integração com Python e R.', 78, true, 'NAO_OFERECE', 'pt-BR', DATE '2026-12-28');
-- cursos.csv:64
INSERT INTO courses (institution, access_url, title, description, duration_minutes, is_free, certificate_type, language, last_verified_at) VALUES ('Udemy', 'https://www.udemy.com/course/kubernetes-o-be-a-ba/', CASE WHEN (SELECT id FROM courses WHERE institution = 'Udemy' AND access_url = 'https://www.udemy.com/course/kubernetes-o-be-a-ba/') IS NULL THEN 'Kubernetes: o bé-á-bá —Ideal p/ iniciantes em DevOps e Cloud' ELSE NULL END, 'Arquitetura conceitual do Kubernetes explicando Pods, Nodes, Clusters, Containers e orquestração escalável de aplicações.', 34, true, 'NAO_OFERECE', 'pt-BR', DATE '2026-12-28');
-- cursos.csv:65
INSERT INTO courses (institution, access_url, title, description, duration_minutes, is_free, certificate_type, language, last_verified_at) VALUES ('Udemy', 'https://www.udemy.com/course/criando-pipeline-nginx-aws/', CASE WHEN (SELECT id FROM courses WHERE institution = 'Udemy' AND access_url = 'https://www.udemy.com/course/criando-pipeline-nginx-aws/') IS NULL THEN 'Criando Pipeline CI/CD Nginx na AWS gratuitamente' ELSE NULL END, 'Criação de pipeline automatizado de CI/CD para publicar aplicação Nginx no nível gratuito da AWS com CodePipeline, S3 e EC2.', 40, true, 'NAO_OFERECE', 'pt-BR', DATE '2026-12-28');
-- cursos.csv:66
INSERT INTO courses (institution, access_url, title, description, duration_minutes, is_free, certificate_type, language, last_verified_at) VALUES ('Udemy', 'https://www.udemy.com/course/ddd-tdd-e-clean-architecture-na-pratica-com-nestjs/', CASE WHEN (SELECT id FROM courses WHERE institution = 'Udemy' AND access_url = 'https://www.udemy.com/course/ddd-tdd-e-clean-architecture-na-pratica-com-nestjs/') IS NULL THEN 'DDD, TDD e Clean Architecture na prática com NestJS' ELSE NULL END, 'Construção guiada por TDD (Vitest) de domínio isolado com Domain-Driven Design e Clean Architecture em Node.js, TypeScript e NestJS.', 109, true, 'NAO_OFERECE', 'pt-BR', DATE '2026-12-28');
-- cursos.csv:67
INSERT INTO courses (institution, access_url, title, description, duration_minutes, is_free, certificate_type, language, last_verified_at) VALUES ('Udemy', 'https://www.udemy.com/course/playwright-axe-core-testes-de-acessibilidade/', CASE WHEN (SELECT id FROM courses WHERE institution = 'Udemy' AND access_url = 'https://www.udemy.com/course/playwright-axe-core-testes-de-acessibilidade/') IS NULL THEN 'Playwright + Axe-core: Testes de Acessibilidade' ELSE NULL END, 'Automação de testes de acessibilidade web com Playwright, Pytest, axe-core, Page Object Model e integração como gate no GitHub Actions.', 101, true, 'NAO_OFERECE', 'pt-BR', DATE '2026-12-28');
-- cursos.csv:68
INSERT INTO courses (institution, access_url, title, description, duration_minutes, is_free, certificate_type, language, last_verified_at) VALUES ('Udemy', 'https://www.udemy.com/course/pandas-para-iniciantes-aprenda-a-manipular-dados-python/', CASE WHEN (SELECT id FROM courses WHERE institution = 'Udemy' AND access_url = 'https://www.udemy.com/course/pandas-para-iniciantes-aprenda-a-manipular-dados-python/') IS NULL THEN 'Pandas para iniciantes: Aprenda a manipular dados - Python' ELSE NULL END, 'Manipulação, limpeza, filtragem, agrupamento, união e análise estatística de conjuntos de dados em Python com a biblioteca Pandas.', 67, true, 'NAO_OFERECE', 'pt-BR', DATE '2026-12-28');
-- cursos.csv:69
INSERT INTO courses (institution, access_url, title, description, duration_minutes, is_free, certificate_type, language, last_verified_at) VALUES ('Udemy', 'https://www.udemy.com/course/guia-iniciantes-machine-learning-data-science/', CASE WHEN (SELECT id FROM courses WHERE institution = 'Udemy' AND access_url = 'https://www.udemy.com/course/guia-iniciantes-machine-learning-data-science/') IS NULL THEN 'Machine Learning e Data Science: O Guia para Iniciantes' ELSE NULL END, 'Fundamentos práticos de algoritmos de Machine Learning (Naïve Bayes, Árvores de Decisão, SVM, Redes Neurais, Regressão e K-means) sem código.', 113, true, 'NAO_OFERECE', 'pt-BR', DATE '2026-12-28');
-- cursos.csv:70
INSERT INTO courses (institution, access_url, title, description, duration_minutes, is_free, certificate_type, language, last_verified_at) VALUES ('Udemy', 'https://www.udemy.com/course/introducao-a-seguranca-da-informacao/', CASE WHEN (SELECT id FROM courses WHERE institution = 'Udemy' AND access_url = 'https://www.udemy.com/course/introducao-a-seguranca-da-informacao/') IS NULL THEN 'Introdução à Segurança da Informação' ELSE NULL END, 'Fundamentos de Segurança da Informação, noções de Ethical Hacking e PenTest, contexto da LGPD e cibersegurança em nuvem e IoT.', 67, true, 'NAO_OFERECE', 'pt-BR', DATE '2026-12-28');
-- cursos.csv:71
INSERT INTO courses (institution, access_url, title, description, duration_minutes, is_free, certificate_type, language, last_verified_at) VALUES ('Udemy', 'https://www.udemy.com/course/receita-para-levantar-requisitos-de-software/', CASE WHEN (SELECT id FROM courses WHERE institution = 'Udemy' AND access_url = 'https://www.udemy.com/course/receita-para-levantar-requisitos-de-software/') IS NULL THEN 'Receita para Levantar Requisitos de Software' ELSE NULL END, 'Técnicas práticas para levantamento e captação de requisitos de software junto a clientes e usuários conforme o perfil da audiência.', 95, true, 'NAO_OFERECE', 'pt-BR', DATE '2026-12-28');
-- cursos_competencias.csv:2
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'Curso em Vídeo' AND access_url = 'https://www.cursoemvideo.com/curso/curso-de-algoritmo/'), (SELECT id FROM skills WHERE name = 'Lógica de Programação'));
-- cursos_competencias.csv:3
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'Curso em Vídeo' AND access_url = 'https://www.cursoemvideo.com/curso/curso-de-algoritmo/'), (SELECT id FROM skills WHERE name = 'Resolução de Problemas'));
-- cursos_competencias.csv:4
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'Curso em Vídeo' AND access_url = 'https://www.cursoemvideo.com/curso/java-basico/'), (SELECT id FROM skills WHERE name = 'Lógica de Programação'));
-- cursos_competencias.csv:5
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'Curso em Vídeo' AND access_url = 'https://www.cursoemvideo.com/curso/java-basico/'), (SELECT id FROM skills WHERE name = 'Desenvolvimento Back-end'));
-- cursos_competencias.csv:6
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'Curso em Vídeo' AND access_url = 'https://www.cursoemvideo.com/curso/java-basico/'), (SELECT id FROM skills WHERE name = 'Java'));
-- cursos_competencias.csv:7
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'Curso em Vídeo' AND access_url = 'https://www.cursoemvideo.com/curso/java-poo/'), (SELECT id FROM skills WHERE name = 'Programação Orientada a Objetos'));
-- cursos_competencias.csv:8
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'Curso em Vídeo' AND access_url = 'https://www.cursoemvideo.com/curso/java-poo/'), (SELECT id FROM skills WHERE name = 'Desenvolvimento Back-end'));
-- cursos_competencias.csv:9
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'Curso em Vídeo' AND access_url = 'https://www.cursoemvideo.com/curso/java-poo/'), (SELECT id FROM skills WHERE name = 'Java'));
-- cursos_competencias.csv:10
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'Curso em Vídeo' AND access_url = 'https://www.cursoemvideo.com/curso/python-3-mundo-1/'), (SELECT id FROM skills WHERE name = 'Python'));
-- cursos_competencias.csv:11
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'Curso em Vídeo' AND access_url = 'https://www.cursoemvideo.com/curso/python-3-mundo-1/'), (SELECT id FROM skills WHERE name = 'Lógica de Programação'));
-- cursos_competencias.csv:12
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'Curso em Vídeo' AND access_url = 'https://www.cursoemvideo.com/curso/python-3-mundo-2/'), (SELECT id FROM skills WHERE name = 'Python'));
-- cursos_competencias.csv:13
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'Curso em Vídeo' AND access_url = 'https://www.cursoemvideo.com/curso/python-3-mundo-2/'), (SELECT id FROM skills WHERE name = 'Lógica de Programação'));
-- cursos_competencias.csv:14
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'Curso em Vídeo' AND access_url = 'https://www.cursoemvideo.com/curso/python-3-mundo-3/'), (SELECT id FROM skills WHERE name = 'Python'));
-- cursos_competencias.csv:15
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'Curso em Vídeo' AND access_url = 'https://www.cursoemvideo.com/curso/python-3-mundo-3/'), (SELECT id FROM skills WHERE name = 'Desenvolvimento Back-end'));
-- cursos_competencias.csv:16
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'Curso em Vídeo' AND access_url = 'https://www.cursoemvideo.com/curso/javascript/'), (SELECT id FROM skills WHERE name = 'JavaScript'));
-- cursos_competencias.csv:17
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'Curso em Vídeo' AND access_url = 'https://www.cursoemvideo.com/curso/javascript/'), (SELECT id FROM skills WHERE name = 'Desenvolvimento Front-end'));
-- cursos_competencias.csv:18
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'Curso em Vídeo' AND access_url = 'https://www.cursoemvideo.com/curso/html5-css3-modulo1/'), (SELECT id FROM skills WHERE name = 'HTML e CSS'));
-- cursos_competencias.csv:19
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'Curso em Vídeo' AND access_url = 'https://www.cursoemvideo.com/curso/html5-css3-modulo1/'), (SELECT id FROM skills WHERE name = 'Desenvolvimento Front-end'));
-- cursos_competencias.csv:20
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'Curso em Vídeo' AND access_url = 'https://www.cursoemvideo.com/curso/curso-html5-e-css3-modulo-2-de-5-40-horas/'), (SELECT id FROM skills WHERE name = 'HTML e CSS'));
-- cursos_competencias.csv:21
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'Curso em Vídeo' AND access_url = 'https://www.cursoemvideo.com/curso/curso-html5-e-css3-modulo-2-de-5-40-horas/'), (SELECT id FROM skills WHERE name = 'Desenvolvimento Front-end'));
-- cursos_competencias.csv:22
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'Curso em Vídeo' AND access_url = 'https://www.cursoemvideo.com/curso/curso-html5-e-css3-modulo-2-de-5-40-horas/'), (SELECT id FROM skills WHERE name = 'Design de Interfaces'));
-- cursos_competencias.csv:23
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'Curso em Vídeo' AND access_url = 'https://www.cursoemvideo.com/curso/curso-html5-e-css3-modulo-3-de-5-40-horas/'), (SELECT id FROM skills WHERE name = 'HTML e CSS'));
-- cursos_competencias.csv:24
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'Curso em Vídeo' AND access_url = 'https://www.cursoemvideo.com/curso/curso-html5-e-css3-modulo-3-de-5-40-horas/'), (SELECT id FROM skills WHERE name = 'Git'));
-- cursos_competencias.csv:25
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'Curso em Vídeo' AND access_url = 'https://www.cursoemvideo.com/curso/curso-html5-e-css3-modulo-3-de-5-40-horas/'), (SELECT id FROM skills WHERE name = 'GitHub'));
-- cursos_competencias.csv:26
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'Curso em Vídeo' AND access_url = 'https://www.cursoemvideo.com/curso/curso-html5-e-css3-modulo-4-de-5-40-horas/'), (SELECT id FROM skills WHERE name = 'HTML e CSS'));
-- cursos_competencias.csv:27
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'Curso em Vídeo' AND access_url = 'https://www.cursoemvideo.com/curso/curso-html5-e-css3-modulo-4-de-5-40-horas/'), (SELECT id FROM skills WHERE name = 'Desenvolvimento Web Responsivo'));
-- cursos_competencias.csv:28
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'Curso em Vídeo' AND access_url = 'https://www.cursoemvideo.com/curso/curso-html5-e-css3-modulo-5-de-5-40-horas/'), (SELECT id FROM skills WHERE name = 'HTML e CSS'));
-- cursos_competencias.csv:29
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'Curso em Vídeo' AND access_url = 'https://www.cursoemvideo.com/curso/curso-html5-e-css3-modulo-5-de-5-40-horas/'), (SELECT id FROM skills WHERE name = 'Desenvolvimento Web Responsivo'));
-- cursos_competencias.csv:30
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'Curso em Vídeo' AND access_url = 'https://www.cursoemvideo.com/curso/curso-html5-e-css3-modulo-5-de-5-40-horas/'), (SELECT id FROM skills WHERE name = 'Desenvolvimento Front-end'));
-- cursos_competencias.csv:31
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'Curso em Vídeo' AND access_url = 'https://www.cursoemvideo.com/curso/curso-de-php-moderno-modulo-01/'), (SELECT id FROM skills WHERE name = 'Desenvolvimento Back-end'));
-- cursos_competencias.csv:32
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'Curso em Vídeo' AND access_url = 'https://www.cursoemvideo.com/curso/curso-de-php-moderno-modulo-01/'), (SELECT id FROM skills WHERE name = 'PHP'));
-- cursos_competencias.csv:33
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'Curso em Vídeo' AND access_url = 'https://www.cursoemvideo.com/curso/mysql/'), (SELECT id FROM skills WHERE name = 'Banco de Dados SQL'));
-- cursos_competencias.csv:34
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'Curso em Vídeo' AND access_url = 'https://www.cursoemvideo.com/curso/mysql/'), (SELECT id FROM skills WHERE name = 'Modelagem de Dados'));
-- cursos_competencias.csv:35
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'Curso em Vídeo' AND access_url = 'https://www.cursoemvideo.com/curso/mysql/'), (SELECT id FROM skills WHERE name = 'MySQL'));
-- cursos_competencias.csv:36
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'Curso em Vídeo' AND access_url = 'https://www.cursoemvideo.com/curso/curso-de-git-e-github/'), (SELECT id FROM skills WHERE name = 'Git'));
-- cursos_competencias.csv:37
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'Curso em Vídeo' AND access_url = 'https://www.cursoemvideo.com/curso/curso-de-git-e-github/'), (SELECT id FROM skills WHERE name = 'GitHub'));
-- cursos_competencias.csv:38
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'Curso em Vídeo' AND access_url = 'https://www.cursoemvideo.com/curso/linux/'), (SELECT id FROM skills WHERE name = 'Sistemas Operacionais'));
-- cursos_competencias.csv:39
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'Curso em Vídeo' AND access_url = 'https://www.cursoemvideo.com/curso/linux/'), (SELECT id FROM skills WHERE name = 'Linux'));
-- cursos_competencias.csv:40
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'Curso em Vídeo' AND access_url = 'https://www.cursoemvideo.com/curso/redes-de-computadores/'), (SELECT id FROM skills WHERE name = 'Redes de Computadores'));
-- cursos_competencias.csv:41
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'Curso em Vídeo' AND access_url = 'https://www.cursoemvideo.com/curso/redes-de-computadores/'), (SELECT id FROM skills WHERE name = 'Suporte Técnico'));
-- cursos_competencias.csv:42
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'Curso em Vídeo' AND access_url = 'https://www.cursoemvideo.com/curso/hardware/'), (SELECT id FROM skills WHERE name = 'Suporte Técnico'));
-- cursos_competencias.csv:43
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'Curso em Vídeo' AND access_url = 'https://www.cursoemvideo.com/curso/hardware/'), (SELECT id FROM skills WHERE name = 'Sistemas Operacionais'));
-- cursos_competencias.csv:44
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'Curso em Vídeo' AND access_url = 'https://www.cursoemvideo.com/curso/seguranca-da-informacao-modulo-00/'), (SELECT id FROM skills WHERE name = 'Segurança da Informação'));
-- cursos_competencias.csv:45
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'Curso em Vídeo' AND access_url = 'https://www.cursoemvideo.com/curso/seguranca-da-informacao-modulo-01-20-horas/'), (SELECT id FROM skills WHERE name = 'Segurança da Informação'));
-- cursos_competencias.csv:46
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'Curso em Vídeo' AND access_url = 'https://www.cursoemvideo.com/curso/seguranca-da-informacao-modulo-02-20-horas/'), (SELECT id FROM skills WHERE name = 'Segurança da Informação'));
-- cursos_competencias.csv:47
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'Curso em Vídeo' AND access_url = 'https://www.cursoemvideo.com/curso/seguranca-da-informacao-modulo-02-20-horas/'), (SELECT id FROM skills WHERE name = 'Segurança Cibernética'));
-- cursos_competencias.csv:48
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'Curso em Vídeo' AND access_url = 'https://www.cursoemvideo.com/curso/seguranca-da-informacao-modulo-03-0-horas/'), (SELECT id FROM skills WHERE name = 'Segurança da Informação'));
-- cursos_competencias.csv:49
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'Curso em Vídeo' AND access_url = 'https://www.cursoemvideo.com/curso/seguranca-da-informacao-modulo-03-0-horas/'), (SELECT id FROM skills WHERE name = 'Redes de Computadores'));
-- cursos_competencias.csv:50
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'EV.G' AND access_url = 'https://www.escolavirtual.gov.br/cursos/solucoes-preditivas-baseadas-em-dados-com-o-uso-do-r-e-do-python'), (SELECT id FROM skills WHERE name = 'Python'));
-- cursos_competencias.csv:51
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'EV.G' AND access_url = 'https://www.escolavirtual.gov.br/cursos/solucoes-preditivas-baseadas-em-dados-com-o-uso-do-r-e-do-python'), (SELECT id FROM skills WHERE name = 'Análise de Dados'));
-- cursos_competencias.csv:52
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'EV.G' AND access_url = 'https://www.escolavirtual.gov.br/cursos/solucoes-preditivas-baseadas-em-dados-com-o-uso-do-r-e-do-python'), (SELECT id FROM skills WHERE name = 'Processamento de Dados'));
-- cursos_competencias.csv:53
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'EV.G' AND access_url = 'https://www.escolavirtual.gov.br/cursos/solucoes-preditivas-baseadas-em-dados-com-o-uso-do-r-e-do-python'), (SELECT id FROM skills WHERE name = 'Machine Learning'));
-- cursos_competencias.csv:54
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'EV.G' AND access_url = 'https://www.escolavirtual.gov.br/cursos/solucoes-preditivas-baseadas-em-dados-com-o-uso-do-r-e-do-python'), (SELECT id FROM skills WHERE name = 'Ciência de Dados'));
-- cursos_competencias.csv:55
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'EV.G' AND access_url = 'https://www.escolavirtual.gov.br/cursos/solucoes-preditivas-baseadas-em-dados-com-o-uso-do-r-e-do-python'), (SELECT id FROM skills WHERE name = 'Linguagem R'));
-- cursos_competencias.csv:56
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'EV.G' AND access_url = 'https://www.escolavirtual.gov.br/cursos/introducao-ao-processamento-de-linguagem-natural'), (SELECT id FROM skills WHERE name = 'Python'));
-- cursos_competencias.csv:57
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'EV.G' AND access_url = 'https://www.escolavirtual.gov.br/cursos/introducao-ao-processamento-de-linguagem-natural'), (SELECT id FROM skills WHERE name = 'Processamento de Dados'));
-- cursos_competencias.csv:58
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'EV.G' AND access_url = 'https://www.escolavirtual.gov.br/cursos/introducao-ao-processamento-de-linguagem-natural'), (SELECT id FROM skills WHERE name = 'Inteligência Artificial'));
-- cursos_competencias.csv:59
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'EV.G' AND access_url = 'https://www.escolavirtual.gov.br/cursos/introducao-ao-processamento-de-linguagem-natural'), (SELECT id FROM skills WHERE name = 'Ciência de Dados'));
-- cursos_competencias.csv:60
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'EV.G' AND access_url = 'https://www.escolavirtual.gov.br/cursos/introducao-ao-processamento-de-linguagem-natural'), (SELECT id FROM skills WHERE name = 'Linguagem R'));
-- cursos_competencias.csv:61
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'EV.G' AND access_url = 'https://www.escolavirtual.gov.br/cursos/analise-de-dados-em-linguagem-r'), (SELECT id FROM skills WHERE name = 'Análise de Dados'));
-- cursos_competencias.csv:62
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'EV.G' AND access_url = 'https://www.escolavirtual.gov.br/cursos/analise-de-dados-em-linguagem-r'), (SELECT id FROM skills WHERE name = 'Linguagem R'));
-- cursos_competencias.csv:63
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'EV.G' AND access_url = 'https://www.escolavirtual.gov.br/cursos/analise-de-dados-em-linguagem-r'), (SELECT id FROM skills WHERE name = 'Machine Learning'));
-- cursos_competencias.csv:64
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'EV.G' AND access_url = 'https://www.escolavirtual.gov.br/cursos/analise-de-dados-em-linguagem-r'), (SELECT id FROM skills WHERE name = 'Ciência de Dados'));
-- cursos_competencias.csv:65
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'EV.G' AND access_url = 'https://www.escolavirtual.gov.br/cursos/github-copilot'), (SELECT id FROM skills WHERE name = 'JavaScript'));
-- cursos_competencias.csv:66
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'EV.G' AND access_url = 'https://www.escolavirtual.gov.br/cursos/github-copilot'), (SELECT id FROM skills WHERE name = 'Desenvolvimento Front-end'));
-- cursos_competencias.csv:67
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'EV.G' AND access_url = 'https://www.escolavirtual.gov.br/cursos/github-copilot'), (SELECT id FROM skills WHERE name = 'GitHub'));
-- cursos_competencias.csv:68
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'EV.G' AND access_url = 'https://www.escolavirtual.gov.br/cursos/github-copilot'), (SELECT id FROM skills WHERE name = 'Inteligência Artificial'));
-- cursos_competencias.csv:69
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'EV.G' AND access_url = 'https://www.escolavirtual.gov.br/cursos/github-actions'), (SELECT id FROM skills WHERE name = 'Git'));
-- cursos_competencias.csv:70
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'EV.G' AND access_url = 'https://www.escolavirtual.gov.br/cursos/github-actions'), (SELECT id FROM skills WHERE name = 'Desenvolvimento Back-end'));
-- cursos_competencias.csv:71
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'EV.G' AND access_url = 'https://www.escolavirtual.gov.br/cursos/github-actions'), (SELECT id FROM skills WHERE name = 'GitHub'));
-- cursos_competencias.csv:72
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'EV.G' AND access_url = 'https://www.escolavirtual.gov.br/cursos/github-actions'), (SELECT id FROM skills WHERE name = 'CI/CD'));
-- cursos_competencias.csv:73
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'EV.G' AND access_url = 'https://www.escolavirtual.gov.br/cursos/github-actions'), (SELECT id FROM skills WHERE name = 'DevOps'));
-- cursos_competencias.csv:74
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'EV.G' AND access_url = 'https://www.escolavirtual.gov.br/cursos/github-codespaces'), (SELECT id FROM skills WHERE name = 'Git'));
-- cursos_competencias.csv:75
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'EV.G' AND access_url = 'https://www.escolavirtual.gov.br/cursos/github-codespaces'), (SELECT id FROM skills WHERE name = 'GitHub'));
-- cursos_competencias.csv:76
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'EV.G' AND access_url = 'https://www.escolavirtual.gov.br/cursos/github-codespaces'), (SELECT id FROM skills WHERE name = 'Computação em Nuvem'));
-- cursos_competencias.csv:77
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'EV.G' AND access_url = 'https://www.escolavirtual.gov.br/cursos/arquitetura-de-solucoes-para-transformacao-digital'), (SELECT id FROM skills WHERE name = 'Modelagem de Sistemas'));
-- cursos_competencias.csv:78
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'EV.G' AND access_url = 'https://www.escolavirtual.gov.br/cursos/arquitetura-de-solucoes-para-transformacao-digital'), (SELECT id FROM skills WHERE name = 'Arquitetura de Software'));
-- cursos_competencias.csv:79
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'EV.G' AND access_url = 'https://www.escolavirtual.gov.br/cursos/arquitetura-de-solucoes-para-transformacao-digital'), (SELECT id FROM skills WHERE name = 'DevOps'));
-- cursos_competencias.csv:80
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'EV.G' AND access_url = 'https://www.escolavirtual.gov.br/cursos/analise-de-negocios-no-desenvolvimento-de-solucoes-baseadas-em-dados'), (SELECT id FROM skills WHERE name = 'Levantamento de Requisitos'));
-- cursos_competencias.csv:81
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'EV.G' AND access_url = 'https://www.escolavirtual.gov.br/cursos/analise-de-negocios-no-desenvolvimento-de-solucoes-baseadas-em-dados'), (SELECT id FROM skills WHERE name = 'Análise de Dados'));
-- cursos_competencias.csv:82
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'EV.G' AND access_url = 'https://www.escolavirtual.gov.br/cursos/analise-de-negocios-no-desenvolvimento-de-solucoes-baseadas-em-dados'), (SELECT id FROM skills WHERE name = 'Documentação Técnica'));
-- cursos_competencias.csv:83
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'EV.G' AND access_url = 'https://www.escolavirtual.gov.br/cursos/o-papel-do-devops-na-transformacao-digital-dos-servicos-publicos'), (SELECT id FROM skills WHERE name = 'Desenvolvimento Back-end'));
-- cursos_competencias.csv:84
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'EV.G' AND access_url = 'https://www.escolavirtual.gov.br/cursos/o-papel-do-devops-na-transformacao-digital-dos-servicos-publicos'), (SELECT id FROM skills WHERE name = 'DevOps'));
-- cursos_competencias.csv:85
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'EV.G' AND access_url = 'https://www.escolavirtual.gov.br/cursos/o-papel-do-devops-na-transformacao-digital-dos-servicos-publicos'), (SELECT id FROM skills WHERE name = 'CI/CD'));
-- cursos_competencias.csv:86
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'EV.G' AND access_url = 'https://www.escolavirtual.gov.br/cursos/administracao-de-servicos-na-nuvem-de-governo'), (SELECT id FROM skills WHERE name = 'Segurança da Informação'));
-- cursos_competencias.csv:87
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'EV.G' AND access_url = 'https://www.escolavirtual.gov.br/cursos/administracao-de-servicos-na-nuvem-de-governo'), (SELECT id FROM skills WHERE name = 'Gestão de Riscos'));
-- cursos_competencias.csv:88
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'EV.G' AND access_url = 'https://www.escolavirtual.gov.br/cursos/administracao-de-servicos-na-nuvem-de-governo'), (SELECT id FROM skills WHERE name = 'Computação em Nuvem'));
-- cursos_competencias.csv:89
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'EV.G' AND access_url = 'https://www.escolavirtual.gov.br/cursos/administracao-de-servicos-na-nuvem-de-governo'), (SELECT id FROM skills WHERE name = 'DevOps'));
-- cursos_competencias.csv:90
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'EV.G' AND access_url = 'https://www.escolavirtual.gov.br/cursos/como-trabalhar-com-computadores-e-dispositivos-moveis'), (SELECT id FROM skills WHERE name = 'Suporte Técnico'));
-- cursos_competencias.csv:91
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'EV.G' AND access_url = 'https://www.escolavirtual.gov.br/cursos/como-trabalhar-com-computadores-e-dispositivos-moveis'), (SELECT id FROM skills WHERE name = 'Sistemas Operacionais'));
-- cursos_competencias.csv:92
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'EV.G' AND access_url = 'https://www.escolavirtual.gov.br/cursos/introducao-a-ciencia-de-dados-conceitos-e-ferramentas'), (SELECT id FROM skills WHERE name = 'Análise de Dados'));
-- cursos_competencias.csv:93
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'EV.G' AND access_url = 'https://www.escolavirtual.gov.br/cursos/introducao-a-ciencia-de-dados-conceitos-e-ferramentas'), (SELECT id FROM skills WHERE name = 'Business Intelligence'));
-- cursos_competencias.csv:94
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'EV.G' AND access_url = 'https://www.escolavirtual.gov.br/cursos/introducao-a-ciencia-de-dados-conceitos-e-ferramentas'), (SELECT id FROM skills WHERE name = 'Ciência de Dados'));
-- cursos_competencias.csv:95
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'EV.G' AND access_url = 'https://www.escolavirtual.gov.br/cursos/introducao-a-ciencia-de-dados-conceitos-e-ferramentas'), (SELECT id FROM skills WHERE name = 'Machine Learning'));
-- cursos_competencias.csv:96
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'EV.G' AND access_url = 'https://www.escolavirtual.gov.br/cursos/introducao-a-ciencia-de-dados-modelos-de-classificacao'), (SELECT id FROM skills WHERE name = 'Análise de Dados'));
-- cursos_competencias.csv:97
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'EV.G' AND access_url = 'https://www.escolavirtual.gov.br/cursos/introducao-a-ciencia-de-dados-modelos-de-classificacao'), (SELECT id FROM skills WHERE name = 'Processamento de Dados'));
-- cursos_competencias.csv:98
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'EV.G' AND access_url = 'https://www.escolavirtual.gov.br/cursos/introducao-a-ciencia-de-dados-modelos-de-classificacao'), (SELECT id FROM skills WHERE name = 'Machine Learning'));
-- cursos_competencias.csv:99
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'EV.G' AND access_url = 'https://www.escolavirtual.gov.br/cursos/introducao-a-ciencia-de-dados-modelos-de-classificacao'), (SELECT id FROM skills WHERE name = 'Ciência de Dados'));
-- cursos_competencias.csv:100
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'EV.G' AND access_url = 'https://www.escolavirtual.gov.br/cursos/introducao-a-ciencia-de-dados-tratamento-de-dados'), (SELECT id FROM skills WHERE name = 'Processamento de Dados'));
-- cursos_competencias.csv:101
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'EV.G' AND access_url = 'https://www.escolavirtual.gov.br/cursos/introducao-a-ciencia-de-dados-tratamento-de-dados'), (SELECT id FROM skills WHERE name = 'ETL'));
-- cursos_competencias.csv:102
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'EV.G' AND access_url = 'https://www.escolavirtual.gov.br/cursos/introducao-a-ciencia-de-dados-tratamento-de-dados'), (SELECT id FROM skills WHERE name = 'Ciência de Dados'));
-- cursos_competencias.csv:103
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'EV.G' AND access_url = 'https://www.escolavirtual.gov.br/cursos/big-data-em-apoio-a-tomada-de-decisao'), (SELECT id FROM skills WHERE name = 'Processamento de Dados'));
-- cursos_competencias.csv:104
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'EV.G' AND access_url = 'https://www.escolavirtual.gov.br/cursos/big-data-em-apoio-a-tomada-de-decisao'), (SELECT id FROM skills WHERE name = 'Análise de Dados'));
-- cursos_competencias.csv:105
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'EV.G' AND access_url = 'https://www.escolavirtual.gov.br/cursos/big-data-em-apoio-a-tomada-de-decisao'), (SELECT id FROM skills WHERE name = 'Big Data'));
-- cursos_competencias.csv:106
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'EV.G' AND access_url = 'https://www.escolavirtual.gov.br/cursos/visualizacao-de-dados-aplicada-a-transformacao-digital'), (SELECT id FROM skills WHERE name = 'Business Intelligence'));
-- cursos_competencias.csv:107
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'EV.G' AND access_url = 'https://www.escolavirtual.gov.br/cursos/visualizacao-de-dados-aplicada-a-transformacao-digital'), (SELECT id FROM skills WHERE name = 'Análise de Dados'));
-- cursos_competencias.csv:108
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'EV.G' AND access_url = 'https://www.escolavirtual.gov.br/cursos/capacitacao-em-governanca-de-dados'), (SELECT id FROM skills WHERE name = 'Modelagem de Dados'));
-- cursos_competencias.csv:109
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'EV.G' AND access_url = 'https://www.escolavirtual.gov.br/cursos/capacitacao-em-governanca-de-dados'), (SELECT id FROM skills WHERE name = 'Gestão de Riscos'));
-- cursos_competencias.csv:110
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'EV.G' AND access_url = 'https://www.escolavirtual.gov.br/cursos/visao-geral-da-ia-no-azure'), (SELECT id FROM skills WHERE name = 'Processamento de Dados'));
-- cursos_competencias.csv:111
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'EV.G' AND access_url = 'https://www.escolavirtual.gov.br/cursos/visao-geral-da-ia-no-azure'), (SELECT id FROM skills WHERE name = 'Inteligência Artificial'));
-- cursos_competencias.csv:112
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'EV.G' AND access_url = 'https://www.escolavirtual.gov.br/cursos/visao-geral-da-ia-no-azure'), (SELECT id FROM skills WHERE name = 'Computação em Nuvem'));
-- cursos_competencias.csv:113
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'EV.G' AND access_url = 'https://www.escolavirtual.gov.br/cursos/visao-geral-da-ia-no-azure'), (SELECT id FROM skills WHERE name = 'Machine Learning'));
-- cursos_competencias.csv:114
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'EV.G' AND access_url = 'https://www.escolavirtual.gov.br/cursos/fundamentos-da-seguranca-cibernetica-introducao-ao-cis-controls'), (SELECT id FROM skills WHERE name = 'Segurança Cibernética'));
-- cursos_competencias.csv:115
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'EV.G' AND access_url = 'https://www.escolavirtual.gov.br/cursos/fundamentos-da-seguranca-cibernetica-introducao-ao-cis-controls'), (SELECT id FROM skills WHERE name = 'Segurança da Informação'));
-- cursos_competencias.csv:116
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'EV.G' AND access_url = 'https://www.escolavirtual.gov.br/cursos/fundamentos-da-seguranca-cibernetica-introducao-ao-cis-controls'), (SELECT id FROM skills WHERE name = 'Gestão de Riscos'));
-- cursos_competencias.csv:117
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'EV.G' AND access_url = 'https://www.escolavirtual.gov.br/cursos/seguranca-cibernetica-controles-1-a-6-do-cis-controls'), (SELECT id FROM skills WHERE name = 'Segurança Cibernética'));
-- cursos_competencias.csv:118
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'EV.G' AND access_url = 'https://www.escolavirtual.gov.br/cursos/seguranca-cibernetica-controles-1-a-6-do-cis-controls'), (SELECT id FROM skills WHERE name = 'Segurança da Informação'));
-- cursos_competencias.csv:119
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'EV.G' AND access_url = 'https://www.escolavirtual.gov.br/cursos/seguranca-cibernetica-controles-7-a-12-do-cis-controls'), (SELECT id FROM skills WHERE name = 'Segurança Cibernética'));
-- cursos_competencias.csv:120
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'EV.G' AND access_url = 'https://www.escolavirtual.gov.br/cursos/seguranca-cibernetica-controles-7-a-12-do-cis-controls'), (SELECT id FROM skills WHERE name = 'Redes de Computadores'));
-- cursos_competencias.csv:121
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'EV.G' AND access_url = 'https://www.escolavirtual.gov.br/cursos/seguranca-cibernetica-controles-13-a-18-do-cis-controls'), (SELECT id FROM skills WHERE name = 'Segurança Cibernética'));
-- cursos_competencias.csv:122
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'EV.G' AND access_url = 'https://www.escolavirtual.gov.br/cursos/seguranca-cibernetica-controles-13-a-18-do-cis-controls'), (SELECT id FROM skills WHERE name = 'Segurança da Informação'));
-- cursos_competencias.csv:123
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'EV.G' AND access_url = 'https://www.escolavirtual.gov.br/cursos/seguranca-cibernetica-controles-13-a-18-do-cis-controls'), (SELECT id FROM skills WHERE name = 'Gestão de Riscos'));
-- cursos_competencias.csv:124
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'EV.G' AND access_url = 'https://www.escolavirtual.gov.br/cursos/fundamentos-da-lei-geral-de-protecao-de-dados-lgpd'), (SELECT id FROM skills WHERE name = 'Segurança da Informação'));
-- cursos_competencias.csv:125
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'EV.G' AND access_url = 'https://www.escolavirtual.gov.br/cursos/fundamentos-da-lei-geral-de-protecao-de-dados-lgpd'), (SELECT id FROM skills WHERE name = 'Gestão de Riscos'));
-- cursos_competencias.csv:126
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'EV.G' AND access_url = 'https://www.escolavirtual.gov.br/cursos/fundamentos-da-lei-geral-de-protecao-de-dados-lgpd'), (SELECT id FROM skills WHERE name = 'LGPD'));
-- cursos_competencias.csv:127
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'Udemy' AND access_url = 'https://www.udemy.com/course/criar-api-rest-spring-boot/'), (SELECT id FROM skills WHERE name = 'Desenvolvimento de APIs REST'));
-- cursos_competencias.csv:128
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'Udemy' AND access_url = 'https://www.udemy.com/course/criar-api-rest-spring-boot/'), (SELECT id FROM skills WHERE name = 'Desenvolvimento Back-end'));
-- cursos_competencias.csv:129
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'Udemy' AND access_url = 'https://www.udemy.com/course/criar-api-rest-spring-boot/'), (SELECT id FROM skills WHERE name = 'Testes de APIs'));
-- cursos_competencias.csv:130
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'Udemy' AND access_url = 'https://www.udemy.com/course/criar-api-rest-spring-boot/'), (SELECT id FROM skills WHERE name = 'Java'));
-- cursos_competencias.csv:131
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'Udemy' AND access_url = 'https://www.udemy.com/course/criar-api-rest-spring-boot/'), (SELECT id FROM skills WHERE name = 'Spring Boot'));
-- cursos_competencias.csv:132
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'Udemy' AND access_url = 'https://www.udemy.com/course/criar-api-rest-spring-boot/'), (SELECT id FROM skills WHERE name = 'MySQL'));
-- cursos_competencias.csv:133
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'Udemy' AND access_url = 'https://www.udemy.com/course/introducao-ao-java-e-orientacao-a-objetos/'), (SELECT id FROM skills WHERE name = 'Programação Orientada a Objetos'));
-- cursos_competencias.csv:134
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'Udemy' AND access_url = 'https://www.udemy.com/course/introducao-ao-java-e-orientacao-a-objetos/'), (SELECT id FROM skills WHERE name = 'Desenvolvimento Back-end'));
-- cursos_competencias.csv:135
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'Udemy' AND access_url = 'https://www.udemy.com/course/introducao-ao-java-e-orientacao-a-objetos/'), (SELECT id FROM skills WHERE name = 'Java'));
-- cursos_competencias.csv:136
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'Udemy' AND access_url = 'https://www.udemy.com/course/dominando-spring-data-jpa/'), (SELECT id FROM skills WHERE name = 'Desenvolvimento Back-end'));
-- cursos_competencias.csv:137
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'Udemy' AND access_url = 'https://www.udemy.com/course/dominando-spring-data-jpa/'), (SELECT id FROM skills WHERE name = 'Banco de Dados SQL'));
-- cursos_competencias.csv:138
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'Udemy' AND access_url = 'https://www.udemy.com/course/dominando-spring-data-jpa/'), (SELECT id FROM skills WHERE name = 'Java'));
-- cursos_competencias.csv:139
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'Udemy' AND access_url = 'https://www.udemy.com/course/dominando-spring-data-jpa/'), (SELECT id FROM skills WHERE name = 'Spring Boot'));
-- cursos_competencias.csv:140
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'Udemy' AND access_url = 'https://www.udemy.com/course/des-web-quarkus-basico/'), (SELECT id FROM skills WHERE name = 'Desenvolvimento Back-end'));
-- cursos_competencias.csv:141
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'Udemy' AND access_url = 'https://www.udemy.com/course/des-web-quarkus-basico/'), (SELECT id FROM skills WHERE name = 'Desenvolvimento de APIs REST'));
-- cursos_competencias.csv:142
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'Udemy' AND access_url = 'https://www.udemy.com/course/des-web-quarkus-basico/'), (SELECT id FROM skills WHERE name = 'Java'));
-- cursos_competencias.csv:143
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'Udemy' AND access_url = 'https://www.udemy.com/course/des-web-quarkus-basico/'), (SELECT id FROM skills WHERE name = 'Microsserviços'));
-- cursos_competencias.csv:144
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'Udemy' AND access_url = 'https://www.udemy.com/course/des-web-quarkus-basico/'), (SELECT id FROM skills WHERE name = 'Computação em Nuvem'));
-- cursos_competencias.csv:145
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'Udemy' AND access_url = 'https://www.udemy.com/course/consumindo-uma-api-de-filmes-com-react-e-ts/'), (SELECT id FROM skills WHERE name = 'Frameworks Front-end'));
-- cursos_competencias.csv:146
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'Udemy' AND access_url = 'https://www.udemy.com/course/consumindo-uma-api-de-filmes-com-react-e-ts/'), (SELECT id FROM skills WHERE name = 'Desenvolvimento Front-end'));
-- cursos_competencias.csv:147
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'Udemy' AND access_url = 'https://www.udemy.com/course/consumindo-uma-api-de-filmes-com-react-e-ts/'), (SELECT id FROM skills WHERE name = 'React'));
-- cursos_competencias.csv:148
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'Udemy' AND access_url = 'https://www.udemy.com/course/consumindo-uma-api-de-filmes-com-react-e-ts/'), (SELECT id FROM skills WHERE name = 'TypeScript'));
-- cursos_competencias.csv:149
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'Udemy' AND access_url = 'https://www.udemy.com/course/fundamentos-prisma-orm/'), (SELECT id FROM skills WHERE name = 'Desenvolvimento Back-end'));
-- cursos_competencias.csv:150
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'Udemy' AND access_url = 'https://www.udemy.com/course/fundamentos-prisma-orm/'), (SELECT id FROM skills WHERE name = 'Desenvolvimento de APIs REST'));
-- cursos_competencias.csv:151
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'Udemy' AND access_url = 'https://www.udemy.com/course/fundamentos-prisma-orm/'), (SELECT id FROM skills WHERE name = 'Banco de Dados SQL'));
-- cursos_competencias.csv:152
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'Udemy' AND access_url = 'https://www.udemy.com/course/fundamentos-prisma-orm/'), (SELECT id FROM skills WHERE name = 'Node.js'));
-- cursos_competencias.csv:153
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'Udemy' AND access_url = 'https://www.udemy.com/course/fundamentos-prisma-orm/'), (SELECT id FROM skills WHERE name = 'TypeScript'));
-- cursos_competencias.csv:154
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'Udemy' AND access_url = 'https://www.udemy.com/course/fundamentos-prisma-orm/'), (SELECT id FROM skills WHERE name = 'Docker'));
-- cursos_competencias.csv:155
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'Udemy' AND access_url = 'https://www.udemy.com/course/angular-9-essencial/'), (SELECT id FROM skills WHERE name = 'Frameworks Front-end'));
-- cursos_competencias.csv:156
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'Udemy' AND access_url = 'https://www.udemy.com/course/angular-9-essencial/'), (SELECT id FROM skills WHERE name = 'Desenvolvimento Front-end'));
-- cursos_competencias.csv:157
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'Udemy' AND access_url = 'https://www.udemy.com/course/angular-9-essencial/'), (SELECT id FROM skills WHERE name = 'Angular'));
-- cursos_competencias.csv:158
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'Udemy' AND access_url = 'https://www.udemy.com/course/angular-9-essencial/'), (SELECT id FROM skills WHERE name = 'TypeScript'));
-- cursos_competencias.csv:159
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'Udemy' AND access_url = 'https://www.udemy.com/course/introducao-ao-vue-js/'), (SELECT id FROM skills WHERE name = 'Frameworks Front-end'));
-- cursos_competencias.csv:160
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'Udemy' AND access_url = 'https://www.udemy.com/course/introducao-ao-vue-js/'), (SELECT id FROM skills WHERE name = 'Desenvolvimento Front-end'));
-- cursos_competencias.csv:161
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'Udemy' AND access_url = 'https://www.udemy.com/course/introducao-ao-vue-js/'), (SELECT id FROM skills WHERE name = 'Vue.js'));
-- cursos_competencias.csv:162
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'Udemy' AND access_url = 'https://www.udemy.com/course/node-js-express-typescript-formulario-com-imagem-next/'), (SELECT id FROM skills WHERE name = 'Desenvolvimento Back-end'));
-- cursos_competencias.csv:163
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'Udemy' AND access_url = 'https://www.udemy.com/course/node-js-express-typescript-formulario-com-imagem-next/'), (SELECT id FROM skills WHERE name = 'Desenvolvimento Front-end'));
-- cursos_competencias.csv:164
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'Udemy' AND access_url = 'https://www.udemy.com/course/node-js-express-typescript-formulario-com-imagem-next/'), (SELECT id FROM skills WHERE name = 'Node.js'));
-- cursos_competencias.csv:165
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'Udemy' AND access_url = 'https://www.udemy.com/course/node-js-express-typescript-formulario-com-imagem-next/'), (SELECT id FROM skills WHERE name = 'TypeScript'));
-- cursos_competencias.csv:166
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'Udemy' AND access_url = 'https://www.udemy.com/course/node-js-express-typescript-formulario-com-imagem-next/'), (SELECT id FROM skills WHERE name = 'React'));
-- cursos_competencias.csv:167
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'Udemy' AND access_url = 'https://www.udemy.com/course/c-e-c-fundamentos-para-logica-de-programacao/'), (SELECT id FROM skills WHERE name = 'Lógica de Programação'));
-- cursos_competencias.csv:168
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'Udemy' AND access_url = 'https://www.udemy.com/course/c-e-c-fundamentos-para-logica-de-programacao/'), (SELECT id FROM skills WHERE name = 'Linguagem C'));
-- cursos_competencias.csv:169
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'Udemy' AND access_url = 'https://www.udemy.com/course/cplusplus-intermediario/'), (SELECT id FROM skills WHERE name = 'Desenvolvimento Back-end'));
-- cursos_competencias.csv:170
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'Udemy' AND access_url = 'https://www.udemy.com/course/cplusplus-intermediario/'), (SELECT id FROM skills WHERE name = 'Programação Orientada a Objetos'));
-- cursos_competencias.csv:171
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'Udemy' AND access_url = 'https://www.udemy.com/course/cplusplus-intermediario/'), (SELECT id FROM skills WHERE name = 'C++'));
-- cursos_competencias.csv:172
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'Udemy' AND access_url = 'https://www.udemy.com/course/introducao-ao-c-uma-abordagem-pratica-modulo-i/'), (SELECT id FROM skills WHERE name = 'Desenvolvimento Back-end'));
-- cursos_competencias.csv:173
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'Udemy' AND access_url = 'https://www.udemy.com/course/introducao-ao-c-uma-abordagem-pratica-modulo-i/'), (SELECT id FROM skills WHERE name = 'Lógica de Programação'));
-- cursos_competencias.csv:174
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'Udemy' AND access_url = 'https://www.udemy.com/course/introducao-ao-c-uma-abordagem-pratica-modulo-i/'), (SELECT id FROM skills WHERE name = 'C#'));
-- cursos_competencias.csv:175
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'Udemy' AND access_url = 'https://www.udemy.com/course/introducao-ao-c-uma-abordagem-pratica-modulo-i/'), (SELECT id FROM skills WHERE name = '.NET'));
-- cursos_competencias.csv:176
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'Udemy' AND access_url = 'https://www.udemy.com/course/aspnet-mvc-com-ef/'), (SELECT id FROM skills WHERE name = 'Desenvolvimento Back-end'));
-- cursos_competencias.csv:177
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'Udemy' AND access_url = 'https://www.udemy.com/course/aspnet-mvc-com-ef/'), (SELECT id FROM skills WHERE name = 'Banco de Dados SQL'));
-- cursos_competencias.csv:178
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'Udemy' AND access_url = 'https://www.udemy.com/course/aspnet-mvc-com-ef/'), (SELECT id FROM skills WHERE name = 'C#'));
-- cursos_competencias.csv:179
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'Udemy' AND access_url = 'https://www.udemy.com/course/aspnet-mvc-com-ef/'), (SELECT id FROM skills WHERE name = '.NET'));
-- cursos_competencias.csv:180
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'Udemy' AND access_url = 'https://www.udemy.com/course/kotlin-aprenda-do-zero-modulo-basico/'), (SELECT id FROM skills WHERE name = 'Lógica de Programação'));
-- cursos_competencias.csv:181
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'Udemy' AND access_url = 'https://www.udemy.com/course/kotlin-aprenda-do-zero-modulo-basico/'), (SELECT id FROM skills WHERE name = 'Desenvolvimento Back-end'));
-- cursos_competencias.csv:182
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'Udemy' AND access_url = 'https://www.udemy.com/course/kotlin-aprenda-do-zero-modulo-basico/'), (SELECT id FROM skills WHERE name = 'Kotlin'));
-- cursos_competencias.csv:183
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'Udemy' AND access_url = 'https://www.udemy.com/course/gerenciador-de-banco-de-dados-python-postgressql/'), (SELECT id FROM skills WHERE name = 'Banco de Dados SQL'));
-- cursos_competencias.csv:184
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'Udemy' AND access_url = 'https://www.udemy.com/course/gerenciador-de-banco-de-dados-python-postgressql/'), (SELECT id FROM skills WHERE name = 'Python'));
-- cursos_competencias.csv:185
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'Udemy' AND access_url = 'https://www.udemy.com/course/gerenciador-de-banco-de-dados-python-postgressql/'), (SELECT id FROM skills WHERE name = 'Modelagem de Dados'));
-- cursos_competencias.csv:186
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'Udemy' AND access_url = 'https://www.udemy.com/course/gerenciador-de-banco-de-dados-python-postgressql/'), (SELECT id FROM skills WHERE name = 'PostgreSQL'));
-- cursos_competencias.csv:187
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'Udemy' AND access_url = 'https://www.udemy.com/course/sqlserver-expert-querytuning/'), (SELECT id FROM skills WHERE name = 'Banco de Dados SQL'));
-- cursos_competencias.csv:188
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'Udemy' AND access_url = 'https://www.udemy.com/course/sqlserver-expert-querytuning/'), (SELECT id FROM skills WHERE name = 'Processamento de Dados'));
-- cursos_competencias.csv:189
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'Udemy' AND access_url = 'https://www.udemy.com/course/sqlserver-expert-querytuning/'), (SELECT id FROM skills WHERE name = 'SQL Server'));
-- cursos_competencias.csv:190
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'Udemy' AND access_url = 'https://www.udemy.com/course/introducao-ao-mongodb-facil-e-simples/'), (SELECT id FROM skills WHERE name = 'Modelagem de Dados'));
-- cursos_competencias.csv:191
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'Udemy' AND access_url = 'https://www.udemy.com/course/introducao-ao-mongodb-facil-e-simples/'), (SELECT id FROM skills WHERE name = 'Desenvolvimento Back-end'));
-- cursos_competencias.csv:192
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'Udemy' AND access_url = 'https://www.udemy.com/course/introducao-ao-mongodb-facil-e-simples/'), (SELECT id FROM skills WHERE name = 'MongoDB'));
-- cursos_competencias.csv:193
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'Udemy' AND access_url = 'https://www.udemy.com/course/kubernetes-o-be-a-ba/'), (SELECT id FROM skills WHERE name = 'Sistemas Operacionais'));
-- cursos_competencias.csv:194
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'Udemy' AND access_url = 'https://www.udemy.com/course/kubernetes-o-be-a-ba/'), (SELECT id FROM skills WHERE name = 'Kubernetes'));
-- cursos_competencias.csv:195
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'Udemy' AND access_url = 'https://www.udemy.com/course/kubernetes-o-be-a-ba/'), (SELECT id FROM skills WHERE name = 'Docker'));
-- cursos_competencias.csv:196
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'Udemy' AND access_url = 'https://www.udemy.com/course/kubernetes-o-be-a-ba/'), (SELECT id FROM skills WHERE name = 'DevOps'));
-- cursos_competencias.csv:197
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'Udemy' AND access_url = 'https://www.udemy.com/course/kubernetes-o-be-a-ba/'), (SELECT id FROM skills WHERE name = 'Computação em Nuvem'));
-- cursos_competencias.csv:198
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'Udemy' AND access_url = 'https://www.udemy.com/course/criando-pipeline-nginx-aws/'), (SELECT id FROM skills WHERE name = 'Desenvolvimento Back-end'));
-- cursos_competencias.csv:199
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'Udemy' AND access_url = 'https://www.udemy.com/course/criando-pipeline-nginx-aws/'), (SELECT id FROM skills WHERE name = 'CI/CD'));
-- cursos_competencias.csv:200
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'Udemy' AND access_url = 'https://www.udemy.com/course/criando-pipeline-nginx-aws/'), (SELECT id FROM skills WHERE name = 'Computação em Nuvem'));
-- cursos_competencias.csv:201
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'Udemy' AND access_url = 'https://www.udemy.com/course/criando-pipeline-nginx-aws/'), (SELECT id FROM skills WHERE name = 'DevOps'));
-- cursos_competencias.csv:202
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'Udemy' AND access_url = 'https://www.udemy.com/course/ddd-tdd-e-clean-architecture-na-pratica-com-nestjs/'), (SELECT id FROM skills WHERE name = 'Desenvolvimento Back-end'));
-- cursos_competencias.csv:203
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'Udemy' AND access_url = 'https://www.udemy.com/course/ddd-tdd-e-clean-architecture-na-pratica-com-nestjs/'), (SELECT id FROM skills WHERE name = 'Testes de Software'));
-- cursos_competencias.csv:204
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'Udemy' AND access_url = 'https://www.udemy.com/course/ddd-tdd-e-clean-architecture-na-pratica-com-nestjs/'), (SELECT id FROM skills WHERE name = 'Modelagem de Sistemas'));
-- cursos_competencias.csv:205
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'Udemy' AND access_url = 'https://www.udemy.com/course/ddd-tdd-e-clean-architecture-na-pratica-com-nestjs/'), (SELECT id FROM skills WHERE name = 'Arquitetura de Software'));
-- cursos_competencias.csv:206
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'Udemy' AND access_url = 'https://www.udemy.com/course/ddd-tdd-e-clean-architecture-na-pratica-com-nestjs/'), (SELECT id FROM skills WHERE name = 'TDD'));
-- cursos_competencias.csv:207
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'Udemy' AND access_url = 'https://www.udemy.com/course/ddd-tdd-e-clean-architecture-na-pratica-com-nestjs/'), (SELECT id FROM skills WHERE name = 'Node.js'));
-- cursos_competencias.csv:208
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'Udemy' AND access_url = 'https://www.udemy.com/course/ddd-tdd-e-clean-architecture-na-pratica-com-nestjs/'), (SELECT id FROM skills WHERE name = 'TypeScript'));
-- cursos_competencias.csv:209
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'Udemy' AND access_url = 'https://www.udemy.com/course/playwright-axe-core-testes-de-acessibilidade/'), (SELECT id FROM skills WHERE name = 'Automação de Testes'));
-- cursos_competencias.csv:210
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'Udemy' AND access_url = 'https://www.udemy.com/course/playwright-axe-core-testes-de-acessibilidade/'), (SELECT id FROM skills WHERE name = 'Testes de Software'));
-- cursos_competencias.csv:211
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'Udemy' AND access_url = 'https://www.udemy.com/course/playwright-axe-core-testes-de-acessibilidade/'), (SELECT id FROM skills WHERE name = 'Acessibilidade Digital'));
-- cursos_competencias.csv:212
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'Udemy' AND access_url = 'https://www.udemy.com/course/playwright-axe-core-testes-de-acessibilidade/'), (SELECT id FROM skills WHERE name = 'Playwright'));
-- cursos_competencias.csv:213
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'Udemy' AND access_url = 'https://www.udemy.com/course/playwright-axe-core-testes-de-acessibilidade/'), (SELECT id FROM skills WHERE name = 'CI/CD'));
-- cursos_competencias.csv:214
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'Udemy' AND access_url = 'https://www.udemy.com/course/pandas-para-iniciantes-aprenda-a-manipular-dados-python/'), (SELECT id FROM skills WHERE name = 'Python'));
-- cursos_competencias.csv:215
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'Udemy' AND access_url = 'https://www.udemy.com/course/pandas-para-iniciantes-aprenda-a-manipular-dados-python/'), (SELECT id FROM skills WHERE name = 'Análise de Dados'));
-- cursos_competencias.csv:216
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'Udemy' AND access_url = 'https://www.udemy.com/course/pandas-para-iniciantes-aprenda-a-manipular-dados-python/'), (SELECT id FROM skills WHERE name = 'Processamento de Dados'));
-- cursos_competencias.csv:217
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'Udemy' AND access_url = 'https://www.udemy.com/course/pandas-para-iniciantes-aprenda-a-manipular-dados-python/'), (SELECT id FROM skills WHERE name = 'ETL'));
-- cursos_competencias.csv:218
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'Udemy' AND access_url = 'https://www.udemy.com/course/pandas-para-iniciantes-aprenda-a-manipular-dados-python/'), (SELECT id FROM skills WHERE name = 'Pandas'));
-- cursos_competencias.csv:219
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'Udemy' AND access_url = 'https://www.udemy.com/course/pandas-para-iniciantes-aprenda-a-manipular-dados-python/'), (SELECT id FROM skills WHERE name = 'Ciência de Dados'));
-- cursos_competencias.csv:220
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'Udemy' AND access_url = 'https://www.udemy.com/course/guia-iniciantes-machine-learning-data-science/'), (SELECT id FROM skills WHERE name = 'Análise de Dados'));
-- cursos_competencias.csv:221
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'Udemy' AND access_url = 'https://www.udemy.com/course/guia-iniciantes-machine-learning-data-science/'), (SELECT id FROM skills WHERE name = 'Machine Learning'));
-- cursos_competencias.csv:222
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'Udemy' AND access_url = 'https://www.udemy.com/course/guia-iniciantes-machine-learning-data-science/'), (SELECT id FROM skills WHERE name = 'Ciência de Dados'));
-- cursos_competencias.csv:223
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'Udemy' AND access_url = 'https://www.udemy.com/course/introducao-a-seguranca-da-informacao/'), (SELECT id FROM skills WHERE name = 'Segurança da Informação'));
-- cursos_competencias.csv:224
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'Udemy' AND access_url = 'https://www.udemy.com/course/introducao-a-seguranca-da-informacao/'), (SELECT id FROM skills WHERE name = 'Segurança Cibernética'));
-- cursos_competencias.csv:225
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'Udemy' AND access_url = 'https://www.udemy.com/course/introducao-a-seguranca-da-informacao/'), (SELECT id FROM skills WHERE name = 'LGPD'));
-- cursos_competencias.csv:226
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'Udemy' AND access_url = 'https://www.udemy.com/course/receita-para-levantar-requisitos-de-software/'), (SELECT id FROM skills WHERE name = 'Levantamento de Requisitos'));
-- cursos_competencias.csv:227
INSERT INTO course_skills (course_id, skill_id) VALUES ((SELECT id FROM courses WHERE institution = 'Udemy' AND access_url = 'https://www.udemy.com/course/receita-para-levantar-requisitos-de-software/'), (SELECT id FROM skills WHERE name = 'Documentação Técnica'));
