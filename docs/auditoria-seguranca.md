# Auditoria e Endurecimento de Segurança — Protagoniza

Este documento resume a arquitetura de segurança, as ferramentas utilizadas, os controles implementados, a estratégia de manutenção de dependências e as limitações conhecidas do **Protagoniza** na versão endurecida em produção (`21719b9`), tendo o **OWASP Top 10** e o **OWASP ASVS** como referências técnicas.

> **Transparência:** os controles documentados refletem melhorias técnicas verificadas em ambiente isolado e revisão de código; **não constituem certificação OWASP, conformidade jurídica integral com a LGPD nem garantia de ausência absoluta de vulnerabilidades**. Relatórios técnicos detalhados de varredura permanecem em armazenamento privado fora do repositório público.

---

## 1. Arquitetura de segurança em camadas

```text
Internet (HTTPS / TLS 1.2+ Let's Encrypt)
  ↓
Caddy (borda HTTPS, HSTS max-age=31536000, remoção do cabeçalho Server)
  ↓ 127.0.0.1:8088 (loopback)
Nginx não privilegiado (UID 101, read-only + tmpfs, cap_drop ALL, CSP, Permissions-Policy,
                        COOP/CORP, X-Frame-Options DENY, nosniff, rate limit por IP confiável,
                        bloqueio /actuator -> 404)
  ↓ rede interna Docker (application)
Spring Boot / Java 21 (UID 10001, read-only + tmpfs, cap_drop ALL, JWT 15 min em memória,
                       refresh token rotativo HttpOnly/SameSite=Strict, proteção CSRF por
                       cabeçalho + Sec-Fetch-Site + Origin/Referer, limite de memória em rate limit,
                       PDFBox limitado, 100% SQL parametrizado)
  ↓ rede interna Docker isolada (database, internal: true)
PostgreSQL 17 (sem porta exposta no host, no-new-privileges, Flyway V1–V22)
```

---

## 2. Controles implementados e endurecidos

- **Imagens Docker e containers:** atualização de pacotes Alpine (`apk upgrade --no-cache`) nos `Dockerfile`s de `backend` (`eclipse-temurin:21-jre-alpine`) e `frontend` (`nginxinc/nginx-unprivileged:alpine`), `USER` não-root explícito (`10001:10001` e `101:101`), `HEALTHCHECK`, `security_opt: [no-new-privileges:true]` em todos os serviços, além de `cap_drop: [ALL]` e `read_only: true` com `tmpfs` restrito (`noexec,nosuid`) em `backend` e `frontend`, preservando integralmente a inicialização e persistência do PostgreSQL.
- **Confiança entre proxies e rate limiting:** `frontend/nginx.conf` utiliza `set_real_ip_from ${PROTAGONIZA_NGINX_TRUSTED_PROXY}` (configurado em produção para o IP `/32` exato do gateway da rede Docker usada pelo Caddy, sem confiar em toda a faixa privada `/12`), preserva `X-Forwarded-Proto` via `map`, encaminha apenas o IP verificado em `X-Real-IP`/`X-Forwarded-For` e desduplica cabeçalhos HTTP. No backend, `ControladorConta.chaveCliente` utiliza `X-Real-IP` ou o último IP da cadeia (nunca o primeiro fornecido pelo cliente) e `LimiteRenovacaoSessao` impõe teto estrito de `2.048` entradas em memória.
- **Cabeçalhos HTTP de segurança:**
  - `Content-Security-Policy`: `default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; font-src 'self'; connect-src 'self'; object-src 'none'; base-uri 'self'; frame-ancestors 'none'; form-action 'self'` *(exceção `style-src 'unsafe-inline'` justificada pelos estilos encapsulados gerados em tempo de execução pelo Angular; `script-src 'self'` sem `unsafe-inline` nem `unsafe-eval`)*.
  - `Permissions-Policy`: `camera=(), microphone=(), geolocation=(), payment=(), usb=()`.
  - `Cross-Origin-Opener-Policy: same-origin` e `Cross-Origin-Resource-Policy: same-origin`.
  - `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: strict-origin-when-cross-origin` e `Cache-Control: no-store` na API.
  - `Strict-Transport-Security: max-age=31536000` ativo em produção via [infra/caddy/Caddyfile](../infra/caddy/Caddyfile) (sem `includeSubDomains` nem `preload` para preservar o subdomínio DuckDNS e a renovação automática de TLS).
- **Automação contínua (CI):** workflows configurados em `.github/workflows/codeql.yml` (CodeQL para Java e JavaScript/TypeScript com permissões mínimas) e `.github/dependabot.yml` (atualizações semanais de Maven, npm, Docker e GitHub Actions).

---

## 3. Ferramentas utilizadas na validação

| Ferramenta | Escopo | Execução |
| --- | --- | --- |
| **Gitleaks** | Histórico Git e working tree | `0` vazamentos detectados |
| **OSV-Scanner** | `backend/pom.xml` e `frontend/package-lock.json` | `0` em Java; alertas `npm` restritos a `devDependencies` de build |
| **`npm audit --omit=dev`** | Dependências de runtime Angular | `0` vulnerabilidades em runtime |
| **Trivy (`config` + `image`)** | `Dockerfile`s e imagens `backend` (OS + JAR), `frontend` e `postgres:17-alpine` | `0` misconfigurations nos `Dockerfile`s; `0` CVEs no `backend` (OS + JAR) e `0` CVEs no `frontend`; `0` críticas / `3` altas / `6` médias residuais em pacotes SO de `postgres:17-alpine` (mitigado por isolamento em rede `internal: true`) |
| **OWASP ZAP (Baseline + Active Scan controlado)** | Ambiente Docker isolado (`http://127.0.0.1:18090`, dados fictícios, Jooble/SMTP desativados) | `Baseline: 64 PASS, 4 WARN, 0 FAIL`; `Active Scan: 140 PASS, 3 WARN, 0 FAIL` |
| **SSL Labs & Mozilla HTTP Observatory** | Inspeção passiva em produção (`https://protagoniza.duckdns.org`, `2026-12-31`) | **SSL Labs: `A+`** (`hasWarnings: false`, evolução de `A` → `A+`); **Mozilla HTTP Observatory: `A+` (`130/100`, `12/12` testes aprovados, `0` falhas)** (evolução de `C — 55/100` → `A+`) |
| **CodeQL** | GitHub Actions (`.github/workflows/codeql.yml`) | **Aprovado** (`java-kotlin` e `javascript-typescript`, execução `#53027816754`) |

---

## 4. Política de atualização de dependências e periodicidade recomendada

- **Dependências de produção (Java/Spring Boot, Angular runtime, imagens base Docker):** atualizar com prioridade em janelas controladas, sempre validando `mvnw clean verify`, `ng test`, `ng build`, `validar_composicao.py`, `Trivy` e `Playwright` antes da publicação.
- **Dependências de desenvolvimento (`devDependencies` npm):** acompanhar via Dependabot sem aplicar `npm audit fix --force` indiscriminadamente quando exigir quebra de versão major (ex.: Angular `21 -> 22`).
- **Periodicidade sugerida:**
  - **Semanal (automática):** CodeQL (GitHub Actions), Dependabot e auditoria somente leitura do catálogo de cursos na VPS.
  - **Mensal ou pré-deploy:** reconstrução de imagens com `--pull`, varredura Trivy/OSV/Gitleaks e revisão dos backups criptografados.
  - **Semestral ou após mudanças relevantes de autenticação/infraestrutura:** nova rodada completa OWASP ZAP em ambiente isolado e conferência SSL Labs / Mozilla HTTP Observatory.

---

## 5. Comunicação responsável e limitações conhecidas

- **Canal oficial:** consulte [SECURITY.md](../SECURITY.md) (`Amanda Sá` — [protagoniza.carreiras@gmail.com](mailto:protagoniza.carreiras@gmail.com)).
- **Limitações conhecidas:**
  - `style-src 'unsafe-inline'` permanece necessário no CSP devido aos estilos encapsulados do Angular sem SSR/nonce dinâmico.
  - Alertas residuais em `devDependencies` de build (`@angular/cli` / `@angular/build` 21.x) aguardam migração planejada de versão major (zero exposição em runtime).
  - Pacotes SO residuais na imagem oficial `postgres:17-alpine` (ex.: `busybox`/`ssl_client`) dependem da atualização oficial da imagem pela comunidade PostgreSQL e são mitigados pelo isolamento total na rede `database` (`internal: true`, sem acesso à internet).
