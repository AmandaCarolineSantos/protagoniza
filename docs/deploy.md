# Manual de produção e operação (VPS)

Este documento descreve a arquitetura e os procedimentos operacionais do ambiente de produção do **Protagoniza**, publicado em **[https://protagoniza.duckdns.org](https://protagoniza.duckdns.org)** (versão funcional `a635b6f`, migrations Flyway `V1`–`V22`, cadastro público ativo, API Jooble Brasil ativa e backup externo criptografado ativo).

## 1. Requisitos mínimos e recomendados da VPS

- **SO e ambiente real de referência:** HostGator, Ubuntu 22.04 LTS, usuário `deploy`, diretório `/home/deploy/protagoniza`, 1 vCPU, 2 GB RAM + 2 GB swap, Docker Engine e Docker Compose v2, URL HTTPS `https://protagoniza.duckdns.org`.
- **Padrão de comando na VPS:** `sudo docker compose -f compose.vps.yaml --env-file .env.vps <subcomando>`.
- **Recomendado (maior margem operacional):** 2 vCPU, 4 GB de RAM e 30 GB SSD.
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
- **Publicação sem compra de domínio:** é viável apenas se houver uma **URL HTTPS adequada** apontando para `127.0.0.1:8088`. Opções concretas (todas exigem avaliação de termos e disponibilidade antes do uso):
  1. **Subdomínio gratuito com DNS dinâmico + Caddy/Certbot (Let's Encrypt):** por exemplo, DuckDNS (`*.duckdns.org`) ou serviços equivalentes apontando para o IPv4 da VPS, com Caddy no host gerando e renovando certificado TLS automaticamente nas portas `80/443`.
  2. **Subdomínio reverso ou hostname HTTPS fornecido pelo provedor da VPS:** quando o provedor oferece um FQDN público com apontamento para o IP da máquina, permitindo emissão de certificado Let's Encrypt via Caddy/Nginx no host.
  3. **Túnel HTTPS gerenciado (ex.: Cloudflare Tunnel rápido / Tailscale Funnel):** expõe `127.0.0.1:8088` sobre HTTPS sem abrir portas `80/443` no firewall; útil para validação restrita ou demonstração, observando limites de URL temporária ou requisitos de conta do provedor.
- **Condição obrigatória:** não abrir o cadastro ao público em HTTP simples nem por IP puro sem TLS. Na borda HTTPS (Caddy, Nginx no host ou proxy gerenciado):
  - Encerrar TLS 1.2+ com certificado válido e redirecionar HTTP → HTTPS.
  - Encaminhar `X-Forwarded-For` / `X-Real-IP` somente a partir do proxy confiável e configurar `set_real_ip_from` no Nginx se o proxy estiver na frente, para que `limit_req` aplique cotas por cliente real.
  - Configurar `Strict-Transport-Security` (HSTS) após confirmar o HTTPS.

## 3. Variáveis de ambiente (`.env.vps`, fora do Git)

Baseie-se em [.env.vps.example](../.env.vps.example) com permissão `chmod 600 .env.vps`. Gere cada segredo diretamente na VPS (nunca reutilize senhas locais nem inclua valores reais no Git):

```bash
# Senhas fortes para POSTGRES_ADMIN_PASSWORD e APP_DB_PASSWORD (executar duas vezes)
openssl rand -base64 24 | tr -dc 'A-Za-z0-9' | head -c 28; echo

# Chave HMAC-SHA256 de 32 bytes em Base64 para JWT_SECRET_BASE64
openssl rand -base64 32
```

| Variável | Finalidade | Padrão / Observação |
| --- | --- | --- |
| `POSTGRES_ADMIN_PASSWORD` | Senha do superusuário `postgres` | Obrigatória, forte, exclusiva do ambiente |
| `APP_DB_PASSWORD` | Senha do usuário de aplicação `protagoniza` (`infra/postgres/init-role.sh`) | Obrigatória, diferente da senha admin |
| `JWT_SECRET_BASE64` | Chave HMAC de 32 bytes em Base64 | Obrigatória, exclusiva do ambiente |
| `HTTP_PORT` | Porta loopback do frontend Nginx | `8088` |
| `PROTAGONIZA_CURRICULO_LIMITE` / `PROTAGONIZA_CURRICULO_JANELA_SEGUNDOS` | Limite de análise de PDF por conta | `5` tentativas / `60` s |
| `PROTAGONIZA_NGINX_UPLOAD_RATE` | Limite de upload por IP no Nginx | `30r/m` (aplicado no build da imagem) |
| `PROTAGONIZA_NGINX_TRUSTED_PROXY` | IP `/32` exato do gateway da rede Docker confiável para `set_real_ip_from` no Nginx (ex.: `172.19.0.1/32` na VPS) | `127.0.0.1/32` (padrão local) |
| `PROTAGONIZA_PRIVACIDADE_REGISTRO_EXCLUSOES` | Caminho do registro mínimo de exclusões no container `backend` | `/var/lib/protagoniza/exclusoes.jsonl` (volume `vps-privacy-ledger`) |
| `PROTAGONIZA_SESSAO_COOKIE_SEGURO` / `PROTAGONIZA_SESSAO_COOKIE_SAMESITE` / `PROTAGONIZA_SESSAO_DURACAO_HORAS` / `PROTAGONIZA_SESSAO_ORIGEM` | Política do cookie `HttpOnly` de refresh token rotativo (`V16`) | `true` / `Strict` / `24` / vazio (ou `https://<subdominio>`); ver [correcao-sessao-e-questionario.md](correcao-sessao-e-questionario.md) |
| `PROTAGONIZA_RECUPERACAO_ATIVA`, `PROTAGONIZA_RECUPERACAO_ORIGEM`, `PROTAGONIZA_RECUPERACAO_REMETENTE`, `SPRING_MAIL_*` | Recuperação de senha por SMTP STARTTLS (ativa em produção via Gmail SMTP) | `true` em produção (`false` nos testes sem Mailpit) |
| `PROTAGONIZA_JOOBLE_ENABLED`, `JOOBLE_API_KEY`, `PROTAGONIZA_JOOBLE_CONNECT_TIMEOUT_MS`, `PROTAGONIZA_JOOBLE_READ_TIMEOUT_MS`, `PROTAGONIZA_JOOBLE_LIMITE_DIARIO_GLOBAL`, `PROTAGONIZA_JOOBLE_LIMITE_DIARIO_CONTA` | Integração REST Jooble Brasil e controle de cota persistente (`V22`) | Ativa em produção (`true`, timeouts `3000`/`10000` ms, limites `100` global / `10` por conta/dia); desativada (`false`) nos ambientes de teste (ver [integracao-jooble.md](integracao-jooble.md)) |

## 4. PostgreSQL, SMTP e retenção de dados

- **PostgreSQL:** roda em rede interna (`internal: true`), sem porta publicada no host, com `log_error_verbosity=terse` e `logServerErrorDetail=false` no pgJDBC para não vazar valores de parâmetros em logs.
- **Actuator:** `/actuator/health` permanece acessível apenas na rede interna Docker para o healthcheck do container; o Nginx responde `404` externamente.
- **Logs do Nginx (retenção de 30 dias):** o container escreve em `stdout` com rotação local (`max-size: 10m`, `max-file: 3`). Ao coletar logs em arquivo na VPS (`/var/log/protagoniza/nginx/*.log`), instale [infra/nginx/logrotate-protagoniza.conf](../infra/nginx/logrotate-protagoniza.conf) em `/etc/logrotate.d/protagoniza-nginx` (`daily`, `rotate 30`, `maxage 30`). Antes da abertura ao público, revisar a aplicabilidade de obrigações legais de retenção de registros de acesso.
- **E-mails e provedor SMTP (retenção de 7 dias sob controle do projeto):**
  - A aplicação não armazena conteúdo de e-mails enviados no banco; mantém apenas `password_resets` (hash do token temporário de 30 min, consumido na redefinição).
  - Eventuais logs operacionais de envio mantidos na VPS devem ser rotacionados com retenção máxima de 7 dias.
  - **Limitação do provedor SMTP:** registros internos mantidos pelo provedor SMTP externo (fila, histórico de entregas, bounces) seguem a política de retenção do próprio provedor e devem ser conferidos antes da contratação/ativação.

## 5. Backup, expiração (30 dias) e reaplicação de exclusões

Em produção, a rotina diária executa às `03:15` via [scripts/operacao/backup_externo_criptografado.sh](../scripts/operacao/backup_externo_criptografado.sh) (com `flock`, criptografia `AES-256-CBC` + `HMAC-SHA256` antes da saída da VPS e envio via `rclone` para `gdrive-protagoniza:backups-protagoniza`). Veja o procedimento completo de recuperação e verificação HMAC em [backup-externo-criptografado.md](backup-externo-criptografado.md).

- **Retenção efetiva:** arquivos automáticos (`protagoniza_auto_*` e `exclusoes_auto_*`) expiram automaticamente após **30 dias** tanto em `/var/backups/protagoniza` quanto no Google Drive. Eventuais backups manuais pré-deploy (`protagoniza_pre_*`, `exclusoes_pre_*`) não são removidos pelo cron e devem ser revisados e descartados manualmente após confirmação da estabilidade.
- **Registro mínimo e automático de exclusões (`vps-privacy-ledger`):** `POST /api/v1/account/deletion` alimenta automaticamente `/var/lib/protagoniza/exclusoes.jsonl` (volume `vps-privacy-ledger`) antes do commit transacional (`beforeCommit`), gravando apenas `user_id` e timestamp UTC (`0600`).
- **Restauração segura:** manter `backend` e `frontend` parados, validar `SHA-256` e `HMAC-SHA256` antes da descriptografia, restaurar o `.dump` em PostgreSQL 17, reaplicar exclusões via `python3 scripts/operacao/gerenciar_backups.py sql-reaplicacao --registro <exclusoes_consolidado.jsonl>` e somente então religar os serviços.

## 6. Verificações de saúde, atualizações e rollback

- **Healthchecks e reinício automático:** os três serviços usam `restart: unless-stopped` e healthchecks explícitos (`pg_isready` no PostgreSQL, `/actuator/health` interno no backend e `/healthz` no Nginx).
- **Verificações rápidas:** `GET http://127.0.0.1:8088/healthz` (Nginx, `200 ok`), `GET /api/v1/status` (`{"status":"UP"}`) e `/actuator/health` respondendo `404` pela borda pública.
- **Atualizações:** gerar backup verificado (`pg_dump -Fc`) antes de subir nova versão, executar `docker compose -f compose.vps.yaml --env-file .env.vps up -d --build --wait` e verificar `/healthz` e `/api/v1/status`.
- **Rollback:** em alterações de esquema destrutivas (como `V11`), o rollback exige restaurar o backup pré-atualização (reaplicando exclusões registradas) junto com a imagem/versão anterior da aplicação.

## 7. Operação da API Jooble em produção

A integração REST da Jooble Brasil está **ativa em produção** com a chave armazenada exclusivamente em `.env.vps` (`chmod 600`, fora do Git), protegida por cota diária persistente em PostgreSQL (`V22`: `100` consultas globais/dia e `10`/conta/dia, reset UTC), timeouts de `3 s` (conexão) e `10 s` (leitura), zero retries automáticos e bloqueio de buscas simultâneas por conta (`HTTP 429`).

- Nos ambientes locais e de testes automatizados (Maven, Angular e Playwright), mantenha `PROTAGONIZA_JOOBLE_ENABLED=false` e utilize respostas simuladas para não consumir a cota compartilhada de produção.
- Os logs do container `backend` não expõem `JOOBLE_API_KEY`, termos pesquisados nem dados pessoais.

## 8. Auditoria semanal do catálogo de cursos (somente leitura)

A rotina semanal executa todos os **domingos às `04:00`** (horário da VPS) em modo estritamente somente leitura via `cron` do usuário `deploy`, sem jamais alterar ou remover cursos do banco de dados:

- **Diretório protegido dos relatórios:** `/var/backups/protagoniza/auditoria-catalogo` (`chmod 700`, arquivos `chmod 600`, retenção de 90 dias).
- **Comando agendado (`crontab -l`):**
  ```bash
  0 4 * * 0 mkdir -p /var/backups/protagoniza/auditoria-catalogo && chmod 700 /var/backups/protagoniza/auditoria-catalogo && /usr/bin/python3 /home/deploy/protagoniza/scripts/operacao/auditar_catalogo_cursos.py --container-postgres protagoniza-vps-postgres-1 --janela-dias 30 --max-dias-verificacao 90 --saida "/var/backups/protagoniza/auditoria-catalogo/auditoria_$(date +\%Y-\%m-\%d).md" && chmod 600 /var/backups/protagoniza/auditoria-catalogo/auditoria_*.md && find /var/backups/protagoniza/auditoria-catalogo -name "auditoria_*.md" -mtime +90 -delete >> /var/backups/protagoniza/auditoria-catalogo/auditoria.log 2>&1
  ```
- **Como consultar os relatórios na VPS:**
  ```bash
  # Listar relatórios gerados (do mais recente ao mais antigo)
  ls -lt /var/backups/protagoniza/auditoria-catalogo/

  # Ler o relatório mais recente
  cat "$(ls -t /var/backups/protagoniza/auditoria-catalogo/auditoria_*.md | head -n 1)"
  ```
- Os relatórios consolidam ofertas próximas do vencimento (30 dias), ofertas com inscrições encerradas, competências sem oferta disponível e ofertas pendentes de nova verificação (`last_verified_at`), servindo de insumo para decisões manuais e migrations incrementais futuras.
