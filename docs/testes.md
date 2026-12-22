# Estratégia de testes do Protagoniza

A verificação do projeto combina testes unitários, testes de integração com PostgreSQL real via Testcontainers, testes HTTP com MockMvc, testes unitários/de componente no Angular, testes Python do importador e de backups, validação ponta a ponta em Docker Compose e auditoria visual em desktop e celular.

## Comandos de execução

```powershell
# Backend (a partir de backend/, com Java 21 e Docker ativo)
.\mvnw.cmd '-Dmaven.repo.local=C:\sisterBuild\.m2\repository' clean verify

# Frontend (a partir de frontend/)
npm.cmd test -- --watch=false
npm.cmd run build

# Python (a partir da raiz)
py -3 -B -m unittest discover -s scripts/testes -v

# Composição Docker isolada + 3 jornadas + backup/restore + reinício
py -3 -B -m scripts.testes.validar_composicao
```

## Cobertura por camada

| Camada / Suíte | Ferramentas | Quantidade | Principais cenários cobertos |
| --- | --- | ---: | --- |
| **Backend — Unitários** | JUnit 5 + AssertJ | 37 | `TesteTokensDeAcesso` (4), `TesteRegistroExclusoesConta` (3: gravação mínima sem PII, modo desativado e falha explícita em erro de E/S), `TesteExtratorTextoCurriculoPdf` (7, incluindo limpeza de temporários e PDF inválido/cifrado), `TesteIdentificadorCompetenciasCurriculo` (2), `TesteConfiguracaoJooble` (2), `TesteControladorOportunidades` (1), `TesteFonteVagasJooble` (7), `TesteNormalizacaoAfinidade` (6), `TesteCalculoPlanoDesenvolvimento` (5) |
| **Backend — HTTP MockMvc (sem banco)** | `@WebMvcTest` | 5 | `TesteControladorStatus` (3) e `TesteHttpOportunidades` (2) |
| **Backend — Contexto e Esquema PostgreSQL** | `@SpringBootTest` + Testcontainers | 12 | `TesteContextoAplicacao` (1) e `TesteEsquemaPostgres` (11): migrations `V1`–`V12`, migração `V10 → V12` com remoção de `age` preservando demais dados, quantitativos `V9` (8/80/165/400/24/96/192/71/177), pesos `0..3`, classificações de certificado, integridade de metas/planos |
| **Backend — Integração HTTP ponta a ponta** | `@SpringBootTest` + MockMvc + Testcontainers | 27 | `TesteHttpContaEMetas` (27): cadastro com e-mail existente (`202`), login, logout e rejeição de JWT revogado, redefinição de senha, exclusão da própria conta (preservando o catálogo), isolamento entre contas, limite de upload de currículos (`429`), questionário de 24 perguntas × 4 alternativas, normalização `0..100`, filtros combinados de cursos, ordenação de recomendações por certificado/diversidade (sem excluir Udemy e sem recomendar encerradas), prévia/geração idempotente de plano e metas |
| **Frontend Angular** | Vitest + Angular TestBed + `HttpTestingController` | 27 | `app.spec.ts` (20), `pagina-plano.spec.ts` (3), `skills-page.spec.ts` (2), `busca-externa.spec.ts` (2) |
| **Scripts Python** | `unittest` (stdlib) | 12 | `test_importar_catalogo.py` (10: validação definitiva, 5 competências/profissão, 4 alternativas/pergunta, pesos `0..3`, duração obrigatória, certificados, prazo opcional, novos metadados `idioma`/`data_verificacao` com compatibilidade legada de 7/8 colunas, relatório de distribuição) + `test_gerenciar_backups.py` (2: expiração > 30 dias e registro mínimo + SQL de reaplicação de exclusões) |
| **Composição Docker e 3 jornadas** | `validar_composicao.py` + `jornadas.mjs` | 1 fluxo completo | Build das imagens `backend` e `frontend`, `nginx -t`, `pg_dump -Fc` e `pg_restore` em banco descartável, 3 jornadas reais sobre `V9`–`V12`, prévia das 80 profissões, recuperação via Mailpit, limite `429` no Nginx, persistência após reinício do PostgreSQL, revogação de JWT após reinício e exclusão de conta fictícia |

## Validação visual e responsividade

Validada em navegador real (`http://localhost:4200`) em desktop (`1280×800`) e celular (`390×844`):
- Identidade visual (`#6D28D9`, `#A78BFA`, `#F5F3FF`, `#1E293B`, `#16A34A`) aplicada de forma consistente.
- Zero rolagem horizontal (`scrollWidth <= innerWidth`) em todas as telas móveis testadas (`/visao-geral`, `/plano`, `/cursos`, `/privacidade`, `/perfil`, `/perfil/excluir-conta`).
- Todos os testes usam exclusivamente dados fictícios e ambientes/bancos isolados, nunca excluindo contas reais.
