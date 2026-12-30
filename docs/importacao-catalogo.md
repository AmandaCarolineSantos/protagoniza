# Importação do catálogo e do questionário

Use dados aprovados pela participante. Copie os [oito modelos CSV](catalogo/modelos/) para uma pasta de trabalho e consulte [as oito áreas e as 80 profissões já cadastradas](catalogo/profissoes_cadastradas.csv). Os modelos têm apenas cabeçalhos. O arquivo de referência de profissões fica fora da pasta do lote.

## Contrato dos oito arquivos CSV

| Arquivo | Cabeçalho | Campos obrigatórios, tipos e limites | Chave única e referências |
| --- | --- | --- | --- |
| `competencias.csv` | `competencia` | `competencia`: texto até 150 caracteres | `competencia`. Pode ser compartilhada entre várias profissões (técnicas e comportamentais, sem proporção fixa) |
| `sinonimos.csv` | `competencia,sinonimo` | `competencia` e `sinonimo`: texto até 150 caracteres cada | `competencia` + `sinonimo`. A competência precisa existir |
| `profissoes_competencias.csv` | `area,profissao,competencia` | `area`, `profissao` e `competencia`: texto até 150 caracteres cada | `area` + `profissao` + `competencia`. O par `area` + `profissao` precisa existir no catálogo e a competência precisa existir |
| `cursos.csv` | `instituicao,url,titulo,descricao,duracao_minutos,gratuito,certificado,data_limite_inscricao` | `instituicao` (até 200), `url` (HTTPS oficial sem credenciais), `titulo` (até 255), `descricao` (texto), `duracao_minutos` (inteiro positivo ≥ 1, obrigatório), `gratuito` (`true`), `certificado` (`GRATUITO`, `PAGO`, `NAO_OFERECE` ou `NAO_INFORMADO`), `data_limite_inscricao` (opcional, `AAAA-MM-DD`) | `instituicao` + `url`. Confirme a gratuidade do acesso, a carga horária e a situação do certificado antes de preencher |
| `cursos_competencias.csv` | `instituicao,url,competencia` | `instituicao` (até 200), `url` (HTTPS do curso), `competencia` (até 150) | `instituicao` + `url` + `competencia`. O curso e a competência precisam existir |
| `perguntas.csv` | `pergunta,texto,ordem,ativa` | `pergunta` (código até 80), `texto` (até 500), `ordem` (inteiro ≥ 0), `ativa` (`true` ou `false`) | `pergunta`. Cada pergunta ativa precisa ter exatamente 4 alternativas |
| `alternativas.csv` | `pergunta,alternativa,texto,ordem` | `pergunta` e `alternativa` (códigos até 80), `texto` (até 300), `ordem` (inteiro ≥ 0) | `pergunta` + `alternativa`. A pergunta precisa existir |
| `pontuacoes.csv` | `pergunta,alternativa,area,pontos` | `pergunta` e `alternativa` (códigos até 80), `area` (até 150), `pontos` (inteiro de `0` a `3`) | `pergunta` + `alternativa` + `area`. A alternativa precisa pertencer à pergunta e a área precisa existir |

Salve os CSVs em UTF-8, separados por vírgula, com os cabeçalhos originais. Use aspas duplas em campos com vírgulas ou quebras de linha e duplique aspas internas. Espaços no começo e no fim das células são removidos. Códigos têm até 80 caracteres e aceitam letras ASCII minúsculas, números, sublinhado e hífen, começando por letra ou número. Os inteiros respeitam os limites de 32 bits do PostgreSQL (`pontos` é restrito ao intervalo `0` a `3`).

As referências usam a grafia exata e podem apontar para registros já existentes no banco ou no mesmo lote. A detecção de duplicidades ignora diferenças entre maiúsculas e minúsculas nas chaves de texto, preservando a distinção nas URLs. Mantenha credenciais e dados pessoais fora do lote. Esse fluxo apenas adiciona registros; para corrigir um registro já importado, prepare uma migration separada.

## Quantidades exigidas na validação definitiva (`--definitivo`)

- **8 áreas profissionais** (já cadastradas na migration V4).
- **80 profissões** (já cadastradas na migration V4).
- **Exatamente 5 competências distintas por profissão**, totalizando **400 vínculos** em `profissoes_competencias.csv`.
- **Exatamente 24 perguntas ativas** em `perguntas.csv`.
- **Exatamente 4 alternativas por pergunta ativa**, totalizando **96 alternativas** no conjunto ativo.
- **Cursos:** não há quantidade mínima obrigatória de cursos por competência.

## Exemplos exclusivamente ilustrativos

Os exemplos abaixo servem apenas para demonstrar o formato esperado e **não são dados definitivos**:

- `cursos.csv`:
  ```csv
  instituicao,url,titulo,descricao,duracao_minutos,gratuito,certificado,data_limite_inscricao
  Instituição Exemplo,https://exemplo.org/curso-abc,Título ilustrativo,Descrição breve do curso.,120,true,PAGO
  ```
- `pontuacoes.csv` (uma alternativa pode pontuar em várias áreas; ausência de linha equivale a `0`):
  ```csv
  pergunta,alternativa,area,pontos
  p01,a,Educação,3
  p01,a,Recursos Humanos,1
  ```

## Validar, inspecionar distribuição e gerar migration

Use Python 3.10 ou posterior, Docker ativo e o banco de desenvolvimento atualizado com as migrations anteriores. Execute a partir da raiz do projeto:

```powershell
py -3 -B scripts/importar_catalogo.py .\meu-lote
py -3 -B scripts/importar_catalogo.py .\meu-lote --definitivo --relatorio
py -3 -B scripts/importar_catalogo.py .\meu-lote --definitivo --migration backend/src/main/resources/db/migration/V11__import_approved_catalog.sql
```

- O primeiro comando valida um lote incremental.
- O segundo confere a composição definitiva com os dados já existentes e exibe o relatório informativo de distribuição dos pesos por área (perguntas com pontuação positiva, alternativas positivas, mínimo e máximo alcançáveis, áreas sem pontuação e observações informativas, sem impor limite matemático obrigatório).
- O terceiro repete a checagem definitiva e gera uma nova migration Flyway. Use sempre a próxima versão livre. Migrations existentes nunca são sobrescritas.

Revise o SQL gerado, execute `.\mvnw.cmd clean verify` em `backend/` e aplique a migration com o Flyway. Como o SQL referencia áreas, profissões, competências, cursos e perguntas pelas chaves naturais do CSV, a mesma migration funciona em bases com IDs diferentes.

## Comportamento da aplicação

- **Cursos gratuitos e certificados:** o catálogo e a prévia do plano exibem cursos com `is_free = true`. A gratuidade do curso é independente da classificação do certificado (`GRATUITO`, `PAGO`, `NAO_OFERECE` ou `NAO_INFORMADO`). Um curso gratuito com certificado `PAGO` continua elegível para recomendação e exibe claramente essa informação nos cards. Quando o certificado é `NAO_INFORMADO`, a interface informa "Certificado não informado".
- **Registros anteriores sem carga horária:** novos cursos importados exigem `duracao_minutos` positivo. Caso existam cursos anteriores no banco com duração desconhecida (`NULL`), eles são preservados sem preenchimento artificial, identificados no aviso do validador e nunca contabilizados como zero na estimativa de estudo.
- **Competências sem cursos disponíveis:** competências faltantes sem cursos cadastrados permanecem no plano, geram normalmente suas metas de desenvolvimento em `POST /api/v1/plans`, exibem aviso informando que ainda não há cursos disponíveis e não bloqueiam o fluxo da usuária.
- **Questionário e normalização:** a orientação exige 24 perguntas ativas com 4 alternativas cada (96 alternativas no total) e uma resposta por pergunta. O servidor soma os pontos por área (`0` a `3` por alternativa/área, `0` quando omitido), calcula o índice normalizado de `0` a `100` (ver [normalizacao-afinidades.md](normalizacao-afinidades.md)) e devolve as 8 áreas ordenadas por índice decrescente, pontos decrescentes, nome e ID. A tela apresenta índice e pontuação bruta, destaca as áreas empatadas no maior índice e esclarece que o resultado não é diagnóstico psicológico nem probabilidade de sucesso.
- **Estimativa de tempo:** `POST /api/v1/plans/preview/estimate` recebe `{"courseIds":[...]}` e valida os IDs na prévia da própria usuária. IDs repetidos contam uma única vez. A estimativa considera apenas os cursos selecionados com carga horária conhecida; se algum curso selecionado não tiver carga horária, o total e as semanas retornam vazios (nunca zero). Com disponibilidade semanal zerada ou desconhecida, o total de minutos conhecido continua disponível e as semanas ficam vazias.
- **Ausência de dados definitivos:** enquanto a participante não fornecer os dados definitivos, o questionário exibe estado vazio acolhedor com atalho para o perfil, e o catálogo de cursos informa que ainda não há cursos cadastrados, sem exibir conteúdo fictício em produção.

## Metadados opcionais (`V13`) e manutenção periódica do catálogo

O arquivo `cursos.csv` suporta as colunas opcionais finais `data_limite_inscricao` (`YYYY-MM-DD`), `idioma` (até 20 caracteres, ex.: `pt-BR`) e `data_verificacao` (`YYYY-MM-DD`), mantendo compatibilidade retroativa com lotes legados de 7 ou 8 colunas.

Sem realizar scraping não autorizado nem integrar APIs inexistentes, a manutenção do catálogo segue este procedimento (detalhado em [disponibilidade-ofertas-cursos.md](disponibilidade-ofertas-cursos.md)):
1. **Auditoria periódica somente leitura:** executar `scripts/operacao/auditar_catalogo_cursos.py` (com suporte opcional a `--verificar-links`, tratando `403`/`429`/timeout sem falso positivo de indisponibilidade) para listar ofertas próximas do vencimento, encerradas, sem verificação recente e competências descobertas.
2. **Atualização via migration incremental:** após conferência manual das URLs oficiais, atualizar `last_verified_at` e `enrollment_deadline` por meio de migration Flyway (`UPDATE courses SET ... WHERE institution = ... AND access_url = ...`).
3. **Retirada de ofertas indisponíveis sem afetar o histórico:** nunca apagar cursos nem dados de usuárias; definir `enrollment_deadline` para uma data anterior (ou `is_free = false` caso deixe de ser gratuito) para retirar o curso de novas recomendações mantendo metas concluídas e histórico preservados.
## Disponibilidade das ofertas

A V10 registrou `2026-12-31` como último dia de inscrição das 28 ofertas do IFRS 2026B, identificadas pela instituição e URL do V9. O prazo de conclusão de cada oferta é uma informação distinta. Catálogo, recomendações e estimativas oferecem cursos gratuitos com prazo igual ou posterior à data atual no fuso `America/Sao_Paulo`, além de cursos cujo prazo é desconhecido. Um prazo vazio representa ausência de informação sobre o encerramento.

Para **novas ofertas**, preencha `data_limite_inscricao` com a data aprovada em `AAAA-MM-DD` ou deixe a célula vazia. Use a URL oficial da oferta e gere uma migration inédita. Os CSVs legados sem a coluna continuam aceitos.

Para **pesquisar, verificar e incluir novas turmas** (como IFRS 2027A ou novas ofertas gratuitas), siga o fluxo completo de 4 etapas (pesquisa exclusiva em fontes oficiais → conferência individual de gratuidade, carga horária em horas-relógio, certificado, idioma e prazo → geração de migration incremental `V23+` sem alterar `V1`–`V22` → validação automatizada) documentado em [disponibilidade-ofertas-cursos.md](disponibilidade-ofertas-cursos.md).

Para **atualizar uma oferta existente**, faça uma nova migration com `UPDATE courses SET enrollment_deadline = ... WHERE institution = ... AND access_url = ...`, usando o par exato da oferta e a data aprovada. Confira a quantidade de linhas antes de aplicar. Essa atualização mantém o ID do curso e seus vínculos. Use `NULL` se a data passar a ser desconhecida. Ofertas vencidas continuam no banco. A geração de metas usa as lacunas de competências e continua disponível quando uma competência fica sem curso.
