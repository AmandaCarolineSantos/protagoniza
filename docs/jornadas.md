# Jornadas profissionais no Protagoniza

O Protagoniza atende três jornadas principais, todas operando sobre o mesmo catálogo de 8 áreas, 80 profissões, 200 competências, 630 sinônimos e 220 cursos gratuitos cadastrados (7 instituições), sem regras fixas codificadas por profissão e sem obrigar uma ordem rígida entre etapas. A plataforma oferece ainda a página pública `/como-usar` (ver [guia-da-usuaria.md](guia-da-usuaria.md)) e um painel opcional de boas-vindas no primeiro acesso autenticado em `/visao-geral` (dispensável e reabrível a qualquer momento). O progresso e o resultado do questionário de orientação são persistidos automaticamente no PostgreSQL (`V15`), e a sessão é renovada de forma segura via refresh token rotativo (`V16`), permitindo retomar o preenchimento mesmo após atualização da página ou novo login.

## Fluxo de decisão das três jornadas

```mermaid
flowchart TD
    A["Cadastro e Login (/cadastro -> /entrar)"] --> B{"Ja possui profissao desejada?"}
    B -->|"Nao (ex.: Primeiro emprego)"| C["Questionario de 24 perguntas (/orientacao)"]
    C --> D["Resultado das 8 areas (indice 0-100)"]
    D --> E["Explorar profissoes da area e escolher"]
    E --> F["Salvar objetivo e horas semanais (/perfil)"]
    B -->|"Sim (Recolocacao ou Transicao)"| F
    F --> G{"Possui experiencias ou curriculo?"}
    G -->|"Recolocacao"| H["Registrar experiencias (/perfil/experiencias)"]
    G -->|"Transicao / com historico"| I["Enviar PDF ou buscar competencias (/perfil/competencias)"]
    G -->|"Primeiro emprego sem historico"| J["Plano de desenvolvimento (/plano)"]
    H --> I
    I --> J
    J --> K["Competencias faltantes + cursos gratuitos + estimativa"]
    K --> L["Gerar metas do plano (POST /api/v1/plans)"]
    L --> M["Concluir metas e acompanhar progresso (/metas e /visao-geral)"]
    M --> N["Consultar oportunidades externas (/oportunidades)"]
```

## 1. Primeiro emprego (`FIRST_JOB`)

- **Perfil típico:** mulher sem experiência prévia e sem profissão definida.
- **Fluxo:** inicia pela rota `/orientacao`, responde às 24 perguntas situacionais (4 alternativas por pergunta), visualiza as 8 áreas ordenadas por afinidade (`0 a 100`), explora as 10 profissões da área de interesse, seleciona uma profissão (que preenche `/perfil`), define disponibilidade semanal (opcional, inclusive `0 h`) e abre `/plano` para ver as 5 competências da profissão, os cursos gratuitos relacionados e gerar suas metas.
- **Restrições preservadas:** não exige experiências anteriores nem tempo de afastamento.

## 2. Recolocação profissional (`RETURNING_TO_WORK`)

- **Perfil típico:** mulher que deseja retornar à sua área anterior após um período fora do mercado.
- **Fluxo:** configura `Recolocação na mesma área` em `/perfil`, pode informar `Meses de afastamento` (opcional; vazio ≠ `0`; nunca usado para excluir oportunidades), registra experiências anteriores em `/perfil/experiencias`, confirma competências que já domina em `/perfil/competencias`, visualiza lacunas de atualização em `/plano`, estima a carga horária semanal dos cursos escolhidos e acompanha suas metas em `/metas`.

## 3. Transição de carreira (`CAREER_TRANSITION`)

- **Perfil típico:** mulher migrando de uma área anterior para uma nova profissão.
- **Fluxo:** informa área anterior e nova profissão desejada em `/perfil`, envia um currículo PDF (até 2 MiB; descartado após a análise) em `/perfil/competencias` para identificar automaticamente competências transferíveis do catálogo, confirma apenas o que domina e acessa `/plano` para visualizar separadamente competências já confirmadas e competências faltantes, selecionando cursos gratuitos e gerando metas.

## Regras de cálculo compartilhadas

1. **Afinidade das 8 áreas (`NormalizacaoAfinidade`):**
   - Cada alternativa soma pesos inteiros de `0` a `3` às áreas associadas (`0` quando omitido).
   - Para cada área, o backend calcula o mínimo (`min`) e o máximo (`max`) alcançáveis somando o menor e o maior peso por pergunta ativa, e normaliza:
     `indice = round(100 × (pontos − min) / (max − min))` (ou `0` se `max == min`).
   - Ordenação determinística: `indice` desc → `pontos` desc → `nome` asc → `areaId` asc.
   - O resultado não é diagnóstico psicológico nem probabilidade de sucesso.
2. **Competências faltantes (`CalculoPlanoDesenvolvimento`):** diferença de conjuntos entre as 5 competências exigidas pela profissão (`profession_skills`) e as competências confirmadas pela usuária (`user_skills`).
3. **Geração de metas (`POST /api/v1/plans`):** cria ou reutiliza o plano da profissão desejada e gera uma meta para cada competência faltante — **inclusive para competências sem cursos cadastrados** — usando bloqueio transacional por usuária (`pg_advisory_xact_lock`) para impedir duplicidades.
4. **Estimativa e acompanhamento de estudos (`V23`):** cada curso salvo em `user_study_courses` é contabilizado **uma única vez** (mesmo vinculado a múltiplas competências), com status `Não iniciado`, `Em andamento` ou `Concluído` persistidos entre sessões. A plataforma soma carga horária total, concluída e restante estimada (sem presumir horas já estudadas em cursos em andamento) e calcula semanas restantes via `CalculoPlanoDesenvolvimento`. A inclusão no plano pode ocorrer tanto em `/plano` quanto em `/cursos`, e cursos concluídos podem ser levados ao `Meu currículo` mediante revisão explícita da usuária (sem alterar competências ou metas automaticamente).
