# Arquitetura do Protagoniza

## Visão geral

O Protagoniza é uma aplicação web publicada em `https://protagoniza.duckdns.org`, composta por frontend SPA em **Angular 21**, backend REST em **Java 21 + Spring Boot**, banco relacional **PostgreSQL 17** versionado com **Flyway** (`V1` a `V23`), proxy interno **Nginx** e borda HTTPS **Caddy** empacotados com **Docker Compose**.

```mermaid
flowchart LR
    U["Navegador da Usuária"] -->|"HTTPS (TLS 1.2+ / Caddy)"| N["Nginx (Frontend Angular + Rate Limit)"]
    N -->|"/api/v1/*"| B["Backend Spring Boot (Java 21)"]
    B -->|"JDBC / Flyway V1–V23"| DB[("PostgreSQL 17")]
    B -->|"Volume isolado"| L[("exclusoes.jsonl")]
    B -->|"SMTP STARTTLS (ativo)"| M["Gmail SMTP"]
    B -->|"HTTPS REST (ativo, cota V22)"| J["API Jooble Brasil"]
    U -.->|"Nova aba HTTPS"| EXT["Portais de Cursos (7) e Vagas"]
```

## Frontend Angular (`frontend/`)

- **Framework:** Angular 21 com componentes standalone, sinais (`signal`, `computed`), formulários reativos e carregamento sob demanda (`loadComponent`) por funcionalidade.
- **Organização por funcionalidade (`frontend/src/app/`):**
  - `autenticacao/` — login, cadastro, recuperação/redefinição de senha e sessão em memória (`Sessao`).
  - `visao-geral/` — dashboard consolidando objetivo, progresso de metas, lacunas e cursos relacionados.
  - `perfil/` — perfil profissional, experiências, envio de currículo/competências e exclusão da conta.
  - `curriculo/` — criação, pré-visualização e exportação de currículos A4 em PDF (*Meu currículo*, `V18`).
  - `orientacao/` — questionário de 24 perguntas, resultado das 8 áreas e acesso às profissões.
  - `capacitacao/` — plano personalizado, catálogo de cursos gratuitos, prazos de inscrição e oportunidades.
  - `metas/` — metas pessoais e do plano, conclusão e percentual de progresso.
  - `privacidade/` — rota pública `/privacidade`.
  - `tutorial/` — página pública `/como-usar` com guia passo a passo de 14 recursos e explicação das 3 jornadas.
  - `compartilhado/` — layouts público e privado (`LayoutPublico`, `LayoutPrivado`), ícones SVG (`Icone`), serviço centralizado de tema (`ServicoTema`, `claro` / `escuro` / `auto` com persistência em `localStorage` e reação a `prefers-color-scheme`) e componente `SeletorTema`. O script síncrono `public/tema-inicial.js` (carregado em `index.html`, compatível com CSP `'self'`) aplica `data-tema` e `color-scheme` antes da primeira renderização para evitar flash de cores incorretas.
- **Sessão:** o access token JWT (15 min) permanece apenas em memória no serviço `Sessao` (nunca em `localStorage`/`sessionStorage`) e é enviado via `Authorization: Bearer <token>`. A renovação silenciosa usa cookie `HttpOnly` (`SameSite=Strict`, `Secure` em produção, `Path=/api/v1`) com refresh token opaco rotativo e cabeçalho CSRF `X-Protagoniza-Sessao: 1`, com sincronização entre abas via `BroadcastChannel`.

## Backend Java 21 e Spring Boot (`backend/`)

O código sob `br.com.protagoniza` é organizado por funcionalidade, com injeção por construtor, DTOs imutáveis (`record`) nos controllers, regras de negócio em serviços e acesso a dados isolado em repositórios (Spring Data JPA e `JdbcClient`):

| Pacote | Responsabilidade |
| --- | --- |
| `conta` | Cadastro (`202`), política de senhas (`12`–`128` caracteres NFC), autenticação `PBKDF2-HMAC-SHA256`, emissão/validação/revogação de JWT, sessões de refresh (`V16`), redefinição de senha e exclusão transacional da conta |
| `perfil` | Perfil profissional (sem campo idade desde a `V11`), experiências, competências confirmadas, formação acadêmica, certificações pessoais e idiomas (`V18`) |
| `curriculo` | Validação e análise local de PDF (`.pdf`, assinatura `%PDF-`, ≤ 2 MiB, ≤ 10 páginas), extração estruturada, importação de experiências, geração A4 em PDF (*Meu currículo*) e limitação de envios (`429`) |
| `catalogo` | Consulta paginada das 8 áreas, 80 profissões e 200 competências (com 630 sinônimos aprovados) |
| `orientacao` | Questionário de 24 perguntas × 4 alternativas, persistência de progresso/respostas (`V15`), soma de pesos (`0..3`) e normalização `0..100` (`NormalizacaoAfinidade`) |
| `plano` | Identificação de competências faltantes, persistência do plano de estudos (`V23`: `user_study_courses` com status `NAO_INICIADO`/`EM_ANDAMENTO`/`CONCLUIDO`, carga horária concluída/restante e estimativa de semanas), recomendação apenas de cursos gratuitos com inscrições abertas (`America/Sao_Paulo`), sinalização de ofertas encerradas (`skillsWithExpiredOffers`), integração opcional com `Meu currículo` mediante revisão e geração idempotente de metas preservadas |
| `curso` | Catálogo paginado de 220 cursos gratuitos (7 instituições) com busca textual case/accent-insensitive (`query`), filtro por competência (pesquisável), instituição, certificado e disponibilidade automática (`enrollment_deadline` em `America/Sao_Paulo`), contagem dinâmica real (`total`) e inclusão direta no plano de estudos |
| `meta` | CRUD de metas pessoais (com exclusão confirmada e aviso não bloqueante de duplicidade), separação entre metas do plano e pessoais, status `PENDENTE`/`EM_ANDAMENTO`/`CONCLUIDA` (`V23`), reabertura de metas concluídas e cálculo global de progresso por usuária |
| `oportunidade` | Integração REST ativa em produção com Jooble Brasil, timeouts configuráveis, bloqueio de busca simultânea (`429`) e cota diária persistente em PostgreSQL (`V22`) |
| `situacao` | Endpoint público de status (`GET /api/v1/status`) |

## Autenticação JWT e revogação persistente

```mermaid
sequenceDiagram
    participant U as Usuária
    participant B as Backend
    participant DB as PostgreSQL
    U->>B: POST /api/v1/auth/login
    B->>DB: Valida PBKDF2-HMAC-SHA256 (600 mil iterações)
    B-->>U: JWT (15 min, id aleatório, versão da senha)
    U->>B: GET /api/v1/profile/me (Bearer JWT)
    B->>DB: Verifica conta, versão da senha e ausência em revoked_access_tokens
    B-->>U: 200 OK
    U->>B: POST /api/v1/account/logout
    B->>DB: Grava SHA-256 do JWT + expires_at em revoked_access_tokens
    B-->>U: 204 No Content
```

- A revogação persiste no PostgreSQL sem introduzir Redis ou dependências extras e sobrevive a reinicializações.
- Uma rotina agendada limpa registros vencidos na inicialização e a cada 10 minutos.
- A redefinição de senha incrementa `password_version`, invalidando todas as sessões anteriores da conta.

## Processamento de currículos PDF

- O filtro `FiltroLimiteCurriculo` aplica o limite por conta autenticada (padrão: 5 envios em 60 s) antes da leitura multipart, respondendo `429`.
- `ExtratorTextoCurriculoPdf` exige extensão `.pdf`, cabeçalho `%PDF-`, máximo de 2 MiB e 10 páginas com texto selecionável, rejeita PDF cifrado, fecha explicitamente os recursos/temporários em bloco `try/finally` e mantém `org.apache.pdfbox: 'OFF'` nos logs.
- Apenas as competências confirmadas pela usuária são salvas em `user_skills`.

## Infraestrutura Docker e Nginx

- `compose.vps.yaml` isola `postgres` na rede interna `database` (`internal: true`, sem porta exposta, `no-new-privileges:true`), conecta `backend` às redes `application` e `database` (`USER 10001:10001`, `cap_drop: [ALL]`, `read_only: true`, `tmpfs /tmp`), e expõe apenas `frontend` (Nginx não privilegiado `USER 101:101`, `cap_drop: [ALL]`, `read_only: true`, `tmpfs` para `/tmp`, `/var/cache/nginx` e `/var/run`, publicado em `127.0.0.1:${HTTP_PORT:-8088}`).
- O Nginx aplica `set_real_ip_from ${PROTAGONIZA_NGINX_TRUSTED_PROXY}` (IP `/32` do proxy Caddy), preserva `X-Forwarded-Proto`, aplica `limit_req` por IP real para autenticação (`10r/m`, rajada `5`), refresh (`30r/m`, rajada `10`) e análise de currículos (`30r/m`, rajada `10`), bloqueia `/actuator` (`404`), expõe `/healthz`, desduplica cabeçalhos da API e adiciona `Content-Security-Policy`, `Permissions-Policy`, `COOP`, `CORP`, `X-Content-Type-Options`, `Referrer-Policy` e `X-Frame-Options`. HSTS (`max-age=31536000`) fica preparado na borda HTTPS em [infra/caddy/Caddyfile](../infra/caddy/Caddyfile). Detalhes em [auditoria-seguranca.md](auditoria-seguranca.md).

## Decisões arquiteturais

- **Monólito modular organizado por funcionalidade:** reduz complexidade operacional para VPS enxuta (1 vCPU / ~1,2 GB alocados nos limites do Compose) mantendo fronteiras claras.
- **PostgreSQL para revogação de JWT, limite de uploads e cota diária da Jooble (`V22`):** evita operar Redis adicional sem comprometer persistência após reinícios ou reboots da VPS.
- **Flyway versionado (`V1`–`V23`):** garante evolução rastreável de esquema, catálogo (200 competências, 630 sinônimos, 220 cursos), persistência do questionário (`V15`), sessões de refresh (`V16`), currículo estruturado (`V18`), cota diária da Jooble (`V22`) e acompanhamento de estudos + status de metas (`V23`) em ambientes limpos e testes com Testcontainers. Detalhes em [correcao-sessao-e-questionario.md](correcao-sessao-e-questionario.md) e [modelo-dados.md](modelo-dados.md).
