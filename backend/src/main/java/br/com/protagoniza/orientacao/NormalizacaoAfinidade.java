package br.com.protagoniza.orientacao;

/**
 * Converte a pontuação bruta de uma área em um índice de 0 a 100, relativo ao intervalo
 * alcançável pelo questionário vigente naquela área:
 * {@code indice = round(100 * (pontos - minimo) / (maximo - minimo))}.
 * Quando {@code maximo == minimo} a área não discrimina respostas e o índice é 0.
 * O índice compara áreas entre si dentro do mesmo questionário; não é probabilidade de sucesso
 * profissional nem resultado de avaliação psicológica.
 */
final class NormalizacaoAfinidade {

    private NormalizacaoAfinidade() {
    }

    static int normalizar(long pontos, long minimo, long maximo) {
        if (maximo < minimo) {
            throw new IllegalArgumentException("O máximo alcançável não pode ser menor que o mínimo");
        }
        if (maximo == minimo) {
            return 0;
        }
        long limitado = Math.max(minimo, Math.min(maximo, pontos));
        return (int) Math.round(100.0 * (limitado - minimo) / (maximo - minimo));
    }
}
