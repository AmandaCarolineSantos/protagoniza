package br.com.protagoniza.curriculo;

import java.time.LocalDate;
import java.util.List;
import java.util.stream.IntStream;

import br.com.protagoniza.curriculo.GeradorPdfCurriculo.ConteudoCurriculoPdf;
import br.com.protagoniza.curriculo.GeradorPdfCurriculo.ItemCertificacaoPdf;
import br.com.protagoniza.curriculo.GeradorPdfCurriculo.ItemExperienciaPdf;
import br.com.protagoniza.curriculo.GeradorPdfCurriculo.ItemFormacaoPdf;
import br.com.protagoniza.curriculo.GeradorPdfCurriculo.ItemIdiomaPdf;
import br.com.protagoniza.curriculo.ServicoMeuCurriculo.ModeloCurriculo;
import org.apache.pdfbox.Loader;
import org.apache.pdfbox.pdmodel.common.PDRectangle;
import org.apache.pdfbox.text.PDFTextStripper;
import org.junit.jupiter.api.Test;

import static org.assertj.core.api.Assertions.assertThat;

class TesteGeradorPdfCurriculo {

    @Test
    void geraOsTresModelosComTextoSelecionavelEAcentuacaoEmA4() throws Exception {
        for (ModeloCurriculo modelo : ModeloCurriculo.values()) {
            var conteudo = new ConteudoCurriculoPdf(
                    modelo,
                    "Fernanda Oliveira Conceição",
                    "fernanda@example.test",
                    "(11) 99999-0000",
                    "Recife - PE",
                    List.of("https://linkedin.com/in/fernanda"),
                    "Atuar como Analista Financeira com foco em organização e precisão.",
                    "Profissional dedicada à conciliação bancária, análise de custos e elaboração de relatórios.",
                    List.of(new ItemExperienciaPdf("Assistente Financeira", "Empresa Exemplo",
                            LocalDate.of(2022, 1, 1), LocalDate.of(2025, 6, 1),
                            "Conciliação bancária diária e emissão de relatórios em Excel.")),
                    List.of(new ItemFormacaoPdf("Universidade Federal Exemplo", "Ciências Contábeis",
                            "GRADUACAO", "CONCLUIDO", LocalDate.of(2018, 2, 1), LocalDate.of(2021, 12, 1))),
                    List.of("Conciliação Bancária", "Excel", "Comunicação"),
                    List.of(new ItemCertificacaoPdf("Excel Avançado", "Fundação Bradesco", 40, LocalDate.of(2024, 5, 1), null)),
                    List.of(new ItemIdiomaPdf("Inglês", "INTERMEDIARIO")),
                    "Projeto de organização financeira comunitária."
            );

            byte[] pdf = GeradorPdfCurriculo.gerar(conteudo);
            assertThat(pdf).isNotEmpty();

            try (var doc = Loader.loadPDF(pdf)) {
                assertThat(doc.getNumberOfPages()).isGreaterThanOrEqualTo(1);
                PDRectangle box = doc.getPage(0).getMediaBox();
                assertThat(box.getWidth()).isCloseTo(PDRectangle.A4.getWidth(), org.assertj.core.data.Offset.offset(1f));
                assertThat(box.getHeight()).isCloseTo(PDRectangle.A4.getHeight(), org.assertj.core.data.Offset.offset(1f));

                String extraido = new PDFTextStripper().getText(doc);
                assertThat(extraido).contains("Fernanda Oliveira Conceição");
                assertThat(extraido).contains("Conciliação Bancária");
                assertThat(extraido).contains("Ciências Contábeis");
                assertThat(extraido).contains("Inglês (Intermediário)");
            }
        }
    }

    @Test
    void omiteSecoesVaziasEPaginaCorretamenteConteudoLongo() throws Exception {
        List<ItemExperienciaPdf> muitasExperiencias = IntStream.rangeClosed(1, 12)
                .mapToObj(i -> new ItemExperienciaPdf(
                        "Cargo Exemplo " + i,
                        "Empresa " + i,
                        LocalDate.of(2015 + (i % 8), 1, 1),
                        LocalDate.of(2016 + (i % 8), 12, 1),
                        "Atuação com planejamento operacional, elaboração de relatórios gerenciais e atendimento estruturado aos clientes internos e externos no ciclo " + i + "."))
                .toList();

        var conteudo = new ConteudoCurriculoPdf(
                ModeloCurriculo.PRIMEIRO_EMPREGO,
                "Júlia Mendes",
                "julia@example.test",
                null,
                null,
                List.of(),
                "Ingressar na área de Administração e Gestão.",
                null,
                muitasExperiencias,
                List.of(),
                List.of("Organização", "Comunicação"),
                List.of(),
                List.of(),
                null
        );

        byte[] pdf = GeradorPdfCurriculo.gerar(conteudo);
        try (var doc = Loader.loadPDF(pdf)) {
            assertThat(doc.getNumberOfPages()).isGreaterThanOrEqualTo(2);
            String texto = new PDFTextStripper().getText(doc);
            assertThat(texto).contains("Júlia Mendes");
            assertThat(texto).doesNotContain("Formação acadêmica");
            assertThat(texto).doesNotContain("Cursos e certificações");
            assertThat(texto).doesNotContain("Idiomas");
        }
    }
}
