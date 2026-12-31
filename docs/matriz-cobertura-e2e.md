# Matriz de Cobertura E2E — Protagoniza

Mapeamento entre os 21 arquivos de teste em `frontend/e2e/tests/`, as funcionalidades auditadas, os cenários reais vs. simulados (`page.route`) e os projetos Playwright em que cada arquivo é executado (`66` casos únicos / `186` execuções nos 5 projetos).

## 1. Resumo por arquivo de teste

| Arquivo (`frontend/e2e/tests/`) | Casos únicos | Projetos executados | Tipo de execução | Cobertura principal |
| --- | ---: | --- | --- | --- |
| `navegacao.spec.ts` | 1 | Todos os 5 | 100% real | Landing, pitch, privacidade, rotas públicas, F5, botão voltar, 404, recursos estáticos, console sem erros |
| `autenticacao.spec.ts` | 3 | 3 desktop (`chromium`, `firefox`, `webkit`) | 100% real | Cadastro válido/inválido, limites de senha (`11`, `12`, `128`, `129` chars), duplicado genérico, normalização de e-mail, login, logout, retorno pós-login |
| `recuperacao-senha.spec.ts` | 1 | `chromium-desktop` | 100% real (Mailpit) | Solicitação genérica, captura de token de 43 chars no Mailpit, limites de senha (`11`, `129`, `12`), confirmação, reuso 400, revogação do JWT anterior |
| `sessao.spec.ts` | 5 | 3 desktop (`chromium`, `firefox`, `webkit`) | Real + `[MOCK]` 401/503 | F5 com refresh cookie `HttpOnly` real, multi-aba (`BroadcastChannel`), troca de conta, 503 vs. 401, **regressão real `BUG-E2E-001` (redefinição de senha via Mailpit/PostgreSQL revogando sessão ativa + recuperação do questionário)**, segundo HTTP 401 sem loop |
| `perfil.spec.ts` | 1 | `chromium-desktop` | 100% real | 3 situações, ausência de idade (`V11`), afastamento opcional e `0`, horas semanais `0` e `6`, reload e relogin |
| `experiencias.spec.ts` | 1 | `chromium-desktop` | 100% real | CRUD, validação data fim < início, caracteres especiais/acentos, reload, isolamento entre contas |
| `curriculo.spec.ts` | 6 | `chromium-desktop` | 100% real | Aviso de não armazenamento, PDF válido c/ e s/ match, sem texto, vazio, corrompido, cifrado, falso, `>2 MiB`, rate limit real `429` (5/60s) |
| `meu-curriculo.spec.ts` | 2 | `chromium-desktop` | 100% real | Cadastro de formação/certificações/idiomas (`V18`), assistente determinístico, prévia ao vivo e exportação PDF nos 3 modelos (inclusive primeiro emprego) |
| `competencias.spec.ts` | 2 | `chromium-desktop` | 100% real | Busca, seleção manual, estado vazio, salvar, F5, remoção sem duplicidade |
| `orientacao.spec.ts` | 6 | Todos os 5 | Real + `[MOCK]` 401/503 | 24×4 perguntas, progresso parcial + F5 + relogin, 8 áreas 0..100 + disclaimer, revisão c/ versão elevada, cliques rápidos, 401/503, reinício |
| `plano.spec.ts` | 4 | `chromium-desktop` | 100% real | Sem profissão, estimativa horas/semanas, geração idempotente de metas, 0h/sem, 5/5 confirmadas, **validação programática das 80 profissões × 5 competências** |
| `cursos.spec.ts` | 3 | `chromium-desktop`, `android-emulado`, `iphone-emulado` | 100% real | 7 instituições (220 cursos, incluindo Curso em Vídeo), contagem dinâmica de ofertas disponíveis/cadastradas, filtros individuais/combinados, limpar filtros, estado vazio, metadados, HTTPS + `target="_blank"` + `rel="noopener noreferrer"` |
| `oportunidades.spec.ts` | 3 | `chromium-desktop` | Real + `[MOCK]` Jooble | Sem profissão, termo manual com acentos, links HTTPS Indeed/LinkedIn/Jooble, `503` real (no ambiente E2E onde Jooble fica desativada), mocks de lista c/ e s/ salário, vazio e `429` |
| `metas.spec.ts` | 5 | Todos os 5 | Real + `[MOCK]` 503 | Estado vazio + exemplos ilustrativos, `+ Nova meta`, validação/limite 255, edição/cancelamento, confirmação de conclusão, 100% progresso, separação plano vs. pessoais, atalho `/plano`, filtros globais e ordenação com `>20` metas (múltiplas páginas), preservação de texto em `503` e formulário mobile (`360×800`) |
| `privacidade.spec.ts` | 2 | `chromium-desktop` | 100% real | `/privacidade` definitivo (**Amanda Sá**, `mailto:protagoniza.carreiras@gmail.com`, Jooble ativa, transferência internacional, retenções 30d/7d), exclusão de conta (senha errada 403, cancelar, confirmar) preservando catálogo |
| `seguranca.spec.ts` | 3 | `chromium-desktop` | 100% real | Isolamento entre 2 contas, IDOR (403/404) em metas e experiências, revogação imediata no logout (`/api/v1/account/logout`), ausência de segredos em URLs |
| `jornadas.spec.ts` | 5 | Todos os 5 | 100% real | 5 jornadas ponta a ponta: Primeiro emprego, Recolocação, Transição, Recuperação do questionário, Segurança e privacidade |
| `responsividade.spec.ts` | 6 | `chromium-desktop`, `firefox-desktop`, `webkit-desktop` | 100% real | 5 viewports (`1920×1080`, `1280×800`, `768×1024`, `390×844`, `360×800`) em 9 telas sem rolagem horizontal + foco por teclado (`Tab`) e labels |
| `resiliencia.spec.ts` | 3 | `chromium-desktop` | `[MOCK]` rede/503/401 | 503 no refresh sem derrubar para `/entrar`, POST não idempotente não duplicado após 401, queda e recuperação de conexão |
| `tutorial-e-temas.spec.ts` | 2 | Todos os 5 | 100% real | Alternância claro/escuro/automático por mouse e teclado, persistência após F5/logout/login, orientação inicial (conhecer/dispensar/reabrir), `/como-usar` (3 jornadas, 14 passos, imagens, atalhos) e responsividade em ambos os temas |
| `acompanhamento-estudos.spec.ts` | 2 | Todos os 5 | 100% real | Busca no catálogo (`/cursos`), adicionar ao plano, salvar plano (`/plano`) + F5, alterar status (`Em andamento` / `Concluído`), convite e inclusão no currículo + exportação PDF, resumo na Visão geral, reabertura/exclusão de metas pessoais e edição/exclusão de experiências profissionais, sem violações de CSP |
| **Total** | **66** | **186 execuções nos 5 projetos** | **57 reais / 9 com interceptação controlada** | **100% das áreas funcionais (`V1`–`V23`), acompanhamento de estudos, busca no catálogo, currículo, metas evoluídas e experiências** |

## 2. Cenários explicitamente simulados (`page.route`)

Todos os demais 55 casos únicos operam exclusivamente contra a aplicação real, API real e PostgreSQL 17 real. Interceptações de rede foram restritas aos 9 cenários abaixo, nos quais o objetivo é validar falhas externas ou condições de borda:

1. `sessao.spec.ts` — 401 simulado em `/api/v1/profile/me` (teste 1), 503/401 simulados em `/api/v1/opportunities`, `/api/v1/goals/progress` e `/api/v1/auth/refresh` (teste 3), e segundo 401 contínuo em `/api/v1/goals/progress` após refresh real (teste 5). *(O teste 4 valida revogação real ponta a ponta via Mailpit + backend + PostgreSQL sem nenhum mock.)*
2. `orientacao.spec.ts` — 401 simulado no `PUT /api/v1/orientacao/respostas/*` (teste 5) e 503 simulado no `PUT /api/v1/orientacao/respostas/*` (teste 6).
3. `oportunidades.spec.ts` — respostas simuladas da Jooble (`200` com/sem salário, `200` vazio e `429`), pois no ambiente isolado de testes E2E a integração permanece desativada (`PROTAGONIZA_JOOBLE_ENABLED=false`) para preservar a cota gratuita de produção.
4. `resiliencia.spec.ts` — 503 simulado no refresh (teste 1), 401 no `POST /api/v1/goals` para confirmar não duplicação (teste 2) e queda/recuperação de rede em `/api/v1/courses` (teste 3).
