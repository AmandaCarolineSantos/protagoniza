package br.com.protagoniza.plano;

import java.util.List;
import java.util.OptionalLong;
import java.util.Set;

import org.junit.jupiter.api.Test;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatIllegalArgumentException;

class TesteCalculoPlanoDesenvolvimento {

    @Test
    void identificaApenasCompetenciasObrigatoriasEmFalta() {
        var missing = CalculoPlanoDesenvolvimento.identificarCompetenciasEmFalta(Set.of(4L, 1L, 3L), Set.of(3L, 8L));

        assertThat(missing).containsExactly(1L, 4L);
    }

    @Test
    void arredondaSemanasParaCima() {
        assertThat(CalculoPlanoDesenvolvimento.estimarSemanas(OptionalLong.of(241), 2)).hasValue(3L);
        assertThat(CalculoPlanoDesenvolvimento.estimarSemanas(OptionalLong.of(240), 2)).hasValue(2L);
    }

    @Test
    void omiteEstimativaSemCargaOuDisponibilidade() {
        assertThat(CalculoPlanoDesenvolvimento.estimarSemanas(OptionalLong.empty(), 2)).isEmpty();
        assertThat(CalculoPlanoDesenvolvimento.estimarSemanas(OptionalLong.of(60), 0)).isEmpty();
    }

    @Test
    void retornaZeroSemExigirDisponibilidadeQuandoNaoHaCarga() {
        assertThat(CalculoPlanoDesenvolvimento.estimarSemanas(OptionalLong.of(0), 0)).hasValue(0L);
    }

    @Test
    void rejeitaDisponibilidadeECargaNegativas() {
        assertThatIllegalArgumentException()
                .isThrownBy(() -> CalculoPlanoDesenvolvimento.estimarSemanas(OptionalLong.of(120), -1));
        assertThatIllegalArgumentException()
                .isThrownBy(() -> CalculoPlanoDesenvolvimento.estimarSemanas(OptionalLong.of(-120), 1));
    }
}
