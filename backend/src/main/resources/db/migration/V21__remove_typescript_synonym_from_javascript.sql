-- Migration V21: Remove exclusivamente a associacao legada de TypeScript como sinonimo de JavaScript.
-- Preserva integralmente V1-V20, 200 competencias (incluindo TypeScript e JavaScript independentes),
-- 400 vinculos profissao-competencia, 80 profissoes, 8 areas, 220 cursos e 7 instituicoes.
-- Resultado esperado apos V21: 630 associacoes de sinonimos (631 - 1).

DELETE FROM skill_synonyms ss
USING skills s
WHERE ss.skill_id = s.id
  AND s.name = 'JavaScript'
  AND ss.name = 'TypeScript';
