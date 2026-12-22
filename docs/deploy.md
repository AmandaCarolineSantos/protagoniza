# Manual de preparação para produção (VPS)

Este documento descreve a arquitetura e os procedimentos operacionais para implantar o Protagoniza em uma VPS Linux com Docker. **Nenhuma VPS real foi configurada nem houve deploy nesta etapa.**

## 1. Requisitos mínimos e recomendados da VPS

- **SO:** Linux (Ubuntu 24.04 LTS ou Debian 12) com Docker Engine e Docker Compose v2.
- **Mínimo (ambiente controlado/validação):** 1 vCPU, 2 GB de RAM e 20 GB SSD.
- **Recomendado (produção inicial):** 2 vCPU, 4 GB de RAM e 30 GB SSD.
- **Consumo limitado por container em `compose.vps.yaml`:**
  - `postgres` (`postgres:17-alpine`): `384 MB` RAM / `0.30` vCPU.
  - `backend` (Java 21 Spring Boot, `-XX:MaxRAMPercentage=60`): `768 MB` RAM / `0.60` vCPU.
  - `frontend` (`nginx-unprivileged`): `96 MB` RAM / `0.10` vCPU.
  - Total reservado pela stack: `~1,25 GB` RAM / `1.00` vCPU.
- **Firewall:** liberar apenas `80/tcp` e `443/tcp` no proxy HTTPS de borda e SSH restrito; manter PostgreSQL (`5432`) e backend (`8080`) sem publicação externa.

### Bloqueio do cadastro público antes da validação final

Enquanto as pendências de segurança, HTTPS e canal de atendimento de `/privacidade` não forem validadas na VPS, **não exponha a aplicação abertamente**: mantenha o container `frontend` acessível apenas via `127.0.0.1:8088` (acesso por túnel SSH) ou proteja a borda HTTPS com autenticação básica (`auth_basic`) / lista de IPs autorizados até a liberação formal pela participante.

## 2. Estratégia de publicação sem compra de domínio próprio e HTTPS

- A composição `compose.vps.yaml` publica o Nginx do container `frontend` apenas em `127.0.0.1:${HTTP_PORT:-8088}`.
- **Publicação sem compra de domínio:** é viável apenas se houver uma **URL HTTPS adequada** apontando para a borda (por exemplo, subdomínio TLS fornecido pelo provedor da VPS, túnel HTTPS gerenciado ou subdomínio gratuito com certificado ACME/Let's Encrypt válido).
- **Condição obrigatória:** não abrir o cadastro ao público em HTTP simples. Na borda HTTPS (Caddy, Nginx no host ou proxy gerenciado):
  - Encerrar TLS 1.2+ com certificado válido e redirecionar HTTP → HTTPS.
  - Encaminhar `X-Forwarded-For` / `X-Real-IP` somente a partir do proxy confiável e configurar `set_real_ip_from` no Nginx se o proxy estiver na frente, para que `limit_req` aplique cotas por cliente real.
  - Configurar `Strict-Transport-Security` (HSTS) após confirmar o HTTPS.

## 3. Variáveis de ambiente (`.env.vps`, fora do Git)

Baseie-se em [.env.vps.example](../.env.vps.example) com permissão `chmod 600 .env.vps`:

| Variável | Finalidade | Padrão / Observação |
| --- | --- | --- |
| `POSTGRES_ADMIN_PASSWORD` | Senha do superusuário `postgres` | Obrigatória, forte, exclusiva do ambiente |
| `APP_DB_PASSWORD` | Senha do usuário de aplicação `protagoniza` (`infra/postgres/init-role.sh`) | Obrigatória, diferente da senha admin |
| `JWT_SECRET_BASE64` | Chave HMAC de 32 bytes em Base64 | Obrigatória, exclusiva do ambiente |
| `HTTP_PORT` | Porta loopback do frontend Nginx | `8088` |
| `PROTAGONIZA_CURRICULO_LIMITE` / `PROTAGONIZA_CURRICULO_JANELA_SEGUNDOS` | Limite de análise de PDF por conta | `5` tentativas / `60` s |
| `PROTAGONIZA_NGINX_UPLOAD_RATE` | Limite de upload por IP no Nginx | `30r/m` (aplicado no build da imagem) |
| `PROTAGONIZA_RECUPERACAO_ATIVA`, `PROTAGONIZA_RECUPERACAO_ORIGEM`, `PROTAGONIZA_RECUPERACAO_REMETENTE`, `SPRING_MAIL_*` | Recuperação de senha por SMTP STARTTLS | `false` até configurar provedor SMTP |
| `PROTAGONIZA_JOOBLE_ENABLED`, `JOOBLE_API_KEY` | Integração REST Jooble | `false` / vazio (ver [integracao-jooble.md](integracao-jooble.md)) |

## 4. PostgreSQL, SMTP e retenção de dados

- **PostgreSQL:** roda em rede interna (`internal: true`), `log_error_verbosity=terse` e `logServerErrorDetail=false` no pgJDBC para não vazar valores de parâmetros em logs.
- **Logs do Nginx (retenção de 30 dias):** o container escreve em `stdout` com rotação local (`max-size: 10m`, `max-file: 3`). Ao coletar logs em arquivo na VPS (`/var/log/protagoniza/nginx/*.log`), instale [infra/nginx/logrotate-protagoniza.conf](../infra/nginx/logrotate-protagoniza.conf) em `/etc/logrotate.d/protagoniza-nginx` (`daily`, `rotate 30`, `maxage 30`).
- **E-mails e provedor SMTP (retenção de 7 dias sob controle do projeto):**
  - A aplicação não armazena conteúdo de e-mails enviados no banco; mantém apenas `password_resets` (hash do token temporário de 30 min, consumido na redefinição).
  - Eventuais logs operacionais de envio mantidos na VPS devem ser rotacionados com retenção máxima de 7 dias.
  - **Limitação do provedor SMTP:** registros internos mantidos pelo provedor SMTP externo (fila, histórico de entregas, bounces) seguem a política de retenção do próprio provedor e devem ser conferidos antes da contratação/ativação.

## 5. Backup, expiração (30 dias) e reaplicação de exclusões

Use [scripts/operacao/gerenciar_backups.py](../scripts/operacao/gerenciar_backups.py) com armazenamento protegido (`chmod 700` no diretório e `chmod 600` nos arquivos `.dump` e no registro de exclusões):

1. **Backup diário e expiração automática (30 dias):**
   - Gerar `pg_dump -Fc`, validar o arquivo com `pg_restore --list`, enviar cópia cifrada para armazenamento externo de acesso restrito e executar:
     `python3 scripts/operacao/gerenciar_backups.py expirar --diretorio /var/backups/protagoniza --retencao-dias 30`
2. **Registro mínimo e automático de exclusões (`vps-privacy-ledger`):**
   - Em produção (`compose.vps.yaml`), `POST /api/v1/account/deletion` alimenta **automaticamente** o arquivo `/var/lib/protagoniza/exclusoes.jsonl` (montado no volume separado `vps-privacy-ledger`, fora de `vps-postgres-data`) antes do commit transacional (`beforeCommit`), gravando apenas `user_id` e timestamp UTC com permissão `0600` (sem nome ou e-mail). Se a gravação falhar, a transação sofre rollback, preservando a consistência.
   - Por residir em volume separado, o registro sobrevive à restauração de backups do PostgreSQL.
3. **Restauração segura (sem ressuscitar contas excluídas):**
   - Manter a aplicação **indisponível/parada** (`docker compose stop backend frontend`), restaurar o `.dump` em banco isolado ou no PostgreSQL de destino, conferir integridade e executar o SQL transacional de reaplicação antes de religar os serviços:
     `python3 scripts/operacao/gerenciar_backups.py sql-reaplicacao --registro /var/lib/protagoniza/exclusoes.jsonl`
   - Somente após confirmar a reaplicação das exclusões religar `backend` e `frontend`.

## 6. Verificações de saúde, atualizações e rollback

- **Healthchecks:** `GET http://127.0.0.1:8088/healthz` (Nginx, `200 ok`), `GET /api/v1/status` (`{"status":"UP"}`) e `/actuator/health` apenas dentro da rede Docker (Nginx responde `404` externamente).
- **Atualizações:** gerar backup verificado (`pg_dump -Fc`) antes de subir nova versão, executar `docker compose -f compose.vps.yaml --env-file .env.vps up -d --build --wait` e verificar `/healthz` e `/api/v1/status`.
- **Rollback:** em alterações de esquema destrutivas (como `V11`), o rollback exige restaurar o backup pré-atualização (reaplicando exclusões registradas) junto com a imagem/versão anterior da aplicação.

## 7. Ativação futura da API Jooble

Mantenha `PROTAGONIZA_JOOBLE_ENABLED=false` até obter a chave oficial. Ao ativar, siga [integracao-jooble.md](integracao-jooble.md), inserindo `JOOBLE_API_KEY` exclusivamente no `.env.vps` fora do Git.
