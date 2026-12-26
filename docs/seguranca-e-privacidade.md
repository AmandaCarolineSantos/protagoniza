# Ajustes de segurança e privacidade

## Banco de dados e backup

A `V11__remove_profile_age.sql` elimina a coluna `professional_profiles.age` e todos os valores anteriormente armazenados nela. A operação é irreversível no banco ativo. Perfis, históricos e outros campos são preservados. O tempo de afastamento continua opcional. `NULL` representa ausência de informação e `0` um valor informado. Nenhum dos dois é usado para excluir vagas.

A `V12__protect_account_and_resume_data.sql` declara a exclusão em cascata para dados vinculados à conta e cria as tabelas de revogação e limitação de currículos. Não muda as migrations V1 a V10 nem as ofertas, profissões, competências e perguntas do catálogo compartilhado.

Antes de atualizar um banco com dados existentes, mantenha o backend em manutenção, gere um `pg_dump` em formato personalizado, proteja o arquivo e confira se `pg_restore --list` consegue lê-lo. Restaure em um **banco vazio e isolado**, confirme as contagens e a integridade dos dados que precisam ser preservados, aplique V11 e V12 na cópia e valide o catálogo e os fluxos. Só então agende a atualização do banco ativo. Evite aplicar `--clean` em um banco com dados reais. A recuperação para o estado anterior à V11 exige a cópia feita antes da alteração e a versão anterior da aplicação. Se houver escritas depois do backup, a retomada exige reconciliação dessas alterações. [pg_dump](https://www.postgresql.org/docs/17/app-pgdump.html) · [pg_restore](https://www.postgresql.org/docs/17/app-pgrestore.html)

O teste automatizado de migração parte da V10 com perfil fictício que contém idade preenchida e confirma que os outros dados sobrevivem à atualização. A validação Docker também exercita `pg_dump -Fc` e `pg_restore` em banco descartável. Esses ensaios não alteram a base existente de desenvolvimento.

## Conta e sessões

- `POST /api/v1/auth/register` responde `202` com a mesma mensagem para cadastro novo ou e-mail já cadastrado. Em ambos os casos válidos a senha é normalizada e processada pelo mesmo codificador. A restrição de unicidade e `ON CONFLICT DO NOTHING` resolvem pedidos concorrentes sem substituir o perfil ou a senha existente. A diferença residual de escrita no banco impede prometer tempos indistinguíveis. Entrar e recuperar senha continuam disponíveis.
- `POST /api/v1/account/logout` grava um resumo SHA-256 do JWT da sessão atual e sua expiração, com a mesma tolerância de relógio da validação, além de revogar a família do refresh token (`auth_sessions`, `V16`) e limpar o cookie `HttpOnly`. O PostgreSQL preserva a revogação após reinícios. A limpeza roda periodicamente. A redefinição de senha incrementa `password_version` e revoga todas as sessões de refresh da conta. [OWASP REST Security](https://cheatsheetseries.owasp.org/cheatsheets/REST_Security_Cheat_Sheet.html)
- `POST /api/v1/account/deletion` exige JWT válido, confirmação explícita e senha atual. O JWT determina a conta. A operação transacional elimina experiência, competências pessoais, perfil, progresso/respostas/resultados do questionário vocacional (`V15`), sessões de refresh (`V16`), planos, metas, progresso, tokens de recuperação e metadados de revogação e de limite. O login e todos os tokens da conta deixam de funcionar porque a conta deixa de existir. O catálogo compartilhado permanece disponível.

## Currículos

A validação exige extensão `.pdf`, conteúdo válido e até 2 MiB. O parser limita páginas, texto extraído e espaço temporário. O backend fecha explicitamente o armazenamento de trabalho, o leitor e o documento, inclusive se o carregamento falhar. Desativa os logs do PDFBox porque seus diagnósticos podem incluir trechos da estrutura do arquivo. A interface libera a seleção local depois do envio. O PDF original e seu texto não são persistidos nem enviados a serviços externos. Permanecem no perfil apenas as competências e experiências salvas pela usuária.

| Limite | Padrão | Configuração |
| --- | --- | --- |
| Por conta autenticada | 5 tentativas em janela de 60 segundos a partir do primeiro envio, incluindo arquivos inválidos | `PROTAGONIZA_CURRICULO_LIMITE` e `PROTAGONIZA_CURRICULO_JANELA_SEGUNDOS` |
| Por IP observado pelo Nginx | 30 requisições por minuto, com rajada de até 10 | `PROTAGONIZA_NGINX_UPLOAD_RATE`, aplicado ao reconstruir a imagem do frontend |

Cinco tentativas permitem corrigir escolhas de arquivo sem liberar processamento contínuo para uma mesma conta. O limite mais alto na borda dá margem para usuárias que compartilham IP. A trava de conta roda após a autenticação e antes da leitura multipart. O limite retorna `429` e a interface orienta a aguardar. O Nginx usa o endereço observado na conexão. Em produção com proxy reverso, valide a cadeia de confiança e aceite o IP encaminhado somente de proxies conhecidos. Sem essa configuração, clientes encaminhados pelo mesmo proxy podem compartilhar a cota.

## Aviso, cópias e retenção

A rota pública `/privacidade` contém o texto atualizado com a responsável pelo tratamento (Amanda Caroline Sá da Silva Santos) e o canal oficial de atendimento (`protagoniza.carreiras@gmail.com`). Ela descreve dados e finalidades (incluindo respostas/resultados vocacionais e hashes técnicos de sessão), tratamento de currículos, exclusão de conta e o encaminhamento a cursos e portais de emprego. A Jooble permanece desativada. Se ativada, sua API recebe profissão, localização e paginação. O portal público de buscas recebe o termo e a localização apenas quando a usuária abre o link.

A exclusão atua no banco ativo. Cópias anteriores, logs de acesso e mensagens já entregues ao provedor SMTP não são editados pelo endpoint. Antes da publicação, a participante deve validar o responsável pelo tratamento, o canal de atendimento, as finalidades e bases aplicáveis, a duração da retenção de backups, logs e e-mails e o procedimento para reaplicar exclusões antes de reabrir uma cópia restaurada. O procedimento deve prever restrição de acesso e descarte das cópias vencidas. A página permanece identificada como versão para revisão. [LGPD](https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13709.htm)
