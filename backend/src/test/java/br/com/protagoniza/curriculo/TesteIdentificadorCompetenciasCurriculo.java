package br.com.protagoniza.curriculo;

import java.util.List;

import org.junit.jupiter.api.Test;

import static br.com.protagoniza.curriculo.IdentificadorCompetenciasCurriculo.ConfiabilidadeCompetencia.IDENTIFICADA;
import static br.com.protagoniza.curriculo.IdentificadorCompetenciasCurriculo.ConfiabilidadeCompetencia.IGNORADA_POR_CONTEXTO;
import static br.com.protagoniza.curriculo.IdentificadorCompetenciasCurriculo.TermosCompetencia;
import static org.assertj.core.api.Assertions.assertThat;

class TesteIdentificadorCompetenciasCurriculo {

    @Test
    void identificaNomesESinonimosSemDiferenciarMaiusculasEAcentos() {
        var catalog = List.of(
                new TermosCompetencia(1L, "Gestão de projetos", List.of("gerenciamento de projetos")),
                new TermosCompetencia(2L, "Análise de dados", List.of()),
                new TermosCompetencia(3L, "C++", List.of()));

        var matches = IdentificadorCompetenciasCurriculo.identificar("GERENCIAMENTO DE PROJETOS, analise de\ndados, C++", catalog);

        assertThat(matches).containsExactly(1L, 2L, 3L);
    }

    @Test
    void ignoraTrechosEDeduplicaCompetencias() {
        var catalog = List.of(
                new TermosCompetencia(1L, "Java", List.of()),
                new TermosCompetencia(2L, "Planilhas", List.of("Excel")),
                new TermosCompetencia(3L, "C", List.of()));

        var matches = IdentificadorCompetenciasCurriculo.identificar("JavaScript, planilhas e Excel, C++", catalog);

        assertThat(matches).containsExactly(2L);
    }

    @Test
    void diferenciaSqlDeNoSqlJavaDeJavaScriptECDeCSharpECMaisMais() {
        var catalog = List.of(
                new TermosCompetencia(1L, "Java", List.of()),
                new TermosCompetencia(2L, "JavaScript", List.of()),
                new TermosCompetencia(3L, "Banco de Dados SQL", List.of("SQL")),
                new TermosCompetencia(4L, "C", List.of()),
                new TermosCompetencia(5L, "C++", List.of()),
                new TermosCompetencia(6L, "C#", List.of()));

        var matches = IdentificadorCompetenciasCurriculo.identificar(
                "Experiência com JavaScript, bancos NoSQL e desenvolvimento em C#.", catalog);

        assertThat(matches).containsExactly(2L, 6L);
    }

    @Test
    void naoConfundeSiglaRhDentroDePalavrasMaiores() {
        var catalog = List.of(
                new TermosCompetencia(1L, "Rotinas de Recursos Humanos", List.of("RH", "Recursos Humanos")));

        var semMatch = IdentificadorCompetenciasCurriculo.identificar(
                "Atuação em melhoria contínua, trabalho em equipe e organização de documentos.", catalog);
        var comMatch = IdentificadorCompetenciasCurriculo.identificar(
                "Assistente de RH com foco em admissão e benefícios.", catalog);

        assertThat(semMatch).isEmpty();
        assertThat(comMatch).containsExactly(1L);
    }

    @Test
    void ignoraCompetenciasMencionadasEmFrasesNegativasInteressesFuturosECursosNaoRealizados() {
        var catalog = List.of(
                new TermosCompetencia(1L, "Python", List.of()),
                new TermosCompetencia(2L, "Excel", List.of("Microsoft Excel")),
                new TermosCompetencia(3L, "Gestão de Projetos", List.of()),
                new TermosCompetencia(4L, "Business Intelligence", List.of("Power BI")));

        String texto = """
                Experiência prática com Microsoft Excel.
                Não possuo experiência em Python.
                Interesse em aprender Power BI.
                Pretendo cursar Gestão de Projetos no próximo semestre.
                """;

        assertThat(IdentificadorCompetenciasCurriculo.identificar(texto, catalog)).containsExactly(2L);
        assertThat(IdentificadorCompetenciasCurriculo.identificarDetalhado(texto, catalog))
                .extracting(IdentificadorCompetenciasCurriculo.ResultadoCompetencia::skillId,
                        IdentificadorCompetenciasCurriculo.ResultadoCompetencia::confiabilidade)
                .containsExactly(
                        org.assertj.core.groups.Tuple.tuple(1L, IGNORADA_POR_CONTEXTO),
                        org.assertj.core.groups.Tuple.tuple(2L, IDENTIFICADA),
                        org.assertj.core.groups.Tuple.tuple(3L, IGNORADA_POR_CONTEXTO),
                        org.assertj.core.groups.Tuple.tuple(4L, IGNORADA_POR_CONTEXTO));
    }

    @Test
    void mantemCompetenciaQuandoHaOcorrenciaAfirmativaMesmoExistindoFraseFuturaEmOutroTrecho() {
        var catalog = List.of(
                new TermosCompetencia(1L, "Análise de Dados", List.of()));

        String texto = """
                Experiência: atuação diária com Análise de Dados em planilhas e relatórios.
                Objetivo: pretendo estudar Análise de Dados avançada.
                """;

        assertThat(IdentificadorCompetenciasCurriculo.identificar(texto, catalog)).containsExactly(1L);
    }

    @Test
    void reconhecePalavrasHifenizadasPorQuebraDeLinhaEExpressaoCompostaMultilinha() {
        var catalog = List.of(
                new TermosCompetencia(1L, "Desenvolvimento Front-end", List.of()),
                new TermosCompetencia(2L, "Comunicação", List.of()),
                new TermosCompetencia(3L, "Atendimento ao Cliente", List.of()));

        String texto = "Atuei com desenvolvi-\nmento front-end, excelente comuni-\ncação e atendimento\nao cliente.";

        assertThat(IdentificadorCompetenciasCurriculo.identificar(texto, catalog)).containsExactly(1L, 2L, 3L);
    }

    @Test
    void deduplicaCompetenciaRepetidaEmMultiplasExperiencias() {
        var catalog = List.of(
                new TermosCompetencia(1L, "Excel", List.of("Microsoft Excel", "MS Excel")));

        String texto = """
                Empresa A: uso diário de Excel e tabelas dinâmicas.
                Empresa B: relatórios em Microsoft Excel e MS Excel.
                """;

        assertThat(IdentificadorCompetenciasCurriculo.identificar(texto, catalog)).containsExactly(1L);
    }

    @Test
    void siglasCurtasNaoGeramFalsosPositivosDentroDePalavrasMaiores() {
        var catalog = List.of(
                new TermosCompetencia(1L, "Business Intelligence", List.of("BI")),
                new TermosCompetencia(2L, "Rotinas de Recursos Humanos", List.of("RH")),
                new TermosCompetencia(3L, "Testes de Software", List.of("QA")),
                new TermosCompetencia(4L, "Banco de Dados SQL", List.of("SQL")),
                new TermosCompetencia(5L, "HTML e CSS", List.of("CSS")),
                new TermosCompetencia(6L, "JavaScript", List.of("JS")),
                new TermosCompetencia(7L, "Atendimento ao Cliente", List.of("SAC")),
                new TermosCompetencia(8L, "Educação a Distância", List.of("EAD")),
                new TermosCompetencia(9L, "Tecnologias Educacionais", List.of("AVA")),
                new TermosCompetencia(10L, "Legislação Tributária", List.of("ISS")),
                new TermosCompetencia(11L, "Modelagem de Dados", List.of("MER", "DER"))
        );

        String texto = """
                Ambiente corporativo acolhedor para trabalhar com qualidade, acesso seguro,
                justiça, sacola ecológica, lealdade, avaliar processos, emissão de documentos,
                mercado regional, liderança colaborativa e bancos NoSQL.
                """;

        assertThat(IdentificadorCompetenciasCurriculo.identificar(texto, catalog)).isEmpty();
    }
}
