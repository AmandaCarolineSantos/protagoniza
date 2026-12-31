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
| **Backend — Unitários** | JUnit 5 + AssertJ | 62 | `TesteTokensDeAcesso` (5), `TesteRegistroExclusoesConta` (3), `TesteProtecaoProxyELimite` (4: último IP confiável em `X-Forwarded-For`, prioridade `X-Real-IP`, isolamento por cliente e teto rígido de `2.048` chaves em `LimiteRenovacaoSessao`), `TesteExtratorTextoCurriculoPdf` (7), `TesteIdentificadorCompetenciasCurriculo` (9), `TesteExtratorDadosCurriculo` (6), `TesteAuditoriaPrecisaoCurriculo` (1: 10 currículos sintéticos), `TesteGeradorPdfCurriculo` (2), `TesteConfiguracaoJooble` (3: timeouts configuráveis e limites seguros), `TesteControladorOportunidades` (3: profissão do perfil, `keywords` opcional e bloqueio de busca simultânea `429`), `TesteFonteVagasJooble` (8: inclui `updated -> publishedAt`, higienização de HTML e resposta lenta dentro/fora do timeout sem retries automáticos), `TesteNormalizacaoAfinidade` (6), `TesteCalculoPlanoDesenvolvimento` (5) |
| **Backend — HTTP MockMvc (sem banco)** | `@WebMvcTest` | 5 | `TesteControladorStatus` (3) e `TesteHttpOportunidades` (2) |
| **Backend — Contexto, Esquema e Rollback PostgreSQL** | `@SpringBootTest` + Testcontainers + Flyway | 13 | `TesteContextoAplicacao` (1), `TesteEsquemaPostgres` (11) e `TesteRollbackMigracoesV15V16` (1: evolução `V14 -> V16` preservando contas e compatibilidade de rollback do JAR `V14` com Flyway 11) |
| **Backend — Integração HTTP ponta a ponta** | `@SpringBootTest` + MockMvc + Testcontainers | 48 | `TesteHttpContaEMetas` (28 — inclui limites de senha `11`, `12`, `128` e `129` caracteres no cadastro e na redefinição), `TesteHttpSessaoRefresh` (7), `TesteHttpPersistenciaOrientacao` (4), `TesteHttpCurriculoEFormacao` (3: `V17`+`V19`+`V20`+`V21` 630 sinônimos, reconhecimento independente de TI sem falsos positivos em URLs, análise/importação de PDF, CRUD de formação/certificações/idiomas, `Meu currículo` e exclusão da conta), `TesteServicoCotaJooble` (3: `V22` limite individual/global, concorrência 20 threads, renovação UTC com limpeza de registros individuais anteriores, reinicialização e contagem em timeout/503) e `TesteDisponibilidadeCursos` (3: virada da meia-noite em `America/Sao_Paulo`, último dia × vencido × sem prazo, contagem dinâmica, instituições abertas, preservação de metas e sinalização `skillsWithExpiredOffers` no plano) |
| **Frontend Angular** | Vitest + Angular TestBed + `HttpTestingController` | 61 | `app.spec.ts` (24 — inclui aviso definitivo, limites de senha `11`/`12`/`128`/`129`, rota `/como-usar`, orientação inicial opcional e contagem dinâmica em `/cursos`), `session.spec.ts` (14), `pagina-orientacao.spec.ts` (5), `goals-page.spec.ts` (4), `tema.spec.ts` (4 — `claro`/`escuro`/`auto`, `localStorage` e reação a `matchMedia`), `pagina-plano.spec.ts` (4 — inclui aviso de ofertas encerradas com e sem alternativa aberta preservando metas), `skills-page.spec.ts` (2), `pagina-meu-curriculo.spec.ts` (2), `busca-externa.spec.ts` (2) |
| **Frontend + Backend E2E (Playwright)** | Playwright Test + Docker Compose isolado + Mailpit | 64 únicos (176 execuções) | 20 arquivos `.spec.ts` nos 5 projetos (`chromium-desktop`: 64, `firefox-desktop`: 33, `webkit-desktop`: 33, `android-emulado`: 23, `iphone-emulado`: 23), incluindo `tutorial-e-temas.spec.ts` nos 5 projetos (alternância claro/escuro/auto, persistência após F5/logout/login, `/como-usar`, orientação inicial, teclado e responsividade em ambos os temas) e contagem dinâmica de ofertas em `cursos.spec.ts`. Ver [docs/testes-e2e-playwright.md](testes-e2e-playwright.md) e [docs/matriz-cobertura-e2e.md](matriz-cobertura-e2e.md). |
| **Scripts Python** | `unittest` (stdlib) | 18 | `test_importar_catalogo.py` (10) + `test_gerenciar_backups.py` (2) + `test_backup_externo_criptografado.py` (3: controles de segurança, ciclo OpenSSL AES-256-CBC/PBKDF2 + HMAC-SHA256 e rejeição de arquivo adulterado) + `test_auditar_catalogo_cursos.py` (3: fuso `America/Sao_Paulo`, classificação cautelosa de HTTP `403`/`429`/timeout vs. `404`/`410`, identificação de ofertas encerradas, próximas do vencimento e competências descobertas). |
| **Composição Docker e jornadas** | `validar_composicao.py` + `jornadas.mjs` | 1 fluxo completo | Build das imagens `backend` e `frontend`, `nginx -t`, `pg_dump -Fc` e `pg_restore` em banco descartável, 3 jornadas originais + jornada de recuperação de progresso e renovação de sessão, prévia das 80 profissões, recuperação via Mailpit, limite `429` no Nginx, persistência após reinício do PostgreSQL e exclusão de conta fictícia. |

## Validação visual e responsividade

Validada em navegador real (`http://localhost:4200`) em desktop (`1280×800`) e celular (`390×844`):
- Identidade visual (`#6D28D9`, `#A78BFA`, `#F5F3FF`, `#1E293B`, `#16A34A`) aplicada de forma consistente.
- Zero rolagem horizontal (`scrollWidth <= innerWidth`) em todas as telas móveis testadas (`/visao-geral`, `/plano`, `/cursos`, `/privacidade`, `/perfil`, `/perfil/excluir-conta`).
- Todos os testes usam exclusivamente dados fictícios e ambientes/bancos isolados, nunca excluindo contas reais.
