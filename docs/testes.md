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

# Suíte End-to-End Playwright (a partir da raiz + frontend/, em ambiente Docker isolado)
py -3 -B scripts/testes/ambiente_e2e.py up
Set-Location frontend; npm.cmd run e2e
Set-Location ..; py -3 -B scripts/testes/ambiente_e2e.py down
```

## Cobertura por camada

| Camada / Suíte | Ferramentas | Quantidade | Principais cenários cobertos |
| --- | --- | ---: | --- |
| **Backend — Unitários** | JUnit 5 + AssertJ | 55 | `TesteTokensDeAcesso` (5), `TesteRegistroExclusoesConta` (3), `TesteExtratorTextoCurriculoPdf` (7), `TesteIdentificadorCompetenciasCurriculo` (9: acentos, fronteiras `Java`/`JavaScript`/`SQL`/`NoSQL`/`C`/`C++`/`C#`/`RH`, siglas curtas dentro de palavras maiores, contexto negativo/futuro e hifenização), `TesteExtratorDadosCurriculo` (6: seções PT/EN, layout em duas colunas, datas parciais sem inventar mês/dia, `Desde`, documento sem seções), `TesteAuditoriaPrecisaoCurriculo` (1: auditoria em 10 currículos sintéticos variados com métricas de precisão/cobertura e zero invenção), `TesteGeradorPdfCurriculo` (2: 3 modelos A4 com texto selecionável, acentos, omissão de seções vazias e paginação longa), `TesteConfiguracaoJooble` (2), `TesteControladorOportunidades` (2: profissão do perfil e `keywords` opcional), `TesteFonteVagasJooble` (7: inclui `updated -> publishedAt` e higienização de HTML), `TesteNormalizacaoAfinidade` (6), `TesteCalculoPlanoDesenvolvimento` (5) |
| **Backend — HTTP MockMvc (sem banco)** | `@WebMvcTest` | 5 | `TesteControladorStatus` (3) e `TesteHttpOportunidades` (2) |
| **Backend — Contexto, Esquema e Rollback PostgreSQL** | `@SpringBootTest` + Testcontainers + Flyway | 13 | `TesteContextoAplicacao` (1), `TesteEsquemaPostgres` (11) e `TesteRollbackMigracoesV15V16` (1: evolução `V14 -> V16` preservando contas e compatibilidade de rollback do JAR `V14` com Flyway 11) |
| **Backend — Integração HTTP ponta a ponta** | `@SpringBootTest` + MockMvc + Testcontainers | 40 | `TesteHttpContaEMetas` (27), `TesteHttpSessaoRefresh` (7), `TesteHttpPersistenciaOrientacao` (4) e `TesteHttpCurriculoEFormacao` (2: `V17`+`V19` 574 sinônimos e regressão dos 11 termos removidos, análise estruturada de PDF, importação de experiências sem duplicação, CRUD de formação/certificações/idiomas com isolamento, `Meu currículo`, exportação PDFBox A4 e exclusão transacional da conta) |
| **Frontend Angular** | Vitest + Angular TestBed + `HttpTestingController` | 52 | `app.spec.ts` (20), `session.spec.ts` (14), `pagina-orientacao.spec.ts` (5), `goals-page.spec.ts` (4), `pagina-plano.spec.ts` (3), `skills-page.spec.ts` (2), `pagina-meu-curriculo.spec.ts` (2), `busca-externa.spec.ts` (2) |
| **Frontend + Backend E2E (Playwright)** | Playwright Test + Docker Compose isolado + Mailpit | 61 únicos (163 execuções) | 19 arquivos `.spec.ts` nos 5 projetos (`chromium-desktop`: 61, `firefox-desktop`: 30, `webkit-desktop`: 30, `android-emulado`: 21, `iphone-emulado`: 21), incluindo `meu-curriculo.spec.ts` (análise estruturada, importação de experiências sem duplicação, formação/idiomas, pré-visualização e download de PDF A4 nos modelos). Ver [docs/testes-e2e-playwright.md](testes-e2e-playwright.md) e [docs/matriz-cobertura-e2e.md](matriz-cobertura-e2e.md). |
| **Scripts Python** | `unittest` (stdlib) | 12 | `test_importar_catalogo.py` (10) + `test_gerenciar_backups.py` (2) |
| **Composição Docker e jornadas** | `validar_composicao.py` + `jornadas.mjs` | 1 fluxo completo | Build das imagens `backend` e `frontend`, `nginx -t`, `pg_dump -Fc` e `pg_restore` em banco descartável, 3 jornadas originais + jornada de recuperação de progresso e renovação de sessão (cookie `HttpOnly` rotativo, 12+12 respostas, revisão, logout, refresh inválido, novo login, retomada e recálculo), prévia das 80 profissões, recuperação via Mailpit, limite `429` no Nginx, persistência após reinício do PostgreSQL e exclusão de conta fictícia |

## Validação visual e responsividade

Validada em navegador real (`http://localhost:4200`) em desktop (`1280×800`) e celular (`390×844`):
- Identidade visual (`#6D28D9`, `#A78BFA`, `#F5F3FF`, `#1E293B`, `#16A34A`) aplicada de forma consistente.
- Zero rolagem horizontal (`scrollWidth <= innerWidth`) em todas as telas móveis testadas (`/visao-geral`, `/plano`, `/cursos`, `/privacidade`, `/perfil`, `/perfil/excluir-conta`).
- Todos os testes usam exclusivamente dados fictícios e ambientes/bancos isolados, nunca excluindo contas reais.
