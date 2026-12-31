# Ajustes de segurança e privacidade

## Banco de dados e backup

A `V11__remove_profile_age.sql` elimina a coluna `professional_profiles.age` e todos os valores anteriormente armazenados nela. A operação é irreversível no banco ativo. Perfis, históricos e outros campos são preservados. O tempo de afastamento continua opcional. `NULL` representa ausência de informação e `0` um valor informado. Nenhum dos dois é usado para excluir vagas.

A `V12__protect_account_and_resume_data.sql` declara a exclusão em cascata para dados vinculados à conta e cria as tabelas de revogação e limitação de currículos. Não muda as migrations V1 a V10 nem as ofertas, profissões, competências e perguntas do catálogo compartilhado.

Antes de atualizar um banco com dados existentes, mantenha o backend em manutenção, gere um `pg_dump` em formato personalizado, proteja o arquivo e confira se `pg_restore --list` consegue lê-lo. Restaure em um **banco vazio e isolado**, confirme as contagens e a integridade dos dados que precisam ser preservados, aplique V11 e V12 na cópia e valide o catálogo e os fluxos. Só então agende a atualização do banco ativo. Evite aplicar `--clean` em um banco com dados reais. A recuperação para o estado anterior à V11 exige a cópia feita antes da alteração e a versão anterior da aplicação. Se houver escritas depois do backup, a retomada exige reconciliação dessas alterações. [pg_dump](https://www.postgresql.org/docs/17/app-pgdump.html) · [pg_restore](https://www.postgresql.org/docs/17/app-pgrestore.html)

O teste automatizado de migração parte da V10 com perfil fictício que contém idade preenchida e confirma que os outros dados sobrevivem à atualização. A validação Docker também exercita `pg_dump -Fc` e `pg_restore` em banco descartável. Esses ensaios não alteram a base existente de desenvolvimento.

## Conta e sessões

- **Política de senhas (cadastro e redefinição):** novas senhas devem ter entre **12 e 128 caracteres** (contados por code points após normalização Unicode NFC), com validação idêntica no frontend Angular e no backend Spring Boot (`ServicoConta.validarNovaSenha`) e mensagem padrão `"Use entre 12 e 128 caracteres."`. A regra não é aplicada ao login nem à confirmação de exclusão de conta, garantindo compatibilidade contínua com todas as contas existentes (armazenadas exclusivamente com hash `PBKDF2-HMAC-SHA256`). Não há fluxo separado de alteração de senha dentro do perfil.
- `POST /api/v1/auth/register` responde `202` com a mesma mensagem para cadastro novo ou e-mail já cadastrado. Em ambos os casos válidos a senha é normalizada e processada pelo mesmo codificador. A restrição de unicidade e `ON CONFLICT DO NOTHING` resolvem pedidos concorrentes sem substituir o perfil ou a senha existente. A diferença residual de escrita no banco impede prometer tempos indistinguíveis. Entrar e recuperar senha continuam disponíveis.
- `POST /api/v1/account/logout` grava um resumo SHA-256 do JWT da sessão atual e sua expiração, com a mesma tolerância de relógio da validação, além de revogar a família do refresh token (`auth_sessions`, `V16`) e limpar o cookie `HttpOnly`. O PostgreSQL preserva a revogação após reinícios. A limpeza roda periodicamente. A redefinição de senha incrementa `password_version` e revoga todas as sessões de refresh da conta. [OWASP REST Security](https://cheatsheetseries.owasp.org/cheatsheets/REST_Security_Cheat_Sheet.html)
- `POST /api/v1/account/deletion` exige JWT válido, confirmação explícita e senha atual. O JWT determina a conta. A operação transacional elimina experiência, competências pessoais, perfil, progresso/respostas/resultados do questionário vocacional (`V15`), sessões de refresh (`V16`), formação/certificações/idiomas/configuração de currículo (`V18`), cursos selecionados e status do plano de estudos (`V23`), planos, metas, progresso, tokens de recuperação e metadados de revogação e de limite. O login e todos os tokens da conta deixam de funcionar porque a conta deixa de existir. O catálogo compartilhado permanece disponível.

## Currículos

A validação exige extensão `.pdf`, conteúdo válido e até 2 MiB. O parser limita páginas, texto extraído e espaço temporário. O backend fecha explicitamente o armazenamento de trabalho, o leitor e o documento, inclusive se o carregamento falhar. Desativa os logs do PDFBox porque seus diagnósticos podem incluir trechos da estrutura do arquivo. A interface libera a seleção local depois do envio. O PDF original e seu texto não são persistidos nem enviados a serviços externos. Permanecem no perfil apenas as competências e experiências salvas pela usuária.

| Limite | Padrão | Configuração |
| --- | --- | --- |
| Por conta autenticada | 5 tentativas em janela de 60 segundos a partir do primeiro envio, incluindo arquivos inválidos | `PROTAGONIZA_CURRICULO_LIMITE` e `PROTAGONIZA_CURRICULO_JANELA_SEGUNDOS` |
| Por IP observado pelo Nginx | 30 requisições por minuto, com rajada de até 10 | `PROTAGONIZA_NGINX_UPLOAD_RATE`, aplicado ao reconstruir a imagem do frontend |

Cinco tentativas permitem corrigir escolhas de arquivo sem liberar processamento contínuo para uma mesma conta. O limite mais alto na borda dá margem para usuárias que compartilham IP. A trava de conta roda após a autenticação e antes da leitura multipart. O limite retorna `429` e a interface orienta a aguardar. O Nginx utiliza `set_real_ip_from ${PROTAGONIZA_NGINX_TRUSTED_PROXY}` (restrito ao IP `/32` do gateway do proxy Caddy em produção), `real_ip_header X-Forwarded-For` e `real_ip_recursive on` para isolar contadores por IP real do cliente sem confiar em toda a faixa privada Docker. No backend, `ControladorConta.chaveCliente` utiliza `X-Real-IP` ou o último IP da cadeia e `LimiteRenovacaoSessao` impõe limite rígido de `2.048` entradas em memória.

## Cabeçalhos HTTP, endurecimento de containers e auditoria

- **Cabeçalhos HTTP:** `Content-Security-Policy` (`script-src 'self'`, `object-src 'none'`, `frame-ancestors 'none'`, `style-src 'self' 'unsafe-inline'` pelos estilos encapsulados do Angular), `Permissions-Policy`, `Cross-Origin-Opener-Policy: same-origin`, `Cross-Origin-Resource-Policy: same-origin`, `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: strict-origin-when-cross-origin` e `Strict-Transport-Security: max-age=31536000` preparado em [infra/caddy/Caddyfile](../infra/caddy/Caddyfile).
- **Endurecimento Docker:** `no-new-privileges:true` em todos os serviços, `cap_drop: [ALL]` e `read_only: true` com `tmpfs` (`noexec,nosuid`) em `backend` e `frontend`, `USER` não-root explícito (`10001:10001` e `101:101`) e atualização de pacotes Alpine (`apk upgrade --no-cache`) nas imagens.
- **Política de comunicação responsável e auditoria:** consulte [SECURITY.md](../SECURITY.md) e [auditoria-seguranca.md](auditoria-seguranca.md).

## Aviso, cópias e retenção

A rota pública `/privacidade` apresenta a versão publicada do Aviso de Privacidade, identificando publicamente a responsável pelo tratamento (**Amanda Sá**, sem exposição de CPF, endereço residencial ou telefone pessoal) e o canal oficial de atendimento (`protagoniza.carreiras@gmail.com`). O texto descreve os dados coletados e suas finalidades (incluindo respostas/resultados vocacionais, hashes técnicos de sessão e contadores de uso), bases legais de referência na LGPD, processamento e descarte em memória de currículos PDF, exclusão transacional da conta, uso ativo da integração REST da Jooble, plataformas externas e eventual transferência internacional de dados (Jooble e Google — Gmail SMTP e Google Drive criptografado).

A integração REST da Jooble encontra-se **ativa em produção** com controle diário persistente em PostgreSQL (`V22`: `100` consultas globais/dia e `10` por conta/dia, reset UTC), enviando apenas termo/profissão, localização e página — sem dados pessoais cadastrais ou currículo. Os links externos (Indeed, LinkedIn, Jooble e 7 instituições de cursos gratuitos) abrem diretamente os portais de terceiros.

A exclusão de conta atua em operação transacional no banco ativo (incluindo eliminação em cascata do contador individual `jooble_user_daily_usage`, preservando apenas o contador global agregado sem identificação pessoal). Cópias anteriores, logs de acesso e mensagens já entregues ao provedor SMTP não são editados pelo endpoint:

- **Backups automáticos (locais e cópia externa criptografada `AES-256-CBC` + `HMAC-SHA256` no Google Drive via `rclone`):** expiração automática após **30 dias** para arquivos `protagoniza_auto_*` e `exclusoes_auto_*`. Eventuais backups manuais de pré-atualização (`protagoniza_pre_*` / `exclusoes_pre_*`) mantidos em `/var/backups/protagoniza` não são removidos pelo cron e exigem revisão/descarte manual periódico.
- **Logs de acesso e operação:** os containers Docker usam rotação por tamanho (`max-size: 10m`, `max-file: 3`, sem query strings nos logs de acesso do Nginx) e o Caddy registra via `systemd-journald`, com meta operacional de retenção máxima de **30 dias**.
- **Registros de envio de e-mail sob controle do projeto:** retenção máxima de **7 dias**, sem registrar senhas ou links de recuperação; registros no provedor SMTP (Gmail/Google) seguem a política do provedor.
- **Reaplicação de exclusões:** o registro protegido `exclusoes.jsonl` (preservado no volume `vps-privacy-ledger` e nas cópias criptografadas) deve ser reaplicado após qualquer restauração de backup antes da liberação do ambiente.

O documento descreve o funcionamento técnico real na versão publicada em produção (**`cbb1121`**, Flyway `V1`–`V23`, com HTTPS via Caddy, HSTS ativo, SSL Labs `A+`, Mozilla HTTP Observatory `A+` `130/100`, CodeQL `#53050251803` com `0` achados de código e recuperação de senha por SMTP validada em produção) e **não declara conformidade jurídica integral com a LGPD nem ausência absoluta de vulnerabilidades**; recomenda-se validação jurídica formal caso a operação escale além do MVP. [LGPD](https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13709.htm)
