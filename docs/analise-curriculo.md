# Análise Inteligente de Currículos e Importação de Experiências

## 1. Visão geral

A análise de currículos do Protagoniza processa arquivos PDF localmente no backend (Java 21 + Apache PDFBox), sem envio a APIs externas e sem armazenamento permanente do arquivo original. O objetivo é reduzir o esforço de preenchimento manual, mantendo a usuária no controle total de revisão e confirmação.

## 2. Arquitetura separada por responsabilidade

No pacote `br.com.protagoniza.curriculo`:

1. `ExtratorTextoCurriculoPdf` — valida extensão `.pdf`, cabeçalho `%PDF-`, limite de 2 MiB, limite de 10 páginas, limite de 50.000 caracteres e rejeita PDFs protegidos/corrompidos ou sem texto extraível (digitalizados sem OCR), utilizando `ScratchFile` com memória limitada (4 MiB RAM / 32 MiB total).
2. `NormalizadorTextoCurriculo` — normaliza quebras de linha, remove caracteres de controle, reconecta palavras hifenizadas por quebra de linha (`desenvolvi-\nmento` → `desenvolvimento`) e normaliza termos para comparação sem acento/pontuação.
3. `IdentificadorSecoesCurriculo` — segmenta o texto em seções reconhecidas em português e inglês (`CABECALHO`, `RESUMO`, `OBJETIVO`, `EXPERIENCIAS`, `FORMACAO`, `CURSOS_CERTIFICACOES`, `COMPETENCIAS`, `IDIOMAS`, `PROJETOS`).
4. `ExtratorPeriodoCurriculo` — reconhece formatos como `03/2023 – 12/2025`, `Março de 2023 – dezembro de 2025`, `Mar/2023 – Atual`, `March 2023 – Present`, `Desde março de 2023` e `2023 – 2025`. Nunca inventa mês ou dia quando o documento traz apenas o ano.
5. `ExtratorDadosCurriculo` — extrai de forma determinística contato (nome, e-mail, telefone, cidade/UF, links profissionais), resumo, objetivo, experiências, formações, cursos/certificações e idiomas (nunca deduzindo proficiência a partir do idioma do documento).
6. `IdentificadorCompetenciasCurriculo` — compara o texto normalizado com as **200 competências** oficiais e os **630 sinônimos aprovados** (`V17` + `V19` + `V20` + `V21`), preservando fronteiras de termos (`Java`/`JavaScript`, `TypeScript`, `SQL`/`NoSQL`, `C`/`C++`/`C#`, `Node.js`, `Vue.js`, `.NET`, `RH`), evitando falsos positivos em URLs do GitHub e filtrando menções em contexto negativo, futuro ou de cursos não iniciados.
7. `ServicoAnaliseCurriculo` — orquestra a extração, cruza as experiências extraídas com o histórico existente da usuária autenticada para sinalizar possíveis duplicidades e devolve o DTO retrocompatível `ResultadoAnaliseCurriculo`.

## 3. Contrato HTTP e retrocompatibilidade

- **Endpoint:** `POST /api/v1/resumes/analyze` (`multipart/form-data`, campo `file`).
- **Decisão documentada:** o contrato foi estendido de forma **100% retrocompatível**, mantendo `skills` (`[{ id, name }]`) e adicionando `competenciasDetalhadas`, `contato`, `resumo`, `objetivo`, `experiencias`, `formacoes`, `certificacoes`, `idiomas` e `avisos`.
- **Importação em lote com proteção contra duplicidade:** `POST /api/v1/profile/me/experiences/import` (isolado por `user_id`, bloqueia duplicatas normalizadas e só atualiza registro existente quando a usuária opta explicitamente por `substituirId`).

## 4. Sinônimos aprovados (`V17`, `V19`, `V20` e `V21`)

- Propostos inicialmente: **589 sinônimos** cobrindo **165/165 competências** ([proposta-sinonimos-curriculo.md](catalogo/proposta-sinonimos-curriculo.md)).
- Removidos na `V17`: **4 termos genéricos ambíguos** (`CLT`, `LinkedIn`, `Compras` isolado e `Vendas` isolado) → 585 sinônimos.
- Removidos na `V19__remove_ambiguous_skill_synonyms.sql` após auditoria: **11 associações** (`Apoio Administrativo` em *Gestão Administrativa*, mantendo em *Rotinas Administrativas*; `GitHub`, `Instagram`, `TikTok`, `Sales`, `Informática`, `Logística`, `LGPD`, `Analista de Dados`, `Secretariado` e `Assistente Comercial`) → 574 sinônimos.
- Ampliados na `V20__expand_ti_catalog.sql`: **+35 competências independentes de TI** e **+57 sinônimos** → 200 competências e 631 sinônimos.
- Refinados na `V21__remove_typescript_synonym_from_javascript.sql`: remoção do sinônimo `TypeScript` associado a `JavaScript`, preservando ambas como competências independentes.
- **Consolidados e ativos no banco (`V1`–`V22`):** **630 sinônimos** para **200 competências**, sem alterar os 400 vínculos profissão–competência existentes.

## 5. Confiabilidade e limitações conhecidas

- Cada dado estruturado é classificado como `IDENTIFICADA`, `INCOMPLETA` ou `REVISAO` (sem percentuais artificiais).
- **Limitações do Apache PDFBox:** PDFs digitalizados como imagem (sem camada de texto), layouts muito fragmentados em múltiplas colunas/caixas gráficas ou fontes com codificação personalizada podem reduzir a fidelidade da extração. Por isso, a revisão manual permanece obrigatória antes de qualquer salvamento.

## 6. Segurança e privacidade

- O PDF enviado é descartado ao fim da requisição, sem persistência em disco ou banco.
- Nenhum texto do currículo, dado de contato ou conteúdo pessoal é registrado em logs.
- Mantidos todos os limites existentes (2 MiB, 10 páginas, 50.000 caracteres e rate limit HTTP 429).
