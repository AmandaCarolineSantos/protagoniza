# Dados definitivos pendentes da participante

Os oito modelos em `docs/catalogo/modelos/` contêm apenas cabeçalhos. A IA não inventa nem importa conteúdo definitivo. O código e o importador já validam e importam o lote assim que os arquivos forem preenchidos pela participante (ver [importacao-catalogo.md](importacao-catalogo.md)).

| Arquivo | O que a participante precisa fornecer | Meta definitiva |
| --- | --- | --- |
| `competencias.csv` | Nomes das competências técnicas e comportamentais (sem proporção fixa; reutilizáveis entre profissões) | Conjunto que cubra todos os vínculos |
| `sinonimos.csv` | Sinônimos de competências, quando disponíveis | Opcional |
| `profissoes_competencias.csv` | `area`, `profissao`, `competencia` com a grafia exata de `profissoes_cadastradas.csv` | 400 linhas: 80 profissões × 5 competências distintas |
| `perguntas.csv` | Código, texto, ordem e `ativa=true` | 24 perguntas ativas |
| `alternativas.csv` | Alternativas de cada pergunta ativa | 96 alternativas (exatamente 4 por pergunta ativa) |
| `pontuacoes.csv` | Pontos inteiros de `0` a `3` por alternativa e área (uma alternativa pode pontuar em várias áreas; omissão = `0`) | Pesos definidos pela participante |
| `cursos.csv` | Cursos gratuitos oficiais (`url` HTTPS, `duracao_minutos` obrigatório e positivo, `gratuito=true`, `certificado` em `GRATUITO`, `PAGO`, `NAO_OFERECE` ou `NAO_INFORMADO`) | Sem mínimo obrigatório por competência |
| `cursos_competencias.csv` | Associação curso × competência | Competências existentes no lote |

Já presentes no banco (migration V4): 8 áreas e 80 profissões.
Migration mais recente no projeto: `V8__consolidate_catalog_and_guidance_rules.sql` (próxima versão livre para importação do lote aprovado: `V9`).

## Comportamento enquanto os dados estiverem ausentes

- **Questionário:** a tela de orientação informa que o questionário ainda está sendo preparado e oferece atalho para escolher uma profissão no perfil.
- **Cursos:** o catálogo informa que nenhum curso foi cadastrado ainda, sem exibir cursos fictícios.
- **Competências sem cursos:** permanecem no plano, geram metas normalmente e exibem aviso de ausência de cursos disponíveis.
- **Vagas reais (opcional):** defina `PROTAGONIZA_JOOBLE_ENABLED=true` e `JOOBLE_API_KEY` no `.env` (ignorado pelo Git) ou nas variáveis do ambiente. Sem chave, a tela informa que o provedor está indisponível e não exibe vagas fictícias.
