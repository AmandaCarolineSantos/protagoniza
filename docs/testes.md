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
| **Backend — Unitários** | JUnit 5 + AssertJ | 38 | `TesteTokensDeAcesso` (5, incluindo teto de expiração absoluta da sessão), `TesteRegistroExclusoesConta` (3), `TesteExtratorTextoCurriculoPdf` (7), `TesteIdentificadorCompetenciasCurriculo` (2), `TesteConfiguracaoJooble` (2), `TesteControladorOportunidades` (1), `TesteFonteVagasJooble` (7), `TesteNormalizacaoAfinidade` (6), `TesteCalculoPlanoDesenvolvimento` (5) |
| **Backend — HTTP MockMvc (sem banco)** | `@WebMvcTest` | 5 | `TesteControladorStatus` (3) e `TesteHttpOportunidades` (2) |
| **Backend — Contexto, Esquema e Rollback PostgreSQL** | `@SpringBootTest` + Testcontainers + Flyway | 13 | `TesteContextoAplicacao` (1), `TesteEsquemaPostgres` (11) e `TesteRollbackMigracoesV15V16` (1: evolução `V14 -> V16` preservando contas e compatibilidade de rollback do JAR `V14` com Flyway 11) |
| **Backend — Integração HTTP ponta a ponta** | `@SpringBootTest` + MockMvc + Testcontainers | 38 | `TesteHttpContaEMetas` (27), `TesteHttpSessaoRefresh` (7: expiração de 15 min, rotação, detecção de reuso invalidando família + JWT `sid`, teto absoluto 24 h, logout simultâneo à renovação, proteção CSRF/Origin e rate limit `429`) e `TesteHttpPersistenciaOrientacao` (4: salvamento parcial/idempotente, versionamento otimista no servidor `versaoBase`/`409`, gravações concorrentes multi-thread sem conflito `40001`, regressão completa pós-logout/novo login com `answer_seq` elevada verificada direto no PostgreSQL, isolamento, cálculo, revisão, reinício e exclusão em cascata) |
| **Frontend Angular** | Vitest + Angular TestBed + `HttpTestingController` | 50 | `app.spec.ts` (20), `session.spec.ts` (14: renovação em `401`, coordenação simultânea, Web Locks ativo, reutilização segura entre abas, segundo `401` sem loop, navegação pós-vencimento, falhas temporárias `503`/`429`, proteção contra repetição de `POST` não idempotente, troca de conta entre abas), `pagina-orientacao.spec.ts` (5), `goals-page.spec.ts` (4: resumo de progresso 0%/parcial/100%, múltiplas páginas via `listarTodas()`, separação plano vs. pessoais, filtros globais, ordenação pendentes antes de concluídas, `+ Nova meta`, preservação de texto em `503` e confirmação de conclusão), `pagina-plano.spec.ts` (3), `skills-page.spec.ts` (2), `busca-externa.spec.ts` (2) |
| **Frontend + Backend E2E (Playwright)** | Playwright Test + Docker Compose isolado + Mailpit | 59 únicos (161 execuções) | 18 arquivos `.spec.ts` nos 5 projetos (`chromium-desktop`: 59, `firefox-desktop`: 30, `webkit-desktop`: 30, `android-emulado`: 21, `iphone-emulado`: 21), validando navegação, autenticação, recuperação via Mailpit, sessão/revogação real (`BUG-E2E-001`), perfil, experiências, currículo PDF + rate limit `429`, competências, orientação (24×4), plano das 80 profissões, 6 instituições de cursos, oportunidades, metas refinadas (seções separadas, filtros globais com `>20` metas, confirmação de conclusão e consistência com visão geral/plano), privacidade/exclusão, IDOR, 5 jornadas completas, responsividade em 5 viewports e resiliência. Ver [docs/testes-e2e-playwright.md](testes-e2e-playwright.md) e [docs/matriz-cobertura-e2e.md](matriz-cobertura-e2e.md). |
| **Scripts Python** | `unittest` (stdlib) | 12 | `test_importar_catalogo.py` (10) + `test_gerenciar_backups.py` (2) |
| **Composição Docker e jornadas** | `validar_composicao.py` + `jornadas.mjs` | 1 fluxo completo | Build das imagens `backend` e `frontend`, `nginx -t`, `pg_dump -Fc` e `pg_restore` em banco descartável, 3 jornadas originais + jornada de recuperação de progresso e renovação de sessão (cookie `HttpOnly` rotativo, 12+12 respostas, revisão, logout, refresh inválido, novo login, retomada e recálculo), prévia das 80 profissões, recuperação via Mailpit, limite `429` no Nginx, persistência após reinício do PostgreSQL e exclusão de conta fictícia |

## Validação visual e responsividade

Validada em navegador real (`http://localhost:4200`) em desktop (`1280×800`) e celular (`390×844`):
- Identidade visual (`#6D28D9`, `#A78BFA`, `#F5F3FF`, `#1E293B`, `#16A34A`) aplicada de forma consistente.
- Zero rolagem horizontal (`scrollWidth <= innerWidth`) em todas as telas móveis testadas (`/visao-geral`, `/plano`, `/cursos`, `/privacidade`, `/perfil`, `/perfil/excluir-conta`).
- Todos os testes usam exclusivamente dados fictícios e ambientes/bancos isolados, nunca excluindo contas reais.
