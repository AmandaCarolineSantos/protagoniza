# Documentação da API REST

Base URL local: `http://localhost:8080/api/v1` (via proxy do frontend: `/api/v1`).
Autenticação: cabeçalho `Authorization: Bearer <token>` obtido em `POST /api/v1/auth/login` (validade de 15 minutos).
Respostas de erro seguem RFC 9457 (`ProblemDetail`, `spring.mvc.problemdetails.enabled=true`) sem rastros de pilha.

## 1. Status

| Método | Rota | Auth | Finalidade |
| --- | --- | --- | --- |
| `GET` | `/api/v1/status` | Pública | Verifica disponibilidade da API (`{"status":"UP"}`) |

## 2. Autenticação e conta

| Método | Rota | Auth | Status | Finalidade e limites |
| --- | --- | --- | --- | --- |
| `POST` | `/api/v1/auth/register` | Pública | `202` / `400` | Cadastro com resposta genérica (evita enumeração de e-mails). Nova senha: `12`–`128` caracteres (`"Use entre 12 e 128 caracteres."`). Limite Nginx: `10r/m` (`429`) |
| `POST` | `/api/v1/auth/login` | Pública | `200` / `401` | Emite JWT de 15 min (`Cache-Control: no-store`) e cookie `HttpOnly`/`SameSite=Strict` de refresh token. Limite Nginx: `10r/m` (`429`) |
| `POST` | `/api/v1/auth/refresh` | Cookie + CSRF | `200` / `401` / `403` / `429` | Rotaciona refresh token (expiração absoluta 24 h), detecta reuso revogando a família e emite novo JWT. Exige `X-Protagoniza-Sessao: 1`. Limite Nginx/backend: `30r/m` |
| `POST` | `/api/v1/auth/logout` | Cookie + CSRF | `204` / `403` | Revoga a família do refresh token pelo cookie (mesmo se o JWT já expirou) e limpa o cookie |
| `POST` | `/api/v1/auth/password-reset/request` | Pública | `202` | Solicita link temporário (30 min) quando SMTP está ativo |
| `POST` | `/api/v1/auth/password-reset/confirm` | Pública | `204` / `400` | Redefine senha (`12`–`128` caracteres, `"Use entre 12 e 128 caracteres."`), incrementa `password_version` e revoga todas as sessões de refresh da conta |
| `POST` | `/api/v1/account/logout` | JWT + Cookie | `204` | Revoga o JWT atual (hash SHA-256), revoga a família do refresh token e limpa o cookie |
| `POST` | `/api/v1/account/deletion` | JWT | `204` / `400` / `403` | Exclui conta e dados pessoais (incluindo respostas vocacionais e sessões) em transação após confirmação explícita e senha atual |

Exemplo — `POST /api/v1/auth/register` (requisição e resposta `202`):
```json
{ "name": "Maria Exemplo", "email": "maria@example.test", "password": "senha-exemplo-segura" }
```
```json
{ "message": "Se o e-mail estiver disponível, sua conta foi criada. Tente entrar ou recuperar sua senha." }
```

Exemplo — `POST /api/v1/account/deletion` (requisição):
```json
{ "currentPassword": "senha-exemplo-segura", "confirmed": true }
```

## 3. Perfil, experiências e competências

| Método | Rota | Auth | Status | Finalidade |
| --- | --- | --- | --- | --- |
| `GET` | `/api/v1/profile/me` | JWT | `200` | Retorna perfil da usuária autenticada (sem campo `age`) |
| `PUT` | `/api/v1/profile/me` | JWT | `200` / `400` | Atualiza nome, `employmentSituation` (`FIRST_JOB`, `RETURNING_TO_WORK`, `CAREER_TRANSITION`), `monthsAway` (opcional, `≥ 0`), áreas, profissão desejada e `weeklyLearningHours` (`0..168`) |
| `GET` | `/api/v1/profile/me/experiences` | JWT | `200` | Lista experiências da usuária |
| `POST` | `/api/v1/profile/me/experiences` | JWT | `201` / `400` | Cadastra experiência (`endedOn >= startedOn`) |
| `PUT` | `/api/v1/profile/me/experiences/{id}` | JWT | `200` / `404` | Atualiza experiência da própria usuária |
| `DELETE` | `/api/v1/profile/me/experiences/{id}` | JWT | `204` / `404` | Remove experiência da própria usuária |
| `POST` | `/api/v1/profile/me/experiences/import` | JWT | `200` / `400` | Importa experiências revisadas do currículo com proteção contra duplicidade e atualização opcional via `substituirId` |
| `GET`/`POST`/`PUT`/`DELETE` | `/api/v1/profile/me/educations` (`/{id}`) | JWT | `200`/`201`/`204` | CRUD de formação acadêmica isolado por conta |
| `GET`/`POST`/`PUT`/`DELETE` | `/api/v1/profile/me/certifications` (`/{id}`) | JWT | `200`/`201`/`204` | CRUD de cursos e certificações pessoais (separado do catálogo Protagoniza) |
| `GET`/`POST`/`PUT`/`DELETE` | `/api/v1/profile/me/languages` (`/{id}`) | JWT | `200`/`201`/`204` | CRUD de idiomas e proficiência declarada pela usuária |
| `GET` | `/api/v1/profile/me/skills` | JWT | `200` | Lista competências confirmadas |
| `PUT` | `/api/v1/profile/me/skills` | JWT | `200` / `400` | Substitui o conjunto de `skillIds` confirmados |

## 4. Análise de currículo PDF e Meu currículo

| Método | Rota | Auth | Status | Finalidade e limites |
| --- | --- | --- | --- | --- |
| `POST` | `/api/v1/resumes/analyze` | JWT | `200` / `400` / `413` / `422` / `429` | Recebe `multipart/form-data` (`file` `.pdf`, até 2 MiB, até 10 páginas, 50.000 caracteres), retorna `skills` (retrocompatível) + `competenciasDetalhadas`, `contato`, `resumo`, `objetivo`, `experiencias` (com detecção de duplicidade), `formacoes`, `certificacoes`, `idiomas` e `avisos`, sem persistir o PDF. Limite por conta: 5 tentativas/60 s (`429`); Nginx: `30r/m` (`429`) |
| `GET` | `/api/v1/resumes/me` | JWT | `200` | Retorna perfil base, configuração salva, experiências, competências, formações, certificações e idiomas para montagem de `Meu currículo` |
| `PUT` | `/api/v1/resumes/me/config` | JWT | `200` / `400` | Salva preferências de montagem (`template`: `PROFISSIONAL_ATS`, `MODERNO`, `PRIMEIRO_EMPREGO`, contato opcional, resumo, objetivo, links, projetos e visibilidade de seções) |
| `POST` | `/api/v1/resumes/export` | JWT | `200` / `400` | Gera e retorna o currículo A4 em `application/pdf` com texto selecionável via Apache PDFBox (`Cache-Control: no-store`), sem armazenar o PDF no servidor |

## 5. Orientação profissional

| Método | Rota | Auth | Status | Finalidade |
| --- | --- | --- | --- | --- |
| `GET` | `/api/v1/orientacao/questionario` | JWT | `200` / `409` | Retorna as 24 perguntas ativas com 4 alternativas cada (sem expor pesos) |
| `GET` | `/api/v1/orientacao/progresso` | JWT | `200` | Recupera estado (`NOT_STARTED`, `IN_PROGRESS`, `COMPLETED`), etapa atual, revisão pendente, respostas salvas e último resultado concluído |
| `PUT` | `/api/v1/orientacao/respostas/{perguntaId}` | JWT | `200` / `400` / `409` | Salva ou atualiza uma alternativa da pergunta ativa (`{ alternativaId, etapaAtual? }`), de forma idempotente |
| `PUT` | `/api/v1/orientacao/progresso/etapa` | JWT | `204` / `400` | Registra a última etapa acessada (`0..23`) |
| `POST` | `/api/v1/orientacao/afinidades` | JWT | `200` / `400` / `409` | Calcula e persiste transacionalmente as 8 áreas com `pontos` brutos e `indice` normalizado (`0..100`), usando as 24 respostas enviadas no corpo ou já persistidas no banco |
| `POST` | `/api/v1/orientacao/reiniciar` | JWT | `204` / `400` | Reinicia respostas e resultado mediante confirmação explícita (`{ "confirmado": true }`) |

Exemplo de resposta — `POST /api/v1/orientacao/afinidades`:
```json
{
  "areas": [
    { "areaId": 8, "nome": "Educação", "pontos": 24, "indice": 67 }
  ]
}
```

## 6. Catálogo profissional e de cursos

| Método | Rota | Auth | Status | Finalidade |
| --- | --- | --- | --- | --- |
| `GET` | `/api/v1/catalog/areas` | JWT | `200` | Lista paginada das áreas profissionais (`page`) |
| `GET` | `/api/v1/catalog/areas/{id}/professions` | JWT | `200` | Lista paginada das profissões da área (`page`) |
| `GET` | `/api/v1/catalog/skills` | JWT | `200` | Busca competências por nome ou sinônimo (`q`, `page`) |
| `GET` | `/api/v1/courses` | JWT | `200` | Lista paginada de cursos gratuitos com filtros combináveis (`skillId`, `institution`, `freeCertificate`, `availableOnly` padrão `true` avaliado no fuso `America/Sao_Paulo`, `query` com correspondência por limite de palavra/token técnico preservando `Java` ≠ `JavaScript`, `C` ≠ `C++`/`C#`, `.NET`, `SQL` ≠ `NoSQL` e ordenação por relevância, `page`), retornando `items`, `hasNext`, `total` (contagem real filtrada), `institutionCount` (contagem real de instituições distintas no conjunto filtrado), `durationMinutes`, `certificateType`, `enrollmentDeadline`, `enrollmentOpen`, `language` e `lastVerifiedAt` |
| `GET` | `/api/v1/courses/institutions` | JWT | `200` | Lista ordenada das instituições com cursos gratuitos (`availableOnly` padrão `true` retorna apenas instituições com ofertas abertas; `availableOnly=false` inclui todas as cadastradas) |

## 7. Plano personalizado

| Método | Rota | Auth | Status | Finalidade |
| --- | --- | --- | --- | --- |
| `GET` | `/api/v1/plans/preview` | JWT | `200` / `409` | Retorna `target`, `existingSkills`, `missingSkills`, `courses` gratuitos disponíveis no momento (`enrollment_deadline` aberto em `America/Sao_Paulo`), `goals` preservadas e `skillsWithExpiredOffers` (IDs de competências faltantes que possuem ofertas encerradas) |
| `POST` | `/api/v1/plans` | JWT | `200` / `409` | Cria (ou reutiliza) o plano da profissão desejada e gera metas de forma idempotente para cada competência faltante (inclusive as sem cursos disponíveis), preservando metas anteriores |
| `POST` | `/api/v1/plans/preview/estimate` | JWT | `200` / `400` | Recebe `{"courseIds":[...]}` (deduplica IDs repetidos) e devolve `{ "totalMinutes", "estimatedWeeks" }` |

## 8. Metas e progresso

| Método | Rota | Auth | Status | Finalidade |
| --- | --- | --- | --- | --- |
| `GET` | `/api/v1/goals` | JWT | `200` | Lista paginada de metas da usuária (`page`) |
| `GET` | `/api/v1/goals/progress` | JWT | `200` | Retorna `{ "completed", "total", "percent" }` |
| `GET` | `/api/v1/goals/{id}` | JWT | `200` / `404` | Consulta meta da própria usuária |
| `POST` | `/api/v1/goals` | JWT | `201` / `400` | Cria meta pessoal (`title` até 255 caracteres) |
| `PATCH` | `/api/v1/goals/{id}` | JWT | `200` / `404` | Renomeia meta pessoal (`developmentPlanId == null`) |
| `POST` | `/api/v1/goals/{id}/completion` | JWT | `200` / `404` | Marca meta como concluída |

## 9. Oportunidades profissionais

| Método | Rota | Auth | Status | Finalidade |
| --- | --- | --- | --- | --- |
| `GET` | `/api/v1/opportunities` | JWT | `200` / `400` / `409` / `429` / `502` / `503` | Consulta vagas na API Jooble usando a profissão desejada do perfil (ou `keywords`), `location` (opcional quando `modality=REMOTO`), `modality` (`TODAS`, `REMOTO`, `HIBRIDO`, `PRESENCIAL` — estratégia aproximada por palavra-chave) e `page`. Deduplica vagas repetidas da página atual (por `id`, URL canônica sem `utm_*` ou assinatura completa quando `id` ausente) preservando `reportedTotal`. Retorna `503` quando `PROTAGONIZA_JOOBLE_ENABLED=false` |

## Acompanhamento de estudos, busca no catálogo e metas evoluídas (`V23`)

| Método | Rota | Autenticação | Status | Finalidade |
| --- | --- | --- | --- | --- |
| `GET` | `/api/v1/study-plan` | JWT | `200` | Lista os cursos salvos no plano de estudos da usuária autenticada (com status, datas e `addedToResume`) e os indicadores consolidados (`totalCourses`, `notStartedCount`, `inProgressCount`, `completedCount`, `completionPercent`, `totalMinutes`, `completedMinutes`, `remainingMinutes`, `estimatedRemainingWeeks`). |
| `PUT` | `/api/v1/study-plan/courses` | JWT | `200` / `400` / `409` | Sincroniza o conjunto de `courseIds` do plano de estudos preservando status/datas dos já existentes, deduplicando IDs e bloqueando novas adições com inscrições encerradas. |
| `POST` | `/api/v1/study-plan/courses/{courseId}` | JWT | `200` / `404` / `409` | Adiciona um curso gratuito com inscrições abertas ao plano de estudos (idempotente com `ON CONFLICT DO NOTHING`). |
| `PATCH` | `/api/v1/study-plan/courses/{courseId}/status` | JWT | `200` / `400` / `404` | Atualiza o status (`NAO_INICIADO`, `EM_ANDAMENTO`, `CONCLUIDO`) do curso no plano da usuária, permitindo reabrir cursos concluídos por engano. |
| `DELETE` | `/api/v1/study-plan/courses/{courseId}` | JWT | `200` / `404` | Remove um curso do plano de estudos da usuária autenticada. |
| `POST` | `/api/v1/study-plan/courses/{courseId}/resume-certification` | JWT | `200` / `404` / `409` | Inclui um curso concluído em `personal_certifications` após revisão e autorização explícita da usuária, evitando duplicidades e mantendo `credentialUrl = null` (sem inventar credenciais). |
| `GET` | `/api/v1/courses?query=...` | JWT | `200` | Novo parâmetro opcional `query` (até 120 caracteres) para busca case-insensitive e sem diferenciação de acentuação em título, instituição, descrição, competências e sinônimos, combinável com paginação e todos os filtros existentes. |
| `PATCH` | `/api/v1/goals/{id}/status` | JWT | `200` / `400` / `404` | Atualiza o status de uma meta da usuária (`PENDENTE`, `EM_ANDAMENTO`, `CONCLUIDA`), permitindo reabrir metas concluídas por engano. |
| `DELETE` | `/api/v1/goals/{id}` | JWT | `204` / `404` / `409` | Exclui uma meta pessoal da usuária autenticada. Metas geradas pelo plano de desenvolvimento retornam `409 Conflict`. |
