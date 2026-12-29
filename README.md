# Protagoniza

Plataforma web de orientação profissional, desenvolvimento de competências e acompanhamento de metas voltada para mulheres, desenvolvida no contexto do desafio **Sisters Build — Tech for Women**.

> **Autora:** Amanda Caroline Sá da Silva Santos  
> **Identidade visual:** Primária `#6D28D9` · Secundária `#A78BFA` · Fundo `#F5F3FF` · Texto `#1E293B` · Progresso `#16A34A`

---

## Problema, objetivo e público-alvo

Muitas mulheres enfrentam barreiras de informação e planejamento ao iniciar a vida profissional, retornar ao mercado após um período de afastamento ou migrar de área. O **Protagoniza** reúne em um único fluxo acessível o mapeamento de afinidades profissionais, a identificação de lacunas de competências, a recomendação de cursos gratuitos verificados e o acompanhamento prático de metas.

- **Público-alvo:** mulheres em busca do **primeiro emprego**, **recolocação profissional** ou **transição de carreira**.

---

## Principais funcionalidades

- **Orientação profissional (24 perguntas × 4 alternativas):** salva automaticamente cada resposta e a etapa atual no PostgreSQL, retoma o preenchimento entre acessos, persiste o último resultado normalizado (`0 a 100`) nas 8 áreas com desempate determinístico (sem caráter de diagnóstico psicológico), permite revisar respostas com aviso de recálculo e reiniciar mediante confirmação explícita.
- **Análise inteligente de currículo PDF e importação de experiências:** extrai texto localmente via Apache PDFBox (até 2 MiB e 10 páginas), reconhece as **200 competências** e os **630 sinônimos aprovados** (`V17` + `V19` + `V20` + `V21`) filtrando menções negativas/futuras, estrutura experiências/formação/certificações/idiomas para revisão e importa experiências sem duplicidades, descartando o PDF original ao fim da análise.
- **Meu currículo (criação e exportação em PDF):** reúne dados confirmados do perfil, experiências, formação acadêmica, certificações pessoais e idiomas (`V18`), oferece assistente determinístico de escrita (modelos editáveis para primeiro emprego, retorno ao mercado e transição de carreira), pré-visualização ao vivo e exportação A4 com texto selecionável via Apache PDFBox em 3 modelos (*Profissional / ATS*, *Moderno* e *Primeiro emprego*), sem armazenar PDFs gerados no servidor.
- **Plano de desenvolvimento personalizado (para todas as 80 profissões):** compara as 5 competências exigidas pela profissão desejada com as competências confirmadas pela usuária, lista cursos gratuitos associados, estima o tempo de estudo (sem duplicar cursos repetidos e sem contabilizar carga desconhecida como zero) e gera metas de forma idempotente — inclusive para competências sem cursos cadastrados.
- **Catálogo de cursos gratuitos:** filtra por competência, diferencia acesso gratuito de situação do certificado (`GRATUITO`, `PAGO`, `NAO_OFERECE`, `NAO_INFORMADO`) e exibe prazos de inscrição quando aplicável.
- **Metas e visão geral:** criação de metas pessoais, conclusão de metas do plano, barra de progresso consolidada e isolamento completo por usuária.
- **Oportunidades profissionais:** links públicos seguros (HTTPS) para Indeed, LinkedIn e Jooble, além de integração REST ativa em produção com a API da Jooble Brasil controlada por cota diária persistente em PostgreSQL (`V22`).
- **Segurança e privacidade:** cadastro com resposta genérica (`202`), JWT de 15 minutos em memória com renovação segura via refresh token rotativo em cookie `HttpOnly`/`SameSite=Strict` (expiração absoluta configurável de 24 h e detecção de reuso), logout com revogação persistente no PostgreSQL, limite de envios de currículo e renovações (`429`), exclusão transacional da própria conta (preservando o catálogo compartilhado) e página pública `/privacidade`.

---

## Quantitativos reais do catálogo (`V9`–`V21`)

| Item do catálogo | Quantidade |
| --- | ---: |
| Áreas profissionais | 8 |
| Profissões | 80 (10 por área) |
| Competências distintas | 200 (165 essenciais + 35 tecnologias de TI independentes) |
| Sinônimos aprovados | 630 |
| Associações profissão–competência | 400 (exatamente 5 por profissão) |
| Perguntas vocacionais ativas | 24 |
| Alternativas ativas | 96 (4 por pergunta) |
| Associações de pontuação (`0` a `3`) | 192 |
| Cursos gratuitos cadastrados | 220 (Udemy: 54, EV.G: 48, Fundação Bradesco: 30, IFRS: 28, Curso em Vídeo: 22, Santander Open Academy: 20, Sebrae: 18) |
| Instituições de ensino | 7 |
| Associações curso–competência | 593 (182 competências com curso — 91,0%; 18 sem curso) |

> **Cursos cadastrados × ofertas disponíveis:** dos **220 cursos gratuitos cadastrados** (7 instituições), **172** são ofertas contínuas sem prazo de encerramento, **28** pertencem à turma **IFRS 2026B** (inscrições até **31/12/2026**) e **20** ao **Santander Open Academy** (inscrições até **31/03/2027** ou **30/06/2027**), registrados em `enrollment_deadline`. Após o encerramento das 28 ofertas do IFRS em 31/12/2026, permanecem **192 ofertas abertas** cobrindo **167/200 competências (83,5%)**, incluindo **100% das 40 competências essenciais de TI** e **100% das 35 novas tecnologias de TI**. Veja a auditoria de disponibilidade e política de desativação não destrutiva em [docs/disponibilidade-ofertas-cursos.md](docs/disponibilidade-ofertas-cursos.md).

---

## Capturas reais da aplicação

| Página inicial | Resultado de afinidades (8 áreas) |
| --- | --- |
| ![Página inicial](docs/capturas/inicio.png) | ![Resultado de afinidades](docs/capturas/orientacao-afinidades.png) |

| Plano de desenvolvimento | Catálogo de cursos gratuitos |
| --- | --- |
| ![Plano de desenvolvimento](docs/capturas/plano-desenvolvimento.png) | ![Catálogo de cursos](docs/capturas/catalogo-cursos.png) |

---

## Stack tecnológica e arquitetura

- **Frontend:** Angular 21 (standalone components, signals, lazy routes), TypeScript, Vitest, Nginx não privilegiado.
- **Backend:** Java 21, Spring Boot, Spring MVC, Spring Security (JWT + PBKDF2-HMAC-SHA256), Spring Data JPA + `JdbcClient`, Apache PDFBox, Flyway (`V1`–`V22`).
- **Banco e infraestrutura:** PostgreSQL 17, Docker e Docker Compose, Testcontainers, scripts operacionais e de importação em Python 3 (stdlib).

Documentação detalhada:
- [Arquitetura](docs/arquitetura.md) · [Modelo de dados](docs/modelo-dados.md) · [API REST](docs/api.md) · [Análise de currículo](docs/analise-curriculo.md) · [Gerador de currículo](docs/gerador-curriculo.md)
- [Jornadas profissionais](docs/jornadas.md) · [Normalização das afinidades](docs/normalizacao-afinidades.md) · [Importação do catálogo](docs/importacao-catalogo.md)
- [Estratégia de testes](docs/testes.md) · [Segurança e privacidade](docs/seguranca-e-privacidade.md) · [Correção de sessão e questionário](docs/correcao-sessao-e-questionario.md) · [Integração Jooble](docs/integracao-jooble.md) · [Manual de produção (VPS)](docs/deploy.md)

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

Acesse `http://localhost:4200` (a API fica em `http://localhost:8080/api/v1/status`). Opcionalmente, para testar recuperação de senha local com Mailpit, execute `docker compose --profile email up -d --wait mailpit` e configure as variáveis `PROTAGONIZA_RECUPERACAO_*` e `SPRING_MAIL_*` descritas em [docs/deploy.md](docs/deploy.md).

---

## Como executar os testes

```powershell
# Backend (em backend/, com Java 21 e Docker ativos)
.\mvnw.cmd clean verify

# Frontend (em frontend/)
npm.cmd test -- --watch=false
npm.cmd run build

# Scripts Python (na raiz)
py -3 -B -m unittest discover -s scripts/testes -v

# Composição Docker isolada + 3 jornadas + backup/restore + reinício
py -3 -B -m scripts.testes.validar_composicao

# Suíte End-to-End Playwright (59 casos únicos / 161 execuções em 5 navegadores/dispositivos)
py -3 -B scripts/testes/ambiente_e2e.py up
Set-Location frontend; npm.cmd run e2e
Set-Location ..; py -3 -B scripts/testes/ambiente_e2e.py down
```

Detalhes da cobertura e resultados da auditoria funcional estão em [docs/testes.md](docs/testes.md), [docs/testes-e2e-playwright.md](docs/testes-e2e-playwright.md) e [docs/relatorio-auditoria-funcional.md](docs/relatorio-auditoria-funcional.md).

---

## Limitações conhecidas e melhorias futuras

- **Limitações atuais:** 19 das 200 competências ainda não possuem curso gratuito associado (suas metas continuam sendo geradas normalmente); 28 ofertas do IFRS vencem em `31/12/2026`; o access token JWT de 15 minutos permanece apenas em memória com renovação automática via refresh token rotativo (duração máxima aprovada de 24 horas); a integração REST da Jooble Brasil está ativa em produção com cota diária persistente (`100` consultas globais/dia e `10`/conta/dia, mantendo links externos sempre disponíveis); o aviso publicado em `/privacidade` identifica publicamente a responsável (**Amanda Sá**) e o canal oficial `protagoniza.carreiras@gmail.com` sem declarar conformidade jurídica integral.
- **Melhorias futuras:** atualização periódica das ofertas de cursos com novas turmas (ex.: IFRS 2027A), ampliação da cobertura das 19 competências sem curso, limpeza periódica de backups manuais pré-deploy na VPS e validação jurídica formal do aviso de privacidade em caso de expansão além do MVP.
