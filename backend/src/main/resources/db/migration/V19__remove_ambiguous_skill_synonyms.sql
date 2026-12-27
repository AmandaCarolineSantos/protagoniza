-- Migration V19: Remove exclusivamente as 11 associacoes de sinonimos aprovadas para exclusao na auditoria final.
-- Preserva integralmente V1-V18, 165 competencias, 400 vinculos profissao-competencia, 80 profissoes, 8 areas e 150 cursos.
-- Resultado esperado apos V19: 574 associacoes de sinonimos (585 - 11).

DELETE FROM skill_synonyms ss
USING skills s,
(VALUES
    ('Gestão Administrativa', 'Apoio Administrativo'),
    ('Git', 'GitHub'),
    ('Redes Sociais', 'Instagram'),
    ('Redes Sociais', 'TikTok'),
    ('Técnicas de Vendas', 'Sales'),
    ('Informática Básica', 'Informática'),
    ('Gestão Logística', 'Logística'),
    ('Segurança da Informação', 'LGPD'),
    ('Análise de Dados', 'Analista de Dados'),
    ('Gestão de Agendas', 'Secretariado'),
    ('Rotinas Comerciais', 'Assistente Comercial')
) AS removidos(skill_name, synonym)
WHERE ss.skill_id = s.id
  AND s.name = removidos.skill_name
  AND ss.name = removidos.synonym;
