package br.com.protagoniza.orientacao;

import org.junit.jupiter.api.Test;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatIllegalArgumentException;

class TesteNormalizacaoAfinidade {

    @Test
    void mapeiaMinimoEMaximoParaOsExtremosDaEscala() {
        assertThat(NormalizacaoAfinidade.normalizar(-10, -10, 30)).isZero();
        assertThat(NormalizacaoAfinidade.normalizar(30, -10, 30)).isEqualTo(100);
        assertThat(NormalizacaoAfinidade.normalizar(10, -10, 30)).isEqualTo(50);
    }

    @Test
    void arredondaParaOInteiroMaisProximo() {
        assertThat(NormalizacaoAfinidade.normalizar(1, 0, 3)).isEqualTo(33);
        assertThat(NormalizacaoAfinidade.normalizar(2, 0, 3)).isEqualTo(67);
    }

    @Test
    void retornaZeroQuandoMaximoIgualAoMinimoSemDividirPorZero() {
        assertThat(NormalizacaoAfinidade.normalizar(4, 4, 4)).isZero();
        assertThat(NormalizacaoAfinidade.normalizar(0, 0, 0)).isZero();
    }

    @Test
    void limitaValoresForaDoIntervaloEPreservaMonotonicidade() {
        assertThat(NormalizacaoAfinidade.normalizar(99, 0, 10)).isEqualTo(100);
        assertThat(NormalizacaoAfinidade.normalizar(-5, 0, 10)).isZero();
        assertThat(NormalizacaoAfinidade.normalizar(3, 0, 10)).isLessThan(NormalizacaoAfinidade.normalizar(4, 0, 10));
    }

    @Test
    void permiteComparacaoEntreAreasComIntervalosDiferentes() {
        // 6 de 12 e 3 de 6 são a mesma posição relativa no respectivo intervalo.
        assertThat(NormalizacaoAfinidade.normalizar(6, 0, 12)).isEqualTo(NormalizacaoAfinidade.normalizar(3, 0, 6));
    }

    @Test
    void rejeitaIntervaloInvertido() {
        assertThatIllegalArgumentException().isThrownBy(() -> NormalizacaoAfinidade.normalizar(1, 5, 2));
    }
}
