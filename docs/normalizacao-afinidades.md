# Normalização das afinidades

Cada resposta escolhida no questionário soma pontos às áreas por meio de `guidance_option_weights` (pesos inteiros de `0` a `3`; ausência de vínculo equivale a `0`). O servidor devolve, para cada uma das oito áreas, a pontuação bruta (`pontos`) e um índice normalizado de `0` a `100` (`indice`).

## Fórmula

Para cada área, o mínimo (`min`) e o máximo (`max`) alcançáveis são obtidos somando, sobre todas as 24 perguntas ativas (com 4 alternativas cada), o menor e o maior peso entre as alternativas da pergunta naquela área. Uma alternativa sem peso cadastrado para a área conta como `0`.

```
indice = round(100 × (pontos − min) / (max − min))
```

- Se `max == min` (por exemplo, quando nenhuma alternativa pontua para a área), não há divisão por zero e o índice é `0`.
- Valores fora do intervalo são limitados a `0` e `100`.
- Implementação: `NormalizacaoAfinidade` (cálculo puro) e `RepositorioOrientacao` (consulta SQL dos limites alcançáveis).

## Ordenação e desempate

As oito áreas são ordenadas por:
1. `indice` decrescente;
2. `pontos` decrescentes;
3. `nome` em ordem alfabética crescente;
4. `areaId` crescente.

O desempate é determinístico. A interface exibe todas as oito áreas com índice (`X/100`) e pontuação bruta (`N pontos`), e destaca todas as áreas empatadas no maior índice.

## Limitações

- O índice compara as áreas **dentro do mesmo questionário**. Ele depende dos pesos cadastrados e muda caso os pesos sejam alterados.
- Não representa probabilidade de sucesso profissional, aptidão fixa nem diagnóstico psicológico, e não substitui instrumento psicológico validado.
- Um questionário com distribuição desigual entre áreas continua refletindo essa distribuição; a normalização compensa apenas diferenças de amplitude entre o mínimo e o máximo de cada área. Para inspecionar a distribuição antes da importação, use `py -3 -B scripts/importar_catalogo.py <lote> --relatorio`.
