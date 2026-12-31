# Testes End-to-End com Playwright — Protagoniza

Este documento descreve a arquitetura, execução e convenções da suíte de testes End-to-End (E2E) com Playwright Test implementada para a auditoria funcional do Protagoniza antes da atualização da VPS.

## 1. Visão geral e objetivo

A suíte E2E valida a aplicação real em contêineres Docker isolados — Angular servido por Nginx, backend Java 21 + Spring Boot, PostgreSQL 17 com migrations Flyway `V1` a `V23` e Mailpit para captura de e-mails de recuperação de senha — simulando a utilização por diferentes perfis de usuárias sem tocar no ambiente local de desenvolvimento nem na VPS de produção (`https://protagoniza.duckdns.org`).

## 2. Estrutura de arquivos

```text
scripts/testes/
  ambiente_e2e.py              # Sobe e derruba o stack Docker isolado (protagoniza-e2e)

frontend/
  playwright.config.ts         # Configuração dos 5 projetos, timeouts, relatórios e artefatos
  e2e/
    fixtures/
      protagoniza.fixture.ts   # Monitoramento de pageerror, criação/login/logout e utilitários
    helpers/
      dados-teste.ts           # Credenciais fictícias únicas, PDFs sintéticos e cliente Mailpit
    pages/
      orientacao.page.ts       # Page Object da tela de orientação profissional (24 perguntas)
    tests/
      navegacao.spec.ts
      autenticacao.spec.ts
      recuperacao-senha.spec.ts
      sessao.spec.ts
      perfil.spec.ts
      experiencias.spec.ts
      curriculo.spec.ts
      meu-curriculo.spec.ts
      competencias.spec.ts
      orientacao.spec.ts
      plano.spec.ts
      cursos.spec.ts
      oportunidades.spec.ts
      metas.spec.ts
      privacidade.spec.ts
      seguranca.spec.ts
      jornadas.spec.ts
      responsividade.spec.ts
      resiliencia.spec.ts
      tutorial-e-temas.spec.ts
      acompanhamento-estudos.spec.ts
```

## 3. Ambiente isolado de testes (`ambiente_e2e.py`)

O script `scripts/testes/ambiente_e2e.py` instancia um projeto Docker Compose dedicado (`protagoniza-e2e`) com banco, volumes, redes, segredos efêmeros e portas exclusivos:

| Serviço | Porta no host | Finalidade |
| --- | --- | --- |
| Frontend (Nginx + Angular) | `http://127.0.0.1:18090` | Ponto de entrada único dos testes E2E |
| Mailpit (SMTP + API HTTP) | `http://127.0.0.1:18026` | Captura de e-mails de recuperação de senha (zero envio real) |
| Backend (Spring Boot) | Rede interna Docker | API real com Flyway `V1`–`V22` e Jooble desativada nos testes (`PROTAGONIZA_JOOBLE_ENABLED=false`) para preservar a cota de produção |
| PostgreSQL 17 | Rede interna Docker | Banco isolado destruído ao final (`down -v`) |

### Diferença controlada de rate limit no Nginx de E2E

Em produção (`frontend/nginx.conf`), as rotas de autenticação possuem limite de `10r/m` (`burst=5`) por IP. Como todos os testes E2E em paralelo saem do mesmo IP `127.0.0.1`, o ambiente E2E monta uma configuração Nginx de teste que eleva apenas os limites `auth`/`refresh` para `600r/m`, mantendo idênticos:

- Todos os cabeçalhos de segurança e proxy (`Host $http_host`, `X-Forwarded-Proto`, CSP, bloqueio `404` de `/actuator`).
- O limite real de upload de currículos no backend (`5` envios por usuária a cada `60s`, validado em `curriculo.spec.ts`).
- O limite real `10r/m` do `nginx.conf` de produção continua validado separadamente por `scripts/testes/validar_composicao.py`.

## 4. Navegadores, dispositivos e resoluções

Configurados em `frontend/playwright.config.ts`:

| Projeto Playwright | Motor / Emulação | Escopo |
| --- | --- | --- |
| `chromium-desktop` | Chromium (`1280×800`) | Suíte completa (todos os 21 arquivos, 66 casos únicos) |
| `firefox-desktop` | Firefox (`1280×800`) | Fluxos críticos (navegação, auth, sessão, orientação, metas, jornadas, responsividade, tutorial/temas e acompanhamento de estudos — 35 casos) |
| `webkit-desktop` | WebKit (`1280×800`) | Fluxos críticos (navegação, auth, sessão, orientação, metas, jornadas, responsividade, tutorial/temas e acompanhamento de estudos — 35 casos) |
| `android-emulado` | Chromium emulado `360×800`, `hasTouch: true` | Fluxos críticos mobile (navegação, orientação, metas, cursos, responsividade, tutorial/temas e acompanhamento de estudos — 25 casos) |
| `iphone-emulado` | WebKit emulado `390×844`, `hasTouch: true` | Fluxos críticos mobile (navegação, orientação, metas, cursos, responsividade, tutorial/temas e acompanhamento de estudos — 25 casos) |

> **Transparência metodológica:** `webkit-desktop` e `iphone-emulado` utilizam o motor WebKit do Playwright em Windows e emulação de viewport/toque — não substituem testes em Safari real no macOS/iOS nem em aparelhos físicos.

Resoluções verificadas sem rolagem horizontal em `responsividade.spec.ts`: `1920×1080`, `1280×800`, `768×1024`, `390×844` e `360×800`.

## 5. Como executar localmente

1. Subir o ambiente Docker isolado (a partir da raiz do repositório):

```powershell
py -3 -B scripts/testes/ambiente_e2e.py up
```

2. Executar a suíte Playwright (a partir de `frontend/`):

```powershell
# Todos os 5 projetos (176 execuções)
npm run e2e

# Apenas Chromium desktop (64 casos únicos)
npm run e2e:chromium

# Abrir relatório HTML local após execução
npm run e2e:report
```

3. Encerrar e limpar volumes/redes do ambiente isolado:

```powershell
py -3 -B scripts/testes/ambiente_e2e.py down
```

### Variáveis de ambiente suportadas

- `PROTAGONIZA_E2E_URL` (padrão: `http://127.0.0.1:18090`)
- `PROTAGONIZA_E2E_MAILPIT` (padrão: `http://127.0.0.1:18026`)
- `PROTAGONIZA_E2E_WORKERS` (padrão: `2`)
- `PROTAGONIZA_E2E_RETRIES` (padrão: `0` localmente)
- `PROTAGONIZA_E2E_TIMEOUT_MS` (padrão: `60000`)

## 6. Artefatos e higiene do repositório

Relatórios HTML (`frontend/playwright-report/`), resultados JUnit/JSON, screenshots, vídeos, traces (`frontend/test-results/`) e eventuais estados de autenticação (`frontend/e2e/.auth/`) estão listados no `.gitignore` e nunca são versionados no Git.
