package br.com.protagoniza.curriculo;

import java.util.List;

import org.junit.jupiter.api.Test;

import static org.assertj.core.api.Assertions.assertThat;

class TesteIdentificadorCompetenciasCurriculo {

    @Test
    void identificaNomesESinonimosSemDiferenciarMaiusculasEAcentos() {
        var catalog = List.of(
                new IdentificadorCompetenciasCurriculo.TermosCompetencia(1L, "Gestão de projetos", List.of("gerenciamento de projetos")),
                new IdentificadorCompetenciasCurriculo.TermosCompetencia(2L, "Análise de dados", List.of()),
                new IdentificadorCompetenciasCurriculo.TermosCompetencia(3L, "C++", List.of()));

        var matches = IdentificadorCompetenciasCurriculo.identificar("GERENCIAMENTO DE PROJETOS, analise de\ndados, C++", catalog);

        assertThat(matches).containsExactly(1L, 2L, 3L);
    }

    @Test
    void ignoraTrechosEDeduplicaCompetencias() {
        var catalog = List.of(
                new IdentificadorCompetenciasCurriculo.TermosCompetencia(1L, "Java", List.of()),
                new IdentificadorCompetenciasCurriculo.TermosCompetencia(2L, "Planilhas", List.of("Excel")),
                new IdentificadorCompetenciasCurriculo.TermosCompetencia(3L, "C", List.of()));

        var matches = IdentificadorCompetenciasCurriculo.identificar("JavaScript, planilhas e Excel, C++", catalog);

        assertThat(matches).containsExactly(2L);
    }
}
