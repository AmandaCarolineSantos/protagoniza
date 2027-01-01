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
| **Backend — Unitários** | JUnit 5 + AssertJ | 65 | Inclui `TesteExtratorDadosCurriculo` (7 — regressão de inversão empresa/cargo em linha única e duas linhas), `TesteProtecaoProxyELimite` (4), `TesteAuditoriaPrecisaoCurriculo` (1), `TesteFonteVagasJooble` (9 — inclui deduplicação por `id`/URL/assinatura preservando `reportedTotal`), `TesteControladorOportunidades` (inclui `modality=REMOTO` sem localização), `TesteNormalizacaoAfinidade` (6), `TesteCalculoPlanoDesenvolvimento` (5) e demais unitários |
| **Backend — HTTP MockMvc (sem banco)** | `@WebMvcTest` | 5 | `TesteControladorStatus` (3) e `TesteHttpOportunidades` (2) |
| **Backend — Contexto, Esquema e Rollback PostgreSQL** | `@SpringBootTest` + Testcontainers + Flyway | 13 | `TesteContextoAplicacao` (1), `TesteEsquemaPostgres` (11) e `TesteRollbackMigracoesV15V16` (1) validando `V1`–`V23` |
| **Backend — Integração HTTP ponta a ponta** | `@SpringBootTest` + MockMvc + Testcontainers | 53 | `TesteHttpContaEMetas` (28), `TesteHttpSessaoRefresh` (7), `TesteHttpPersistenciaOrientacao` (4), `TesteHttpCurriculoEFormacao` (3), `TesteServicoCotaJooble` (3), `TesteDisponibilidadeCursos` (3) e **`TesteHttpAcompanhamentoEstudos` (5: persistência após logout/login, isolamento BOLA/IDOR, exclusão em cascata com a conta, ofertas encerradas preservadas/bloqueadas, busca case/accent-insensitive, integração com currículo sem inventar credencial, status/reabertura/exclusão de metas e exclusão de experiências)** |
| **Frontend Angular** | Vitest + Angular TestBed + `HttpTestingController` | 66 | `app.spec.ts` (25 — inclui busca remota sem cidade e ordenação local sem nova consulta), `session.spec.ts` (14), `pagina-plano.spec.ts` (7 — inclui agrupamento único de cursos recomendados, salvar plano, status e convite de currículo), `pagina-orientacao.spec.ts` (5 — inclui diálogo `Refazer questionário?` e `Índice de afinidade`), `goals-page.spec.ts` (5), `tema.spec.ts` (4), `skills-page.spec.ts` (2), `pagina-meu-curriculo.spec.ts` (2), `busca-externa.spec.ts` (2) |
| **Frontend + Backend E2E (Playwright)** | Playwright Test + Docker Compose isolado + Mailpit | 68 únicos (190 execuções) | 21 arquivos `.spec.ts` nos 5 projetos (`chromium-desktop`: 68, `firefox-desktop`: 35, `webkit-desktop`: 35, `android-emulado`: 26, `iphone-emulado`: 26). Na validação final da versão `439cf80`, a rodada completa obteve `187/190` aprovados na primeira passagem e os `3` casos de `cursos.spec.ts` (seletor `h2` no novo teste) foram corrigidos e revalidados (`12/12` em `cursos.spec.ts` nos projetos aplicáveis), consolidando `190/190` execuções aprovadas e `410` testes automatizados no total (`136` Maven + `66` Angular + `18` Python + `190` Playwright). Ver [docs/testes-e2e-playwright.md](testes-e2e-playwright.md) e [docs/matriz-cobertura-e2e.md](matriz-cobertura-e2e.md). |
| **Scripts Python** | `unittest` (stdlib) | 18 | `test_importar_catalogo.py` (10) + `test_gerenciar_backups.py` (2) + `test_backup_externo_criptografado.py` (3: controles de segurança, ciclo OpenSSL AES-256-CBC/PBKDF2 + HMAC-SHA256 e rejeição de arquivo adulterado) + `test_auditar_catalogo_cursos.py` (3: fuso `America/Sao_Paulo`, classificação cautelosa de HTTP `403`/`429`/timeout vs. `404`/`410`, identificação de ofertas encerradas, próximas do vencimento e competências descobertas). |
| **Composição Docker e jornadas** | `validar_composicao.py` + `jornadas.mjs` | 1 fluxo completo | Build das imagens `backend` e `frontend`, `nginx -t`, `pg_dump -Fc` e `pg_restore` em banco descartável, 3 jornadas originais + jornada de recuperação de progresso e renovação de sessão, prévia das 80 profissões, recuperação via Mailpit, limite `429` no Nginx, persistência após reinício do PostgreSQL e exclusão de conta fictícia. |

## Validação visual e responsividade

Validada em navegador real (`http://localhost:4200`) em desktop (`1280×800`) e celular (`390×844`):
- Identidade visual (`#6D28D9`, `#A78BFA`, `#F5F3FF`, `#1E293B`, `#16A34A`) aplicada de forma consistente.
- Zero rolagem horizontal (`scrollWidth <= innerWidth`) em todas as telas móveis testadas (`/visao-geral`, `/plano`, `/cursos`, `/privacidade`, `/perfil`, `/perfil/excluir-conta`).
- Todos os testes usam exclusivamente dados fictícios e ambientes/bancos isolados, nunca excluindo contas reais.
