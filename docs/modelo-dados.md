# Modelo de dados do Protagoniza

O banco de dados PostgreSQL 17 é gerenciado exclusivamente por migrations Flyway (`V1` a `V19`), sem geração automática de esquema pelo Hibernate (`ddl-auto: validate`).

## Diagrama entidade-relacionamento

```mermaid
erDiagram
    user_accounts ||--o| professional_profiles : "possui"
    user_accounts ||--o| password_resets : "solicita"
    user_accounts ||--o{ revoked_access_tokens : "revoga"
    user_accounts ||--o{ auth_sessions : "renova_sessao"
    user_accounts ||--o| resume_upload_limits : "limita"
    user_accounts ||--o| guidance_progress : "preenche"
    guidance_progress ||--o{ guidance_answers : "armazena"
    guidance_progress ||--o{ guidance_results : "consolida"
    user_accounts ||--o{ user_skills : "confirma"
    user_accounts ||--o{ development_plans : "cria"
    user_accounts ||--o{ goals : "acompanha"
    professional_profiles ||--o{ professional_experiences : "registra"
    professional_profiles ||--o{ academic_educations : "cursa"
    professional_profiles ||--o{ personal_certifications : "declara"
    professional_profiles ||--o{ user_languages : "fala"
    professional_profiles ||--o| resume_configs : "personaliza"
    development_plans ||--o{ goals : "agrupa"

    career_areas ||--o{ professions : "contem"
    professions ||--o{ profession_skills : "exige"
    skills ||--o{ profession_skills : "compoe"
    skills ||--o{ skill_synonyms : "possui"
    skills ||--o{ user_skills : "referenciada"
    skills ||--o{ course_skills : "desenvolvida_por"
    courses ||--o{ course_skills : "aborda"

    guidance_questions ||--o{ guidance_options : "apresenta"
    guidance_options ||--o{ guidance_option_weights : "pontua"
    career_areas ||--o{ guidance_option_weights : "recebe_peso"
    guidance_options ||--o{ guidance_answers : "escolhida"
    career_areas ||--o{ guidance_results : "afinidade"

    career_areas ||--o{ professional_profiles : "area_anterior_ou_desejada"
    professions ||--o{ professional_profiles : "profissao_desejada"
    professions ||--o{ development_plans : "alvo_do_plano"
```

## Separação entre catálogo compartilhado e dados pessoais

### Dados compartilhados do catálogo (preservados em exclusões de conta)

| Tabela | Descrição | Quantitativo atual (`V9`–`V10`) |
| --- | --- | ---: |
| `career_areas` | Áreas profissionais aprovadas | 8 |
| `professions` | Profissões vinculadas às áreas (`UNIQUE (career_area_id, name)`) | 80 |
| `skills` | Competências técnicas e comportamentais reutilizáveis (`UNIQUE (name)`) | 165 |
| `skill_synonyms` | Sinônimos aprovados para busca e leitura de currículo (`V3`, `V17`, `V19`) | 574 (165/165 competências) |
| `profession_skills` | Vínculos profissão–competência (exatamente 5 por profissão) | 400 |
| `courses` | Cursos gratuitos (`is_free`, `duration_minutes > 0`, `certificate_type`, `enrollment_deadline`, `language`, `last_verified_at`) | 150 (6 instituições) |
| `course_skills` | Vínculos curso–competência (146 competências cobertas — 88,5%; 19 sem curso) | 367 |
| `guidance_questions` | Perguntas vocacionais (`active = true`) | 24 |
| `guidance_options` | Alternativas por pergunta (4 por pergunta ativa) | 96 |
| `guidance_option_weights` | Pesos por alternativa e área (`CHECK (points BETWEEN 0 AND 3)`) | 192 |

### Dados pessoais e de sessão (eliminados em cascata na exclusão da conta)

| Tabela | Relacionamento | Observações |
| --- | --- | --- |
| `user_accounts` | Raiz da conta | E-mail normalizado em minúsculas, `password_hash` PBKDF2 e `password_version` (`V7`) |
| `professional_profiles` | `1:1` com `user_accounts` (`ON DELETE CASCADE`) | Nome, situação profissional, `months_away` opcional (`NULL` ≠ `0`), áreas/profissão desejada e horas semanais (`0..168`, `V2`). Coluna `age` removida na `V11` |
| `professional_experiences` | `N:1` com `professional_profiles` (`ON DELETE CASCADE`) | Cargo, organização, datas (`ended_on >= started_on`) e descrição |
| `user_skills` | `N:N` entre `user_accounts` e `skills` (`ON DELETE CASCADE`) | Competências confirmadas pela usuária (`UNIQUE (user_id, skill_id)`) |
| `development_plans` | `N:1` com `user_accounts` (`ON DELETE CASCADE`) e `professions` | Planos gerados para a profissão desejada |
| `goals` | `N:1` com `user_accounts` (`ON DELETE CASCADE`) e opcionalmente `development_plans` | FK composta `goals_plan_owner_fk (user_id, development_plan_id)` impede uma meta de referenciar plano de outra usuária |
| `password_resets` | `1:1` com `user_accounts` (`ON DELETE CASCADE`, `V7`) | Hash SHA-256 do token temporário de redefinição |
| `revoked_access_tokens` | `N:1` com `user_accounts` (`ON DELETE CASCADE`, `V12`) | Hash SHA-256 do JWT revogado no logout e `expires_at` |
| `resume_upload_limits` | `1:1` com `user_accounts` (`ON DELETE CASCADE`, `V12`) | Janela e contador de tentativas de análise de currículo |
| `guidance_progress` | `1:1` com `user_accounts` (`ON DELETE CASCADE`, `V15`) | Estado (`IN_PROGRESS` / `COMPLETED`), `current_step`, `pending_recalculation`, `completed_at` |
| `guidance_answers` | `N:1` com `guidance_progress` (`ON DELETE CASCADE`, `V15`) | 1 resposta por `(user_id, question_id)` com FK composta `(option_id, question_id) -> guidance_options (id, question_id)` |
| `guidance_results` | `N:1` com `guidance_progress` (`ON DELETE CASCADE`, `V15`) | Último resultado concluído das 8 áreas (`raw_points`, `normalized_index`, `rank_position`) |
| `auth_sessions` | `N:1` com `user_accounts` (`ON DELETE CASCADE`, `V16`) | Família (`family_id`), hash SHA-256 do refresh token rotativo, expiração absoluta (`expires_at`), `revoked_at` e `replaced_by` |
| `academic_educations` | `N:1` com `professional_profiles` (`ON DELETE CASCADE`, `V18`) | Instituição, curso, nível (`ENSINO_MEDIO`..`DOUTORADO`/`OUTRO`), situação (`CONCLUIDO`, `EM_ANDAMENTO`, `INTERROMPIDO`) e datas opcionais |
| `personal_certifications` | `N:1` com `professional_profiles` (`ON DELETE CASCADE`, `V18`) | Cursos e certificações declarados pela usuária (separados do catálogo de cursos do Protagoniza) |
| `user_languages` | `N:1` com `professional_profiles` (`ON DELETE CASCADE`, `V18`) | Idioma e proficiência informada pela usuária (`BASICO`..`NATIVO`) |
| `resume_configs` | `1:1` com `professional_profiles` (`ON DELETE CASCADE`, `V18`) | Preferências de montagem de `Meu currículo` (modelo, contato opcional, objetivo, resumo, links, projetos e visibilidade de seções; sem armazenar PDFs) |

## Integridade referencial, metas e exclusão transacional

- **Exclusão da conta (`V12`, `V15`, `V16`):** `DELETE FROM user_accounts WHERE id = :userId` executa em transação e aciona `ON DELETE CASCADE` em todas as tabelas pessoais vinculadas à conta (incluindo `guidance_progress`, `guidance_answers`, `guidance_results` e `auth_sessions`), sem tocar em `career_areas`, `professions`, `skills`, `courses` ou `guidance_questions`/`guidance_options`/`guidance_option_weights`.
- **Metas e progresso:** metas pessoais possuem `development_plan_id = NULL` e podem ser renomeadas e concluídas; metas geradas pelo plano vinculam-se ao plano da profissão desejada, são criadas de forma idempotente (evitando duplicidades por título no mesmo plano) e entram no cálculo unificado de progresso (`completed / total`).
- **Histórico de migrations:** `V1` (esquema inicial), `V2` (disponibilidade semanal `0`), `V3` (sinônimos), `V4` (8 áreas e 80 profissões), `V5` (questionário), `V6` (`is_free`), `V7` (recuperação de senha), `V8` (`certificate_type` e `points BETWEEN 0 AND 3`), `V9` (catálogo definitivo de 1.125 registros), `V10` (`enrollment_deadline` das 28 ofertas IFRS 2026B), `V11` (remoção de `age`), `V12` (exclusão em cascata, revogação de tokens e limite de uploads), `V13` (`language` e `last_verified_at` opcionais em `courses`, preservando `NULL` nos 71 cursos anteriores), `V14` (ampliação com 79 cursos gratuitos verificados e 190 vínculos de Fundação Bradesco, Santander Open Academy e Udemy), `V15` (persistência do progresso, respostas e resultados do questionário vocacional), `V16` (sessões de refresh token rotativo com detecção de reuso), `V17` (585 sinônimos aprovados para as 165 competências), `V18` (formação acadêmica, certificações pessoais, idiomas e configuração de `Meu currículo`) e `V19` (remoção das 11 associações ambíguas/duplicadas de sinônimos, consolidando 574 sinônimos ativos).
