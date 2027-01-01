# Protagoniza

[![Status em Produção](https://img.shields.io/badge/produ%C3%A7%C3%A3o-online%20(HTTPS)-16A34A)](https://protagoniza.duckdns.org)
[![Java 21](https://img.shields.io/badge/Java-21-6D28D9)](https://openjdk.org/projects/jdk/21/)
[![Spring Boot](https://img.shields.io/badge/Spring%20Boot-4.2-6D28D9)](https://spring.io/projects/spring-boot)
[![Angular 21](https://img.shields.io/badge/Angular-21-6D28D9)](https://angular.dev/)
[![PostgreSQL 17](https://img.shields.io/badge/PostgreSQL-17-1E293B)](https://www.postgresql.org/)
[![Flyway V1–V23](https://img.shields.io/badge/Flyway-V1%E2%80%93V23-1E293B)](https://documentation.red-gate.com/fd)
[![Playwright E2E](https://img.shields.io/badge/Playwright%20E2E-190%2F190-16A34A)](docs/testes-e2e-playwright.md)

Plataforma web gratuita de **orientação profissional**, **desenvolvimento de competências**, **construção de currículo** e **acompanhamento de metas** voltada para mulheres — desenvolvida no contexto do desafio **Sisters Build — Tech for Women**.

> **Plataforma em produção:** [https://protagoniza.duckdns.org](https://protagoniza.duckdns.org)
>
> **Pitch oficial (YouTube — 4 min 55 s):** [Assistir ao pitch no YouTube](https://youtu.be/Pr_uZ8Y7l54) · [Página pública `/pitch`](https://protagoniza.duckdns.org/pitch)
>
> **Autoria:** Amanda Sá · **Tema:** Plataforma de oportunidades profissionais para mulheres · **Migrations:** Flyway `V1`–`V23`
>
> **Identidade visual:** Primária `#6D28D9` · Secundária `#A78BFA` · Fundo `#F5F3FF` · Texto `#1E293B` · Progresso `#16A34A`

---

## Problema social, propósito e público-alvo

Muitas mulheres enfrentam barreiras de informação, tempo e planejamento ao iniciar a vida profissional, retornar ao mercado após um período de afastamento (como maternidade ou cuidados familiares) ou migrar para uma nova área. O **Protagoniza** reúne, em uma jornada clara, acessível e sem custo, o mapeamento de afinidades profissionais, o diagnóstico de lacunas de competências, a curadoria de cursos gratuitos verificados, a elaboração de currículo em PDF e a busca de oportunidades reais de emprego.

### Três jornadas profissionais atendidas

| Jornada | Perfil típico | Como o Protagoniza apoia |
| --- | --- | --- |
| **1. Primeiro emprego** (`FIRST_JOB`) | Mulher sem experiência prévia e sem profissão definida | Questionário vocacional de 24 perguntas → afinidades nas 8 áreas (`0`–`100`) → escolha entre 80 profissões → plano de desenvolvimento, cursos gratuitos e currículo *Primeiro emprego* |
| **2. Recolocação profissional** (`RETURNING_TO_WORK`) | Mulher retornando à área anterior após afastamento | Cadastro opcional de meses de afastamento (sem jamais filtrar ou excluir vagas), registro de experiências, identificação de lacunas de atualização, cursos gratuitos e metas |
| **3. Transição de carreira** (`CAREER_TRANSITION`) | Mulher migrando para uma nova área ou profissão | Análise local de currículo PDF (descartado após o envio) para aproveitar competências transferíveis, plano sob medida para a nova profissão e busca de vagas |

Detalhes das regras de cálculo e fluxos estão em [docs/jornadas.md](docs/jornadas.md) e [docs/normalizacao-afinidades.md](docs/normalizacao-afinidades.md).

---

## Principais funcionalidades

- **Orientação profissional (24 perguntas × 4 alternativas):** salva automaticamente cada resposta e a etapa atual no PostgreSQL (`V15`), retoma o preenchimento entre acessos, calcula o **Índice de afinidade** normalizado (`0` a `100`) nas 8 áreas com destaque para a(s) área(s) de maior afinidade, explicação clara (sem caráter de nota escolar, probabilidade de sucesso ou diagnóstico psicológico) e desempate determinístico, permite revisar respostas com aviso de recálculo e reiniciar mediante confirmação acessível (`Refazer questionário?`).
- **Análise inteligente de currículo PDF e importação de experiências:** extrai texto localmente via Apache PDFBox (até 2 MiB e 10 páginas), reconhece as **200 competências** e os **630 sinônimos aprovados** (`V17` + `V19` + `V20` + `V21`) filtrando menções negativas/futuras, estrutura experiências, formação, certificações e idiomas para revisão manual e importa experiências sem duplicidades, descartando o PDF original ao término da análise.
- **Meu currículo (criação e exportação em PDF):** reúne dados confirmados do perfil, experiências, formação acadêmica, certificações pessoais e idiomas (`V18`), oferece assistente determinístico de escrita (modelos editáveis para primeiro emprego, retorno ao mercado e transição), orientações discretas na etapa opcional de formação/certificações/idiomas, pré-visualização A4 ao vivo com alto contraste preservado nos temas claro, escuro e automático, e exportação A4 com texto selecionável em **3 modelos** (*Profissional / ATS*, *Moderno* e *Primeiro emprego*), sem armazenar PDFs no servidor.
- **Plano de desenvolvimento e acompanhamento de estudos (`V23`):** compara as 5 competências exigidas pela profissão desejada com as competências confirmadas pela usuária, agrupa recomendações de cursos gratuitos sem repetição (exibindo cada curso uma única vez com todas as competências atendidas), permite selecionar e **salvar cursos no plano de estudos** (`user_study_courses`), acompanhar status (**Não iniciado**, **Em andamento**, **Concluído**) com persistência entre sessões, visualizar carga horária total/concluída/restante e semanas estimadas (sem duplicar cursos e sem presumir horas estudadas), preservar cursos já selecionados mesmo após o encerramento de inscrições, convidar à inclusão no **Meu currículo** mediante revisão ao concluir um curso e gerar metas de forma idempotente — inclusive para competências sem cursos disponíveis.
- **Catálogo de cursos gratuitos (220 cursos cadastrados / 7 instituições):** busca textual case/accent-insensitive com precisão por limite de token técnico (`Java` ≠ `JavaScript`, `C` ≠ `C++`/`C#`, `.NET`, `SQL` ≠ `NoSQL`) e ordenação por relevância, seleção de competência pesquisável, exibição padrão apenas de ofertas com inscrições abertas em `America/Sao_Paulo`, contagem dinâmica real de ofertas e instituições filtradas (`total` e `institutionCount`), inclusão e remoção direta no plano (**Adicionar ao meu plano** / **No meu plano** + **Remover do plano** com confirmação quando houver progresso) e rotina periódica somente leitura (`scripts/operacao/auditar_catalogo_cursos.py`).
- **Metas e visão geral:** separação clara entre **Metas do meu plano** e **Minhas metas pessoais**, status **Pendente / Em andamento / Concluída** (`V23`) com reabertura de metas concluídas, filtros por situação, exclusão confirmada de metas pessoais, aviso não bloqueante de duplicidade e painel **Acompanhamento de estudos** integrado na Visão geral (mantendo distintos progresso de cursos, metas e competências).
- **Oportunidades profissionais (API Jooble ativa em produção):** links públicos HTTPS para Indeed, LinkedIn e Jooble sempre disponíveis, somados à integração REST real com a **Jooble Brasil** controlada por cota diária persistente em PostgreSQL (`V22`: `100` consultas globais/dia e `10`/conta/dia), com filtro aproximado de modalidade (`Todas`, `Remoto`, `Híbrido`, `Presencial` — localização opcional para `Remoto`), ordenação local da página atual sem novas consultas (`Relevância`, `Mais recentes primeiro`, `Mais antigas primeiro`), deduplicação por página preservando `reportedTotal` e exibição explícita do total reportado pelo provedor.
- **Tutorial `/como-usar`, orientação inicial e personalização de tema:** guia público passo a passo (3 jornadas e 14 recursos com capturas reais e exemplos práticos), painel opcional de boas-vindas no primeiro acesso autenticado (dispensável e reabrível) e seletor de tema **Claro / Escuro / Automático** persistido no `localStorage` e aplicado antes da primeira renderização (sem flash de cores incorretas), preservando o roxo como cor principal e o formato claro dos PDFs exportados.

---

## Quantitativos consolidados do catálogo (`V1`–`V22`)

| Item do catálogo | Quantidade verificada |
| --- | ---: |
| Áreas profissionais | 8 |
| Profissões | 80 (10 por área) |
| Competências distintas | 200 (165 essenciais + 35 tecnologias de TI independentes) |
| Sinônimos aprovados | 630 |
| Vínculos profissão–competência | 400 (exatamente 5 por profissão) |
| Perguntas vocacionais ativas | 24 |
| Alternativas ativas | 96 (4 por pergunta) |
| Pesos de afinidade (`0` a `3`) | 192 |
| Cursos gratuitos cadastrados | 220 (Udemy: 54, EV.G: 48, Fundação Bradesco: 30, IFRS: 28, Curso em Vídeo: 22, Santander Open Academy: 20, Sebrae: 18) |
| Instituições de ensino | 7 |
| Vínculos curso–competência | 593 (**182** competências com curso — 91,0%; **18** sem curso — 9,0%) |
| Modelos de currículo exportáveis | 3 (*Profissional / ATS*, *Moderno*, *Primeiro emprego*) |
| Migrations Flyway | 23 (`V1`–`V23`) |

> **Cursos cadastrados × ofertas com inscrições vigentes:** dos **220 cursos gratuitos cadastrados**, **172** são ofertas contínuas (`enrollment_deadline IS NULL`), **28** pertencem à turma **IFRS 2026B** (inscrições até **31/12/2026**) e **20** ao **Santander Open Academy** (inscrições até **31/03/2027** ou **30/06/2027**). Após `31/12/2026`, permanecem **192 ofertas abertas** cobrindo **167/200 competências (83,5%)**, incluindo **100% das 40 competências essenciais de TI** e **100% das 35 tecnologias de TI independentes**. Detalhes em [docs/disponibilidade-ofertas-cursos.md](docs/disponibilidade-ofertas-cursos.md).

---

## Capturas reais da plataforma

| Página inicial (tema claro) | Página inicial (tema escuro) |
| --- | --- |
| ![Página inicial — tema claro](docs/capturas/inicio.png) | ![Página inicial — tema escuro](docs/capturas/inicio-escuro.png) |

| Tutorial `/como-usar` (tema claro) | Tutorial `/como-usar` (tema escuro) |
| --- | --- |
| ![Como usar — tema claro](docs/capturas/como-usar-claro.png) | ![Como usar — tema escuro](docs/capturas/como-usar-escuro.png) |

| Visão geral + orientação inicial (tema escuro) | Resultado de afinidades (8 áreas) |
| --- | --- |
| ![Visão geral — tema escuro](docs/capturas/visao-geral-escuro.png) | ![Resultado de afinidades](docs/capturas/orientacao-afinidades.png) |

| Catálogo de cursos gratuitos (tema claro) | Catálogo de cursos gratuitos (tema escuro) |
| --- | --- |
| ![Catálogo de cursos — tema claro](docs/capturas/catalogo-cursos.png) | ![Catálogo de cursos — tema escuro](docs/capturas/catalogo-cursos-escuro.png) |

| Plano de desenvolvimento | Meu currículo (desktop) |
| --- | --- |
| ![Plano de desenvolvimento](docs/capturas/plano-desenvolvimento.png) | ![Meu currículo](docs/capturas/meu-curriculo-desktop.png) |

| Oportunidades com Jooble (desktop) | — |
| --- | --- |
| ![Oportunidades Jooble](docs/capturas/oportunidades-jooble-desktop.png) | — |

---

## Arquitetura da solução

```mermaid
flowchart LR
    U["Navegador da Usuária<br/>(Desktop / Celular)"] -->|"HTTPS (TLS 1.2+ / Let's Encrypt)"| C["Caddy (Proxy HTTPS na VPS)"]
    C -->|"127.0.0.1:8088"| N["Nginx não privilegiado<br/>(SPA Angular 21 + Rate Limit)"]
    N -->|"/api/v1/*"| B["Backend Spring Boot<br/>(Java 21 + PDFBox + Flyway V1–V22)"]
    B -->|"Rede interna database"| DB[("PostgreSQL 17<br/>(Catálogo + Contas + Cota V22)")]
    B -->|"Volume isolado"| LEDGER[("exclusoes.jsonl<br/>(Registro de exclusões)")]
    B -->|"HTTPS REST (ativa em produção)<br/>100/dia global · 10/dia conta"| J["API Jooble Brasil"]
    B -->|"SMTP STARTTLS (recuperação)"| M["Gmail SMTP"]
    CRON["Cron diário 03:15<br/>(AES-256-CBC + HMAC-SHA256)"] -->|"rclone (drive.file)"| GD["Google Drive Dedicado<br/>(Retenção 30 dias)"]
    U -.->|"Nova aba HTTPS"| EXT["Portais de Cursos (7) e Vagas<br/>(Indeed, LinkedIn, Jooble)"]
```

### Stack tecnológica

- **Frontend:** Angular 21 (standalone components, signals, lazy routes), TypeScript, Vitest, Playwright Test, Nginx não privilegiado (`nginx-unprivileged:alpine`).
- **Backend:** Java 21, Spring Boot 4.2, Spring MVC, Spring Security (JWT + `PBKDF2-HMAC-SHA256`), Spring Data JPA + `JdbcClient`, Apache PDFBox, Flyway (`V1`–`V22`).
- **Banco e infraestrutura:** PostgreSQL 17, Docker e Docker Compose, Caddy (HTTPS automático via Let's Encrypt + DuckDNS), UFW, Testcontainers, `rclone` + OpenSSL, scripts Python 3 (stdlib).

### Estrutura do projeto

```text
protagoniza/
├── backend/                  # API REST Java 21 + Spring Boot + Migrations Flyway (V1–V22)
│   └── src/main/java/br/com/protagoniza/
│       ├── catalogo/         # Áreas, profissões e competências
│       ├── conta/            # Cadastro, login, JWT, refresh sessions, recuperação e exclusão
│       ├── curriculo/        # Análise de PDF, extração estruturada e geração A4 em PDF
│       ├── curso/            # Catálogo de cursos gratuitos e disponibilidade
│       ├── meta/             # Metas pessoais/do plano e progresso
│       ├── oportunidade/     # Integração Jooble Brasil e cota diária persistente (V22)
│       ├── orientacao/       # Questionário 24×4, persistência (V15) e normalização 0–100
│       ├── perfil/           # Perfil, experiências, formação, certificações e idiomas
│       ├── plano/            # Cálculo de lacunas, recomendações e estimativa de tempo
│       └── situacao/         # Endpoint público /api/v1/status
├── frontend/                 # SPA Angular 21 + Nginx + suíte Playwright E2E (20 arquivos)
├── infra/                    # Scripts PostgreSQL (init-role.sh) e logrotate Nginx
├── scripts/
│   ├── importar_catalogo.py  # Validador e gerador de migrations a partir de CSVs
│   ├── operacao/             # Backup local/externo criptografado (HMAC), exclusões e auditoria periódica do catálogo
│   └── testes/               # Testes Python, validar_composicao.py e ambiente_e2e.py
├── docs/                     # Documentação técnica, auditorias, CSVs e capturas
├── compose.yaml              # Ambiente local de desenvolvimento (PostgreSQL + Mailpit)
└── compose.vps.yaml          # Composição de produção enxuta (~1,25 GB RAM / 1 vCPU)
```

---

## Segurança e privacidade

- **Política de senhas padronizada (`a635b6f`):** novas senhas no cadastro e na redefinição exigem **12 a 128 caracteres** (code points Unicode NFC) com mensagem idêntica no frontend e backend (`"Use entre 12 e 128 caracteres."`), preservando o login de todas as contas existentes.
- **Armazenamento seguro de senhas:** hash `PBKDF2-HMAC-SHA256` (nunca texto puro).
- **Sessões seguras:** access token JWT de 15 minutos mantido apenas em memória + refresh token rotativo em cookie `HttpOnly`/`SameSite=Strict`/`Secure`, duração máxima de **24 horas**, detecção de reuso com revogação da família (`auth_sessions`, `V16`), cabeçalho CSRF `X-Protagoniza-Sessao: 1` e revogação persistente no logout (`revoked_access_tokens`).
- **Recuperação de senha por e-mail:** validada em produção via SMTP STARTTLS, com token de uso único (30 min, armazenado apenas como hash SHA-256) e invalidação imediata das sessões anteriores via `password_version`.
- **Proteção contra abuso, proxies e cabeçalhos HTTP:** `limit_req` no Nginx por IP real confiável (`set_real_ip_from` restrito ao gateway `/32` do Caddy), `X-Real-IP` / último IP em `ControladorConta.chaveCliente` com memória estritamente limitada (`2.048` entradas), limite de 5 envios de currículo/60 s por conta (`429`), bloqueio de buscas simultâneas na Jooble (`429`), `/actuator` bloqueado (`404`), cabeçalhos `Content-Security-Policy` (`script-src 'self'`, `frame-ancestors 'none'`), `Permissions-Policy`, `COOP`, `CORP`, `X-Frame-Options: DENY`, `nosniff`, HSTS ativo no Caddy (`Strict-Transport-Security: max-age=31536000`) e containers endurecidos (`read_only: true`, `cap_drop: [ALL]`, `no-new-privileges:true`, usuários não-root explícitos).
- **Análise contínua e comunicação responsável:** workflows ativos em `.github/workflows/codeql.yml` (**CodeQL Java e JavaScript/TypeScript aprovados**) e `.github/dependabot.yml`; política de relato responsável em [SECURITY.md](SECURITY.md) e resumo de auditoria em [docs/auditoria-seguranca.md](docs/auditoria-seguranca.md). **Produção reavaliada em `2026-12-31`:** **SSL Labs `A+`** e **Mozilla HTTP Observatory `A+` (`130/100`, `12/12` testes aprovados)**.
- **Currículos PDF:** processados localmente em memória/temporário (até 2 MiB e 10 páginas), descartados ao término sem registro em logs; PDFs exportados em *Meu currículo* também são gerados sob demanda em memória.
- **Exclusão de conta e aviso definitivo:** exclusão transacional em cascata na base ativa com registro técnico em `exclusoes.jsonl` (volume `vps-privacy-ledger`) para reaplicação em eventuais restaurações; rota pública [`/privacidade`](https://protagoniza.duckdns.org/privacidade) com identificação pública (**Amanda Sá**) e canal oficial `protagoniza.carreiras@gmail.com`.

> **Transparência:** o aviso e a documentação descrevem os controles técnicos implementados e **não constituem declaração de conformidade jurídica integral com a LGPD nem garantia de ausência absoluta de vulnerabilidades**. Veja os detalhes e limites operacionais em [docs/seguranca-e-privacidade.md](docs/seguranca-e-privacidade.md).

---

## Integração com a Jooble

- **Produção (`https://protagoniza.duckdns.org`):** integração REST **ativa** com a Jooble Brasil (`POST https://br.jooble.org/api/{chave}`), enviando apenas termo/profissão, localização e página (sem nome, e-mail, currículo ou tempo de afastamento).
- **Cota diária persistente (`V22`):** `100` consultas globais/dia e `10` por conta/dia (reset UTC), contabilizadas de forma atômica no PostgreSQL antes da chamada externa (inclusive em timeouts), com timeouts configuráveis (`3 s` conexão / `10 s` leitura), sem retries automáticos e bloqueio de buscas simultâneas por conta (`HTTP 429`).
- **Links externos preservados:** buscas públicas HTTPS para Indeed, LinkedIn e Jooble permanecem sempre acessíveis mesmo se a cota for atingida ou o provedor oscilar.
- **Ambientes de teste:** mantêm `PROTAGONIZA_JOOBLE_ENABLED=false` e respostas simuladas (`MockMvc` / `page.route`) para preservar a cota gratuita real. Detalhes em [docs/integracao-jooble.md](docs/integracao-jooble.md).

---

## Hospedagem, deploy e backup externo criptografado

- **Produção:** VPS HostGator (Ubuntu 22.04 LTS, 1 vCPU, 2 GB RAM + 2 GB swap), Docker Compose (`compose.vps.yaml`), PostgreSQL 17 em rede interna isolada, Caddy com HTTPS automático (`Let's Encrypt`) e firewall UFW (`22022`, `80`, `443`).
- **Backup externo criptografado (custo zero):** rotina diária às `03:15` ([scripts/operacao/backup_externo_criptografado.sh](scripts/operacao/backup_externo_criptografado.sh)) gera `pg_dump -Fc` + cópia de `exclusoes.jsonl`, aplica criptografia autenticada **Encrypt-then-MAC** (`AES-256-CBC` PBKDF2 200.000 iterações + `HMAC-SHA256`) antes de sair da VPS e envia via `rclone` (escopo `drive.file`) para Google Drive dedicado, com expiração automática em **30 dias** (local e remota) e trava contra concorrência (`flock`). Fluxo completo validado ponta a ponta (upload → download → verificação HMAC/SHA-256 → descriptografia → restauração isolada). Veja [docs/deploy.md](docs/deploy.md) e [docs/backup-externo-criptografado.md](docs/backup-externo-criptografado.md).

---

## Execução local (Windows / PowerShell)

Pré-requisitos: **Java 21**, **Node.js 24**, **Docker Desktop** (motor Linux) e **Python 3.10+**.

1. Na raiz, copie `.env.example` para `.env` (ignorado pelo Git) e preencha `POSTGRES_PASSWORD` (alfanumérico sem aspas) e `JWT_SECRET_BASE64` (32 bytes aleatórios em Base64):

```powershell
$jwtBytes = New-Object byte[] 32
$rng = [System.Security.Cryptography.RandomNumberGenerator]::Create()
try { $rng.GetBytes($jwtBytes) } finally { $rng.Dispose() }
[Convert]::ToBase64String($jwtBytes)
```

2. Suba o PostgreSQL e inicie o backend:

```powershell
docker compose up -d --wait postgres
Set-Location backend
.\mvnw.cmd '-Dspring-boot.run.profiles=dev' spring-boot:run
```

3. Em outro terminal, inicie o frontend Angular:

```powershell
Set-Location frontend
npm.cmd ci
npm.cmd start
```

Acesse `http://localhost:4200` (API em `http://localhost:8080/api/v1/status`). Para testar recuperação de senha localmente com Mailpit, execute `docker compose --profile email up -d --wait mailpit`.

---

## Estratégia de testes e resultados registrados

| Suíte | Resultado | Referência / Rodada |
| --- | --- | --- |
| **Backend (Maven `clean verify`, Java 21 + Testcontainers PostgreSQL 17)** | **134 / 134 aprovados** (inclui `TesteHttpAcompanhamentoEstudos`, regressão cargo/empresa em `TesteExtratorDadosCurriculo`, `TesteDisponibilidadeCursos` e `TesteProtecaoProxyELimite`) | `main` (`cbb1121`, `2026-12-31`) |
| **Frontend (Angular Vitest `ng test --watch=false`)** | **63 / 63 aprovados** (inclui plano de estudos persistente, convite de currículo, reabertura e exclusão de metas pessoais) | `main` (`cbb1121`, `2026-12-31`) |
| **Frontend build de produção (`ng build`)** | **Aprovado** | `main` (`cbb1121`, `2026-12-31`) |
| **Playwright E2E (5 projetos: Chromium, Firefox, WebKit, Android, iPhone)** | **186 / 186 execuções** (`66` casos únicos em `21` arquivos, incluindo `acompanhamento-estudos.spec.ts` nos 5 projetos e revalidações em `cursos.spec.ts`, `acompanhamento-estudos.spec.ts` e `jornadas.spec.ts`) | `main` (`cbb1121`, `2026-12-31`) |
| **Scripts Python (`unittest`: importador + backups + HMAC + auditoria de catálogo)** | **18 / 18 aprovados** | `main` (`cbb1121`, `2026-12-31`) |
| **Composição Docker endurecida + jornadas + backup/restore isolado (`V23`)** | **Aprovado** (`validar_composicao.py` + restauração real pré-deploy na VPS com simulação da `V23`) | `main` (`cbb1121`, `2026-12-31`) |
| **Segurança (OWASP ZAP, Trivy, OSV, Gitleaks, CodeQL, SSL Labs, Observatory)** | **Aprovado** (`ZAP Baseline: 64 PASS / 4 WARN / 0 FAIL`, `Gitleaks staged+histórico: 0`, `Trivy backend/frontend: 0 CVEs`, `CodeQL #53050251803: success / 0 achados de código`, **SSL Labs `A+`**, **Observatory `A+` `130/100`**) | `main` (`cbb1121`, `2026-12-31`) |

> *Nota metodológica:* o total de **401 execuções automatizadas** (`134` Maven, `63` Angular, `18` Python e `186` Playwright nos 5 projetos — com revalidação integral dos cenários corrigidos), somado a `validar_composicao.py`, Gitleaks (`staged` + histórico), Trivy nas imagens finais (`0` CVEs em `backend` e `frontend`), OWASP ZAP Baseline (`64 PASS / 0 FAIL`), CodeQL (`#53050251803`, `0` achados de código), restauração isolada + simulação `V23` e smoke tests em produção das 6 entregas com conta descartável posteriormente excluída, foi concluído integralmente para a versão publicada **`cbb1121`**.

```powershell
# Backend (em backend/, com Java 21 e Docker ativos)
.\mvnw.cmd clean verify

# Frontend (em frontend/)
npm.cmd test -- --watch=false
npm.cmd run build

# Scripts Python e composição Docker (na raiz)
py -3 -B -m unittest discover -s scripts/testes -v
py -3 -B -m scripts.testes.validar_composicao

# Suíte End-to-End Playwright (64 casos únicos / 176 execuções em 5 projetos)
py -3 -B scripts/testes/ambiente_e2e.py up
Set-Location frontend; npm.cmd run e2e
Set-Location ..; py -3 -B scripts/testes/ambiente_e2e.py down
```

---

## Documentação técnica

- **Arquitetura e dados:** [Arquitetura](docs/arquitetura.md) · [Modelo de dados (`V1`–`V22`)](docs/modelo-dados.md) · [API REST](docs/api.md) · [Jornadas profissionais](docs/jornadas.md) · [Guia da usuária (`/como-usar`)](docs/guia-da-usuaria.md) · [Normalização das afinidades](docs/normalizacao-afinidades.md)
- **Currículos e catálogo:** [Análise de currículo](docs/analise-curriculo.md) · [Gerador de currículo](docs/gerador-curriculo.md) · [Importação do catálogo](docs/importacao-catalogo.md) · [Disponibilidade de ofertas](docs/disponibilidade-ofertas-cursos.md) · [Pesquisa PUCRS (futura)](docs/ampliacao-catalogo-pucrs.md)
- **Operação, segurança e integrações:** [Política de Segurança (`SECURITY.md`)](SECURITY.md) · [Auditoria e endurecimento de segurança](docs/auditoria-seguranca.md) · [Segurança e privacidade](docs/seguranca-e-privacidade.md) · [Integração Jooble](docs/integracao-jooble.md) · [Manual de produção (VPS)](docs/deploy.md) · [Backup externo criptografado](docs/backup-externo-criptografado.md) · [Correção de sessão e questionário](docs/correcao-sessao-e-questionario.md) · [Revisão de segurança](docs/revisao-seguranca.md)
- **Qualidade e auditorias:** [Estratégia de testes](docs/testes.md) · [Testes E2E Playwright](docs/testes-e2e-playwright.md) · [Matriz de cobertura E2E](docs/matriz-cobertura-e2e.md) · [Relatório de auditoria funcional (histórico 26/12/2026)](docs/relatorio-auditoria-funcional.md)

---

## Limitações atuais e melhorias futuras

- **Limitações atuais:** **18 das 200 competências** (`9,0%`) ainda não possuem curso gratuito associado (suas metas continuam sendo geradas normalmente); 28 ofertas do IFRS 2026B encerram inscrições em `31/12/2026` (mantendo 192 ofertas abertas e 167/200 competências cobertas); a API gratuita da Jooble opera sob cota compartilhada de `100` consultas diárias (links externos permanecem sempre ativos); eventuais backups manuais pré-deploy na VPS exigem revisão/descarte manual fora da expiração automática de 30 dias; a rotação de logs nos containers é limitada por tamanho (`10m × 3`) e o `systemd-journald` do Caddy segue o padrão do Ubuntu; o aviso de privacidade não substitui validação jurídica formal.
- **Melhorias futuras:** renovação periódica de ofertas com prazo (ex.: turmas IFRS 2027A e eventual inclusão da PUCRS Online após confirmação oficial da carga horária em horas-relógio), ampliação da cobertura das 18 competências sem curso, política automatizada de expiração para backups manuais/journald e revisão jurídica formal caso o projeto escale além do MVP.
