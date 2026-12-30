# Integração de oportunidades com a Jooble

## Busca em portais de emprego

Em **Oportunidades de emprego**, a profissão desejada do perfil aparece como sugestão. A usuária pode editar esse termo ou escrever outro, mesmo sem um objetivo cadastrado. A cidade ou região é opcional para os três portais. A tela monta os links localmente e envia apenas o termo e a localização preenchida ao portal escolhido, quando a usuária abre o link. A consulta e a candidatura acontecem no site externo.

| Portal | Endereço público | Termo | Localização |
| --- | --- | --- | --- |
| Indeed | `https://br.indeed.com/jobs` | `q` | `l` |
| LinkedIn | `https://www.linkedin.com/jobs/search/` | `keywords` | `location` |
| Jooble | `https://br.jooble.org/SearchResult` | `ukw` | `rgns` |

Os links usam HTTPS, domínios fixos e parâmetros codificados. Abrem em nova aba e continuam disponíveis quando a API da Jooble está desativada. A busca pública segue as regras de cada portal, que pode redirecionar ou pedir login. [Exemplo do Indeed Brasil](https://br.indeed.com/jobs?l=S%C3%A3o+Paulo%2C+SP&q=analista+de+dados) · [Busca pública do LinkedIn](https://www.linkedin.com/jobs/search/?keywords=Analista%20de%20Dados&location=S%C3%A3o%20Paulo) · [Ajuda da Jooble](https://help.jooble.org/pt-PT/support/solutions/articles/60000035074-como-%C3%A9-que-o-jooble-me-pode-ajudar-a-encontrar-um-emprego-)

## Consulta REST da Jooble

O Angular consulta `GET /api/v1/opportunities?location=...&page=1` (com parâmetro opcional `keywords` quando a usuária informa um termo diferente da profissão do perfil). A rota exige autenticação e encaminha ao provedor somente o termo/profissão, a localização informada, a página e o tamanho da página (20), sem nome, e-mail, currículo ou tempo de afastamento. O backend usa `POST /api/{chave}` no domínio brasileiro (`https://br.jooble.org`), com timeouts configuráveis por ambiente: `PROTAGONIZA_JOOBLE_CONNECT_TIMEOUT_MS` (padrão `3000` ms, faixa `1000..10000`) e `PROTAGONIZA_JOOBLE_READ_TIMEOUT_MS` (padrão `10000` ms, faixa `1000..15000`), sem retries automáticos para preservar a cota diária. Uma mesma conta não pode disparar buscas simultâneas (`HTTP 429`), protegendo as 24 threads do Tomcat na VPS (1 vCPU / 2 GB RAM), e a interface oferece botão manual **Tentar novamente** em caso de indisponibilidade ou timeout. Além disso, o controle persistente em PostgreSQL (`V22`) aplica limites diários configuráveis em UTC — `PROTAGONIZA_JOOBLE_LIMITE_DIARIO_GLOBAL` (padrão `100`) e `PROTAGONIZA_JOOBLE_LIMITE_DIARIO_CONTA` (padrão `10`) — de forma atômica antes do envio ao provedor (contabilizando inclusive timeouts e sem armazenar dados pessoais ou termos de busca), retornando `HTTP 429` com mensagem amigável e mantendo os links externos do Indeed, LinkedIn e Jooble sempre disponíveis. Os links retornados são aceitos apenas em HTTPS no domínio Jooble ou em seus subdomínios. Remuneração, empresa, localização, descrição (higienizada de tags HTML) e data da última atualização na Jooble (`updated` → exibida como **Atualizada em**) são exibidas somente quando informadas pelo provedor. [Contrato REST da Jooble](https://help.jooble.org/en/support/solutions/articles/60001448238-rest-api-documentation)

O contrato recebe palavras-chave e localização. A área do catálogo poderia fornecer palavras-chave adicionais mediante critérios aprovados pela participante. A resposta documentada não inclui campo estruturado de trabalho remoto. O título, a descrição ou a localização podem informar a modalidade explicitamente. O campo `type` representa tipo de vínculo, como tempo integral. A busca atual usa profissão e localização e não inclui gênero, idade ou tempo de afastamento. [Campos documentados pela Jooble](https://help.jooble.org/en/support/solutions/articles/60001448238-rest-api-documentation)

## Produção × ambientes de teste

- **Em produção (`https://protagoniza.duckdns.org`):** a integração REST está **ativa** (`PROTAGONIZA_JOOBLE_ENABLED=true`, `JOOBLE_API_KEY` protegida em `.env.vps`), com controle diário persistente em PostgreSQL (`V22`: `100` consultas globais/dia e `10` por conta/dia, reset UTC), timeouts de `3 s`/`10 s`, zero retries automáticos e bloqueio de buscas simultâneas (`HTTP 429`). Os links externos de Indeed, LinkedIn e Jooble permanecem sempre disponíveis mesmo quando a cota é atingida ou o provedor oscila.
- **Em desenvolvimento local e testes automatizados (Maven, Angular, Playwright):** a API real permanece **desativada por padrão** (`PROTAGONIZA_JOOBLE_ENABLED=false`), retornando `503` real quando não simulada ou utilizando stubs/mocks (`MockMvc` / `page.route`) para validar lista com/sem salário, vazio, timeout e `429` sem consumir a cota real.

## Configuração da chave (referência operacional)

1. A chave regional brasileira gratuita (cota de `100` consultas diárias, renovação à meia-noite UTC) é obtida no portal oficial da Jooble. [Portal brasileiro](https://br.jooble.org/api/about) · [Limites e chave regional](https://help.jooble.org/en/support/solutions/articles/60001448238-rest-api-documentation)
2. No `.env` local ou `.env.vps` privado (ignorados pelo Git), configure `PROTAGONIZA_JOOBLE_ENABLED=true`, `JOOBLE_API_KEY=...`, `PROTAGONIZA_JOOBLE_LIMITE_DIARIO_GLOBAL=100` e `PROTAGONIZA_JOOBLE_LIMITE_DIARIO_CONTA=10`.
3. O frontend diferencia resultado vazio, credencial recusada, indisponibilidade, timeout e cota atingida pelas mensagens do backend, oferecendo botão manual **Tentar novamente** sem retries automáticos.
