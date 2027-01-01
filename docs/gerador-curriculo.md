# Gerador de Currículo ("Meu currículo") e Exportação em PDF

## 1. Visão geral

A funcionalidade **Meu currículo** (`/curriculo`) permite que a usuária construa, personalize, pré-visualize e exporte um currículo profissional em formato A4 aproveitando os dados já cadastrados no Protagoniza (perfil, objetivo profissional, experiências, competências confirmadas, formação acadêmica, cursos/certificações pessoais e idiomas).

Não são exigidos foto, idade, gênero, estado civil, CPF ou endereço residencial completo.

## 2. Persistência e privacidade (`V18`)

A migration `V18__add_resume_sections_and_config.sql` adiciona quatro tabelas vinculadas a `professional_profiles(id)` com `ON DELETE CASCADE`:

- `academic_educations` — formação acadêmica (`ENSINO_MEDIO`, `TECNICO`, `GRADUACAO`, `POS_GRADUACAO`, `MESTRADO`, `DOUTORADO`, `OUTRO`; situação `CONCLUIDO`, `EM_ANDAMENTO`, `INTERROMPIDO`).
- `personal_certifications` — cursos e certificações declarados voluntariamente pela usuária (separados do catálogo de cursos do Protagoniza; cursos recomendados ou metas concluídas nunca entram automaticamente). A partir da `V23`, quando a usuária marca um curso do seu plano de estudos como **Concluído**, a plataforma oferece um convite opcional (*"Parabéns! Você concluiu este curso. Deseja adicioná-lo ao seu currículo?"*) com formulário pré-preenchido (nome, instituição, carga horária conhecida e data de conclusão) para revisão manual antes de salvar em `personal_certifications` — sempre sem inventar certificado nem `credential_url` e bloqueando duplicidades.
- `user_languages` — idiomas e proficiência declarada pela usuária (`BASICO`, `INTERMEDIARIO`, `AVANCADO`, `FLUENTE`, `NATIVO`).
- `resume_configs` — preferências de montagem (modelo escolhido, telefone/cidade opcionais, objetivo, resumo, links, projetos, flags de visibilidade de seções e IDs selecionados). **Nenhum PDF gerado é armazenado no servidor.**

Todas as tabelas são eliminadas automaticamente na exclusão transacional da conta (`POST /api/v1/account/deletion`), preservando o catálogo compartilhado.

## 3. Modelos visuais disponíveis

1. **Profissional / ATS (`PROFISSIONAL_ATS`):** coluna única, tipografia limpa e ordem convencional de seções (sem declarar aprovação universal em sistemas ATS).
2. **Moderno (`MODERNO`):** barra superior e títulos na identidade roxa do Protagoniza (`#6D28D9`) com divisões claras.
3. **Primeiro emprego (`PRIMEIRO_EMPREGO`):** destaque suave no cabeçalho (`#F5F3FF`), priorizando objetivo, formação, competências, cursos e projetos sem exigir experiência anterior.

Todos os modelos ocultam automaticamente seções vazias e paginam conteúdo longo em A4 sem cortes de linha. A folha de pré-visualização (`.previa-a4`) mantém fundo branco (`#FFFFFF`) e tipografia escura de alto contraste isolada das variáveis CSS do tema escuro, assegurando fidelidade visual ao PDF exportado nos temas claro, escuro e automático. Na etapa **2. Formação, cursos e idiomas**, orientações curtas e exemplos discretos esclarecem que as seções são opcionais e omitidas automaticamente do PDF quando não preenchidas.

## 4. Comparação técnica da estratégia de exportação em PDF

| Critério | Apache PDFBox (adotado) | HTML + CSS `@media print` |
| --- | --- | --- |
| Novas dependências | Nenhuma (PDFBox já no backend) | Nenhuma |
| Texto selecionável / acentos | 100% selecionável em WinAnsi (UTF-8 → WinAnsi) | Depende do navegador |
| Consistência A4 desktop/mobile | Idêntica em todos os navegadores e celulares | Varia conforme diálogo de impressão do navegador |
| Consumo na VPS (1 vCPU / 2 GB) | Baixo (geração em memória em poucos milissegundos) | Zero no servidor |
| Armazenamento de PDF | Nenhum (stream descartado após resposta `no-store`) | Nenhum |

**Decisão adotada:** pré-visualização ao vivo em HTML/CSS no Angular + exportação oficial A4 em `POST /api/v1/resumes/export` via `GeradorPdfCurriculo` (Apache PDFBox).

## 5. Assistente determinístico de elaboração

O assistente disponibiliza modelos editáveis de resumo profissional adaptados para **Primeiro emprego**, **Retorno ao mercado** e **Transição de carreira**, preenchidos exclusivamente com a profissão desejada e competências já confirmadas pela usuária, além de orientações objetivas para descrição de experiências. Não utiliza APIs de IA generativa e nunca inventa fatos, empresas ou métricas.

## 6. Contratos de API

- `GET /api/v1/resumes/me` — retorna perfil base, configuração salva, experiências, competências, formações, certificações e idiomas.
- `PUT /api/v1/resumes/me/config` — salva as preferências de personalização.
- `POST /api/v1/resumes/export` — gera e devolve `application/pdf` (`Cache-Control: no-store`).
- `GET/POST/PUT/DELETE /api/v1/profile/me/educations`
- `GET/POST/PUT/DELETE /api/v1/profile/me/certifications`
- `GET/POST/PUT/DELETE /api/v1/profile/me/languages`
