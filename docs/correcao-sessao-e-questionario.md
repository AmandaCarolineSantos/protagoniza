# Correção de persistência do questionário vocacional e gerenciamento de sessão

## 1. Problema identificado em produção e causa raiz

Durante o uso real da plataforma em `https://protagoniza.duckdns.org`, uma usuária autenticou-se, preencheu as 24 perguntas do questionário vocacional, calculou as afinidades, revisou respostas e enviou novamente o cálculo após ~31 minutos. Os registros de acesso (sem dados sensíveis) evidenciaram:

```text
2026-12-24T22:15:28Z POST /api/v1/auth/login 200
2026-12-24T22:24:02Z GET /api/v1/orientacao/questionario 200
2026-12-24T22:29:31Z POST /api/v1/orientacao/afinidades 200
2026-12-24T22:46:45Z POST /api/v1/orientacao/afinidades 401
2026-12-24T22:46:53Z POST /api/v1/auth/login 200
2026-12-24T22:46:58Z GET /api/v1/orientacao/questionario 200
```

A inspeção direta do código confirmou **duas causas raiz combinadas**:

1. **Ausência de persistência do questionário no PostgreSQL:** `PaginaOrientacao` mantinha respostas e afinidades exclusivamente em `signal` em memória (`Map<number, number>`); o backend apenas calculava e retornava as pontuações em `POST /api/v1/orientacao/afinidades` sem gravá-las em banco.
2. **Expiração do JWT sem renovação segura:** o access token JWT de 15 minutos (`TokensDeAcesso`) não possuía mecanismo de refresh token. Ao receber HTTP `401`, `interceptarTokenDeAcesso` encerrava a sessão e redirecionava imediatamente para `/entrar`, descartando o estado em memória.

> **Limitação das respostas anteriores:** respostas perdidas antes da aplicação das migrations `V15`/`V16` não foram armazenadas pelo sistema anterior e não podem ser reconstruídas.

---

## 2. Alterações implementadas

### 2.1 Persistência do questionário (`V15__persist_guidance_progress.sql`)

- **`guidance_options`:** adicionada restrição `UNIQUE (id, question_id)` (`guidance_options_id_question_uk`) para garantir integridade referencial composta sem alterar migrations anteriores.
- **`guidance_progress`:** 1 registro por usuária (`user_id PK REFERENCES user_accounts(id) ON DELETE CASCADE`), armazenando `status` (`IN_PROGRESS` | `COMPLETED`), `current_step`, `pending_recalculation`, `completed_at`, `created_at` e `updated_at`.
- **`guidance_answers`:** respostas por `(user_id, question_id)` com FK composta `(option_id, question_id) REFERENCES guidance_options (id, question_id)` — impede duplicidades e impede associar alternativa de outra pergunta. Sem `ON DELETE CASCADE` em `guidance_questions`, evitando alteração silenciosa caso o catálogo mude.
- **`guidance_results`:** persiste o último resultado concluído das 8 áreas (`raw_points`, `normalized_index`, `rank_position`, `calculated_at`), separado das respostas em revisão (`pending_recalculation = true`).

### 2.2 Novos endpoints de orientação

| Método | Endpoint | Finalidade |
| --- | --- | --- |
| `GET` | `/api/v1/orientacao/questionario` | Lista as 24 perguntas ativas e suas 4 alternativas |
| `GET` | `/api/v1/orientacao/progresso` | Recupera estado (`NOT_STARTED`, `IN_PROGRESS`, `COMPLETED`), etapa, revisão pendente, respostas salvas e último resultado |
| `PUT` | `/api/v1/orientacao/respostas/{perguntaId}` | Valida e persiste/atualiza uma alternativa (idempotente; marca `revisaoPendente=true` se já concluído e alterado) |
| `PUT` | `/api/v1/orientacao/progresso/etapa` | Atualiza a última etapa acessada (`0..23`) |
| `POST` | `/api/v1/orientacao/afinidades` | Calcula e persiste transacionalmente as 8 afinidades (compatível com envio das 24 respostas no corpo ou cálculo a partir das respostas já persistidas) |
| `POST` | `/api/v1/orientacao/reiniciar` | Reinicia respostas e resultado mediante `{ "confirmado": true }` |

### 2.3 Renovação segura de sessão (`V16__add_refresh_token_sessions.sql`)

- **Access token JWT:** mantido em **15 minutos** e armazenado exclusivamente em memória no Angular (`Sessao`).
- **Refresh token opaco:** 32 bytes aleatórios (`SecureRandom`, Base64URL), enviado em cookie `HttpOnly`, `SameSite=Strict`, `Path=/api/v1`, host-only e `Secure=true` por padrão em produção (`PROTAGONIZA_SESSAO_COOKIE_SEGURO=false` restrito ao perfil `dev` local).
- **Armazenamento seguro:** apenas o hash SHA-256 (64 caracteres hexadecimais) é gravado em `auth_sessions` (`ON DELETE CASCADE` em `user_accounts`).
- **Rotação, expiração absoluta e detecção de reuso:** cada chamada a `POST /api/v1/auth/refresh` trava a linha com `SELECT ... FOR UPDATE`, emite um novo refresh token mantendo o mesmo `family_id` e a mesma `expires_at` absoluta (**24 horas**, duração máxima aprovada pela participante e configurável via `PROTAGONIZA_SESSAO_DURACAO_HORAS`, sem renovação indefinida). Reutilizar um token já rotacionado/revogado revoga toda a família de sessão em transação confirmada e retorna `401`.
- **Proteção CSRF e limites:** `POST /api/v1/auth/refresh` e `POST /api/v1/auth/logout` exigem o cabeçalho `X-Protagoniza-Sessao: 1`, validam `Sec-Fetch-Site` (`same-origin`) e `Origin`/`Referer` (`ProtecaoCsrfSessao`), e aplicam rate limiting no Nginx (`zone=refresh`, `30r/m`) e no backend (`LimiteRenovacaoSessao`, `429`).
- **Revogação integrada:** `POST /api/v1/account/logout` revoga JWT + família de refresh; redefinição de senha revoga todas as sessões da conta; exclusão da conta remove `auth_sessions`, `guidance_progress`, `guidance_answers` e `guidance_results` em cascata.

---

## 3. Diagramas de fluxo

### Fluxo de autenticação e renovação de sessão

```mermaid
sequenceDiagram
    participant U as Angular (Memória)
    participant N as Nginx
    participant B as Backend Spring
    participant DB as PostgreSQL (auth_sessions)

    U->>N: POST /api/v1/auth/login
    N->>B: credenciais
    B->>DB: INSERT auth_sessions (SHA-256 refresh, expira 24h)
    B-->>U: 200 {accessToken 15m} + Set-Cookie HttpOnly/Strict
    Note over U,B: Após 15 min, accessToken expira
    U->>N: GET /api/v1/orientacao/progresso (Bearer expirado)
    N->>B: encaminha
    B-->>U: 401 Unauthorized
    U->>N: POST /api/v1/auth/refresh (Cookie + X-Protagoniza-Sessao: 1)
    N->>B: valida rate limit (30r/m)
    B->>DB: SELECT FOR UPDATE -> rotaciona token na mesma família
    B-->>U: 200 {novo accessToken} + novo Set-Cookie
    U->>N: Repete requisição original (1x)
    N->>B: novo Bearer válido
    B-->>U: 200 Progresso restaurado
```

### Fluxo de salvamento automático e retomada do questionário

```mermaid
flowchart TD
    A[Acessa /orientacao] --> B[GET questionario + GET progresso]
    B --> C{Estado salvo?}
    C -->|NOT_STARTED| D[Etapa 1 - 0/24]
    C -->|IN_PROGRESS| E[Restaura respostas, barra e etapa]
    C -->|COMPLETED| F[Exibe resultado salvo das 8 áreas]
    D --> G[Seleciona alternativa -> PUT /respostas/id]
    E --> G
    G -->|OK| H[Progresso salvo]
    G -->|Falha| I[Preserva em memória + Tentar novamente]
    F -->|Revisar respostas| J[Carrega 24 respostas mantendo último resultado]
    J -->|Altera alternativa| K[pending_recalculation = true + aviso]
    K -->|Recalcular| L[POST /afinidades -> atualiza guidance_results]
    F -->|Refazer| M[Confirmação explícita -> POST /reiniciar]
```

---

## 4. Variáveis de ambiente adicionadas

| Variável | Padrão produção (`application.yaml` / `compose.vps.yaml`) | Finalidade |
| --- | --- | --- |
| `PROTAGONIZA_SESSAO_COOKIE_SEGURO` | `true` (`false` apenas em `dev`) | Define flag `Secure` no cookie de refresh |
| `PROTAGONIZA_SESSAO_COOKIE_SAMESITE` | `Strict` | Política `SameSite` do cookie de refresh |
| `PROTAGONIZA_SESSAO_DURACAO_HORAS` | `24` | Expiração absoluta máxima da sessão (`1..168`) |
| `PROTAGONIZA_SESSAO_ORIGEM` | vazio (valida pelo `Host`) | Origem HTTPS explícita aceita em `Origin`/`Referer` |
| `PROTAGONIZA_SESSAO_LIMITE_RENOVACOES` | `30` | Limite de tentativas de renovação por janela |
| `PROTAGONIZA_SESSAO_JANELA_RENOVACOES_SEGUNDOS` | `60` | Janela em segundos do rate limiter de renovação |

---

## 5. Outras telas avaliadas e riscos remanescentes

- **Outras telas com formulários em andamento:** Perfil (`/perfil`), Experiências (`/perfil/experiencias`), Competências (`/perfil/competencias`) e Metas (`/metas`) agora se beneficiam diretamente da renovação automática transparente do JWT (sem redirecionamento abrupto após 15 minutos). Porém, caso a sessão expire definitivamente após 24 horas enquanto um formulário ainda não foi submetido, os rascunhos não salvos nessas telas continuam apenas em memória (fora do escopo desta etapa).
- **Múltiplas abas:** a sincronização via `BroadcastChannel` propaga o novo access token em memória e o logout entre abas da mesma origem, reduzindo colisões de rotação; ainda assim, em cenários extremos de duas abas renovando no mesmo milissegundo sem suporte a locks compartilhados, a segunda aba pode receber `401` por detecção conservadora de reuso e solicitar novo login (sem perder o progresso já salvo no banco).

---

## 6. Procedimento de atualização futura na VPS (não executado nesta etapa)

Ambiente real de produção: **HostGator · Ubuntu 22.04 · usuário `deploy` · diretório `/home/deploy/protagoniza` · 1 vCPU · 2 GB RAM + 2 GB swap · URL HTTPS `https://protagoniza.duckdns.org`**.

Padrão de comando na VPS:

```bash
sudo docker compose -f compose.vps.yaml --env-file .env.vps
```

1. **Conferir versão atual e estado do Git:**
   ```bash
   cd /home/deploy/protagoniza
   git status --short
   git log -1 --oneline
   ```
2. **Backup obrigatório do PostgreSQL + cópia de `exclusoes.jsonl` (preservando credenciais e dados):**
   ```bash
   mkdir -p /home/deploy/backups-protagoniza
   chmod 700 /home/deploy/backups-protagoniza
   sudo docker compose -f compose.vps.yaml --env-file .env.vps exec -T postgres \
     pg_dump -U postgres -Fc protagoniza > /home/deploy/backups-protagoniza/pre_v15_v16_$(date +%F_%H%M).dump
   chmod 600 /home/deploy/backups-protagoniza/pre_v15_v16_*.dump
   sudo docker compose -f compose.vps.yaml --env-file .env.vps cp \
     backend:/var/lib/protagoniza/exclusoes.jsonl /home/deploy/backups-protagoniza/exclusoes_pre_v15_v16.jsonl || true
   ```
3. **Validar o backup em banco descartável:**
   ```bash
   DUMP=$(ls -t /home/deploy/backups-protagoniza/pre_v15_v16_*.dump | head -n 1)
   sudo docker compose -f compose.vps.yaml --env-file .env.vps cp "$DUMP" postgres:/tmp/teste_restore.dump
   sudo docker compose -f compose.vps.yaml --env-file .env.vps exec -T postgres createdb -U postgres protagoniza_teste_restore
   sudo docker compose -f compose.vps.yaml --env-file .env.vps exec -T postgres pg_restore -U postgres -e -d protagoniza_teste_restore /tmp/teste_restore.dump
   sudo docker compose -f compose.vps.yaml --env-file .env.vps exec -T postgres psql -U postgres -d protagoniza_teste_restore -c "SELECT (SELECT COUNT(*) FROM user_accounts) AS contas, (SELECT COUNT(*) FROM professions) AS profissoes, (SELECT COUNT(*) FROM courses) AS cursos;"
   sudo docker compose -f compose.vps.yaml --env-file .env.vps exec -T postgres dropdb -U postgres protagoniza_teste_restore
   sudo docker compose -f compose.vps.yaml --env-file .env.vps exec -T postgres rm -f /tmp/teste_restore.dump
   ```
4. **Preservar `.env.vps` e adicionar as variáveis explícitas de sessão (sem alterar senhas, `JWT_SECRET_BASE64`, SMTP ou Jooble):**
   ```dotenv
   PROTAGONIZA_SESSAO_COOKIE_SEGURO=true
   PROTAGONIZA_SESSAO_COOKIE_SAMESITE=Strict
   PROTAGONIZA_SESSAO_DURACAO_HORAS=24
   PROTAGONIZA_SESSAO_ORIGEM=https://protagoniza.duckdns.org
   ```
   *(Duração absoluta máxima de 24 horas aprovada pela participante.)*
5. **Atualizar código e reconstruir respeitando 1 vCPU / 2 GB RAM + 2 GB swap (somente após autorização):**
   ```bash
   cd /home/deploy/protagoniza
   git pull --ff-only origin main
   sudo docker compose -f compose.vps.yaml --env-file .env.vps build backend
   sudo docker compose -f compose.vps.yaml --env-file .env.vps build frontend
   sudo docker compose -f compose.vps.yaml --env-file .env.vps up -d --wait
   ```
   *(Nunca executar `docker compose down -v`, `flyway clean` ou remover volumes.)*
6. **Validar pós-atualização atrás do proxy HTTPS:**
   ```bash
   sudo docker compose -f compose.vps.yaml --env-file .env.vps ps
   curl -fsS http://127.0.0.1:8088/healthz
   curl -fsS https://protagoniza.duckdns.org/api/v1/status
   curl -i https://protagoniza.duckdns.org/actuator/health   # deve responder 404
   sudo docker compose -f compose.vps.yaml --env-file .env.vps exec -T postgres \
     psql -U postgres -d protagoniza -c "SELECT MAX(version) AS flyway_version FROM flyway_schema_history WHERE success;"
   ```
   Confirmar preservação das contas existentes, quantitativos do catálogo (8/80/165/150), login emitindo cookie `Secure; HttpOnly; SameSite=Strict`, salvamento automático + F5 no questionário e recuperação de senha.
7. **Plano de rollback verificado em ambiente isolado (`TesteRollbackMigracoesV15V16`):**
   - **Resultado comprovado em teste (PostgreSQL 17 + Flyway 11):**
     - **Opção A — Rollback somente de código (preservando contas e dados gravados após a atualização):** com o padrão do Flyway 11 utilizado pelo Spring Boot 4.2 (`ignoreMigrationPatterns = *:future`), o JAR da versão `V14` (sem `V15`/`V16`) **valida e inicia sem erro** contra o banco já em `V16` (`0` migrations executadas), mantendo operacionais `user_accounts`, `professional_profiles`, `goals`, `courses` e `guidance_questions` enquanto `guidance_progress`/`auth_sessions` ficam ociosas. Em modo estrito (`ignoreMigrationPatterns` vazio), o Flyway rejeita a divergência (`FlywayValidateException`).
     - **Opção B — Rollback completo de banco + código (descarta alterações feitas após o backup):**
       1. Parar `backend` e `frontend` (`sudo docker compose -f compose.vps.yaml --env-file .env.vps stop backend frontend`).
       2. **Extrair o registro de exclusões mais recente diretamente do volume `vps-privacy-ledger`** (para capturar inclusive exclusões ocorridas *após* o backup pré-atualização) e consolidar com a cópia externa se necessário:
          ```bash
          sudo docker compose -f compose.vps.yaml --env-file .env.vps cp \
            backend:/var/lib/protagoniza/exclusoes.jsonl /home/deploy/backups-protagoniza/exclusoes_atual.jsonl
          cat /home/deploy/backups-protagoniza/exclusoes_pre_v15_v16.jsonl /home/deploy/backups-protagoniza/exclusoes_atual.jsonl 2>/dev/null \
            | sort -u > /home/deploy/backups-protagoniza/exclusoes_consolidado.jsonl
          chmod 600 /home/deploy/backups-protagoniza/exclusoes_consolidado.jsonl
          ```
       3. Restaurar o `.dump` pré-atualização no PostgreSQL e reaplicar **todas** as exclusões consolidadas até o momento da restauração antes de religar a aplicação:
          ```bash
          python3 scripts/operacao/gerenciar_backups.py sql-reaplicacao --registro /home/deploy/backups-protagoniza/exclusoes_consolidado.jsonl \
            | sudo docker compose -f compose.vps.yaml --env-file .env.vps exec -T postgres psql -U postgres -d protagoniza
          ```
       4. Somente após confirmar a reaplicação de todas as exclusões, religar `backend` e `frontend` na versão anterior.
