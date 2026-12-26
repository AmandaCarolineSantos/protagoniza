# Relatório de Auditoria Funcional E2E — Protagoniza

- **Data da auditoria e revalidação:** 26/12/2026
- **Base auditada:** `main` (`fbc8b00`, migrations Flyway `V1` a `V16`) + correção autorizada exclusivamente para o **`BUG-E2E-001`** em `frontend/src/app/autenticacao/session.ts`
- **Ambiente de execução:** Stack Docker Compose isolado (`protagoniza-e2e`: Angular + Nginx + Java 21/Spring Boot + PostgreSQL 17 + Mailpit), sem alterar o banco local nem a VPS de produção (`https://protagoniza.duckdns.org`).

---

## 1. Resumo Executivo e Parecer para Atualização da VPS

A auditoria End-to-End com Playwright identificou **1 bug real (`BUG-E2E-001`, severidade P1)** no gerenciamento de sessões do frontend (`Sessao.renovarDetalhado()` com Web Locks ativo). Após autorização expressa da participante:

1. A causa raiz foi corrigida exclusivamente em `frontend/src/app/autenticacao/session.ts`.
2. Foram adicionados **4 testes unitários de regressão** em `frontend/src/app/autenticacao/session.spec.ts` (simulando `navigator.locks` ativo, reutilização segura entre abas da mesma conta e segundo HTTP 401 sem loop) e **2 novos testes E2E de regressão** em `frontend/e2e/tests/sessao.spec.ts` (incluindo revogação real por redefinição de senha via Mailpit + backend + PostgreSQL e recuperação do questionário após novo login).
3. Todas as suítes foram reexecutadas com **0 falhas funcionais** e **0 regressões**.

### Parecer final

**Apto para publicação no GitHub e posterior atualização da VPS** (mediante autorização da participante), com **56 casos E2E únicos (138 execuções nos 5 projetos)**, **94 testes backend**, **46 testes unitários Angular**, **12 testes Python** e **validação completa da composição Docker** aprovados.

---

## 2. Quantitativos Consolidados Pós-Correção

### 2.1. Suíte Playwright E2E (56 casos únicos / 138 execuções em 5 projetos)

| Projeto Playwright | Motor / Viewport | Rodada Oficial 1 | Rodada Oficial 2 | Soma de durações (R1) |
| --- | --- | --- | --- | ---: |
| `chromium-desktop` | Chromium (`1280×800`) | **56 / 56** (0 falhas, 0 flaky) | **56 / 56** (0 falhas, 0 flaky) | 723,6 s |
| `firefox-desktop` | Firefox (`1280×800`) | **25 / 25** (0 falhas, 0 flaky) | **25 / 25** (0 falhas, 0 flaky) | 408,6 s |
| `webkit-desktop` | WebKit (`1280×800`) | **25 / 25** (0 falhas, 0 flaky) | **25 / 25** (0 falhas, 0 flaky) | 365,1 s |
| `android-emulado` | Chromium (`360×800`, touch) | **16 / 16** (0 falhas, 0 flaky) | **16 / 16** (0 falhas, 0 flaky) | 198,2 s |
| `iphone-emulado` | WebKit (`390×844`, touch) | **16 / 16** (0 falhas, 0 flaky) | **15 / 16*** (1 timeout de 45s -> `34,0s` após `test.slow()`) | 237,3 s |
| **Total** | **5 projetos** | **138 / 138 passaram (16m25s)** | **137 / 138 + 1/1 revalidado (15m26s)** | **1932,8 s** |

> \* **Nota de transparência sobre estabilidade:** Na Rodada 2, o teste longo `orientacao.spec.ts:86` (que responde 24 perguntas, executa logout/login/F5, revisa e avança mais 24 perguntas = ~55 interações em WebKit emulado) levou `46,7s` contra o limite padrão de `45s` (na Rodada 1 havia levado `42,1s`). Adicionou-se `test.slow()` exclusivamente nesse caso específico em `frontend/e2e/tests/orientacao.spec.ts`, e sua reexecução em `iphone-emulado` passou com folga em `34,0s`. Todos os demais **137/138** (incluindo 100% dos cenários de sessão e `BUG-E2E-001` nos 3 navegadores desktop) passaram em ambas as rodadas sem falhas nem flakiness.

### 2.2. Suítes Existentes Reexecutadas Pós-Correção (Zero Regressões)

| Suíte | Comando executado | Resultado | Duração |
| --- | --- | --- | ---: |
| Backend (Java 21 + Testcontainers PostgreSQL 17 + Flyway V1–V16 + Rollback V15/V16) | `mvnw clean verify` | **94 / 94 passaram** | 2m59s |
| Frontend unitário (Vitest / Angular 21) | `npm test -- --watch=false` | **46 / 46 passaram** (+4 regressão `BUG-E2E-001`) | 6,9 s |
| Build de produção Angular | `npm run build` | **Sucesso** (288,13 kB inicial) | 4,9 s |
| Scripts Python (importador + backups/exclusões) | `py -3 -B -m unittest discover -s scripts/testes -v` | **12 / 12 passaram** | 1,0 s |
| Composição Docker de produção (`nginx.conf` real `10r/m` + backup/restore + reinício) | `py -3 -B -m scripts.testes.validar_composicao` | **Aprovado** | 4m07s |

---

## 3. Registro Técnico do Bug Corrigido

### `BUG-E2E-001` — `P1 (Alta)` — **CORRIGIDO E REVALIDADO**

- **Arquivo corrigido:** `frontend/src/app/autenticacao/session.ts` (`Sessao.renovarDetalhado()` e `interceptarTokenDeAcesso`).
- **Causa raiz:** Com a Web Locks API ativa nos navegadores reais (Chromium, Firefox e WebKit), `Sessao.renovarDetalhado()` verificava `if (jaAtualizado && !this.precisaRenovarProativamente())` sem saber qual token havia sido rejeitado pelo servidor com `HTTP 401`. Quando um JWT era revogado no servidor antes de completar os 15 minutos de validade local, o Web Lock reutilizava o mesmo token rejeitado, jamais chamava `POST /api/v1/auth/refresh` e impedia tanto a renovação quanto o redirecionamento para `/entrar?motivo=expirada`.
- **Correção implementada:**
  1. `renovarDetalhado(opcoes?: { tokenRejeitado?: string | null; contaEsperada?: string | null })` passa a receber o token rejeitado e a conta esperada do interceptor.
  2. Dentro do Web Lock `protagoniza-sessao-refresh`, o token em memória só é reutilizado se `jaAtualizado !== tokenRejeitado`, pertencer à mesma conta (`mesmaConta`) e não estiver na margem proativa de 30s. Caso contrário, executa `POST /api/v1/auth/refresh`.
  3. Na repetição de requisições idempotentes após refresh bem-sucedido, um eventual segundo `HTTP 401` encerra a sessão local e redireciona uma única vez para `/entrar?motivo=expirada` sem disparar novo refresh (zero loop).
  4. Mantidas integralmente a validade de 15 minutos do JWT, a duração máxima de 24 horas da sessão, a não repetição de `POST` não idempotentes e a preservação de tela em falhas temporárias (`503`/`429`/rede).
- **Testes de regressão adicionados:**
  - Unitários (`frontend/src/app/autenticacao/session.spec.ts`): 4 novos testes cobrindo Web Locks ativo + token rejeitado com `expiresAt` futuro (renovação válida e refresh revogado), reutilização segura de token renovado por outra aba da mesma conta e segundo `HTTP 401` sem loop.
  - E2E (`frontend/e2e/tests/sessao.spec.ts`):
    - **Cenário real (sem mock):** usuária preenche parcialmente o questionário vocacional -> outro dispositivo executa redefinição de senha real via Mailpit + backend + PostgreSQL (revogando `password_version` e sessões ativas antes dos 15 min) -> navegador original tenta navegar, dispara `POST /api/v1/auth/refresh` (recebe `401` real), redireciona para `/entrar?motivo=expirada` -> novo login com a nova senha recupera integralmente as respostas salvas do questionário.
    - **Cenário de borda (`[MOCK]`):** segundo `HTTP 401` após refresh real encerra a sessão e redireciona com exatamente 1 chamada a `/api/v1/auth/refresh` (sem loop).

---

## 4. Transparência sobre Cenários Simulados e Limitações

1. **Cenários com interceptação `page.route` (8 de 56 casos únicos):** Restritos a simulações de `401`/`503`/`429`/queda de rede e respostas simuladas da Jooble (`oportunidades.spec.ts`), já que `PROTAGONIZA_JOOBLE_ENABLED=false`. Os outros **48 casos únicos** rodaram 100% contra a aplicação real, API real e PostgreSQL 17 real (incluindo o novo cenário real de revogação por redefinição de senha via Mailpit).
2. **Rate limit de autenticação no Nginx de E2E:** O ambiente `protagoniza-e2e` eleva `auth`/`refresh` de `10r/m` para `600r/m` apenas para permitir paralelismo a partir de `127.0.0.1`; o limite real `10r/m` de produção foi validado por `scripts/testes/validar_composicao.py`.
3. **Emulação:** `webkit-desktop` e `iphone-emulado` utilizam WebKit do Playwright no Windows e emulação de viewport/toque (não equivalem a Safari real em macOS/iOS ou aparelhos físicos).
4. **Acessibilidade e LGPD:** As validações automatizadas cobrem foco por teclado (`Tab`), labels, zero rolagem horizontal nas 5 resoluções e aviso de privacidade, não substituindo auditoria manual integral WCAG nem parecer jurídico completo de LGPD.
