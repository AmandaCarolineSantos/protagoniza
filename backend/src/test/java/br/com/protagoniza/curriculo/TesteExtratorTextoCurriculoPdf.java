package br.com.protagoniza.curriculo;

import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.nio.file.Path;

import org.apache.pdfbox.pdmodel.PDDocument;
import org.apache.pdfbox.io.MemoryUsageSetting;
import org.apache.pdfbox.pdmodel.PDPage;
import org.apache.pdfbox.pdmodel.PDPageContentStream;
import org.apache.pdfbox.pdmodel.font.PDType1Font;
import org.apache.pdfbox.pdmodel.font.Standard14Fonts;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.io.TempDir;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatExceptionOfType;

class TesteExtratorTextoCurriculoPdf {

    @Test
    void fechaAreaTemporariaEmSucessoEEmFalha(@TempDir Path pasta) throws IOException {
        var disco = MemoryUsageSetting.setupTempFileOnly(32L * 1024 * 1024).setTempDir(pasta.toFile());
        assertThat(ExtratorTextoCurriculoPdf.extrair(gerarPdf(1, "Competência fictícia"), disco))
                .contains("Competência fictícia");
        assertThat(pasta).isEmptyDirectory();
        assertThatExceptionOfType(ExcecaoCurriculoPdf.class)
                .isThrownBy(() -> ExtratorTextoCurriculoPdf.extrair(gerarPdf(1, ""), disco));
        assertThat(pasta).isEmptyDirectory();
        assertThatExceptionOfType(ExcecaoCurriculoPdf.class)
                .isThrownBy(() -> ExtratorTextoCurriculoPdf.extrair("%PDF-1.7".getBytes(StandardCharsets.US_ASCII), disco));
        assertThat(pasta).isEmptyDirectory();
    }

    @Test
    void extraiTextoSelecionavelDePdfReal() throws IOException {
        assertThat(ExtratorTextoCurriculoPdf.extrair(gerarPdf(1, "Conhecimento em gestão de projetos")))
                .contains("gestão de projetos");
    }

    @Test
    void rejeitaArquivoQueNaoEhPdf() {
        assertThatExceptionOfType(ExcecaoCurriculoPdf.class)
                .isThrownBy(() -> ExtratorTextoCurriculoPdf.extrair("Not a PDF".getBytes(StandardCharsets.US_ASCII)))
                .extracting(ExcecaoCurriculoPdf::motivo)
                .isEqualTo(ExcecaoCurriculoPdf.Motivo.INVALID_PDF);
    }

    @Test
    void rejeitaPdfTruncadoMesmoComAssinaturaValida() {
        assertThatExceptionOfType(ExcecaoCurriculoPdf.class)
                .isThrownBy(() -> ExtratorTextoCurriculoPdf.extrair("%PDF-1.7\n".getBytes(StandardCharsets.US_ASCII)))
                .extracting(ExcecaoCurriculoPdf::motivo)
                .isEqualTo(ExcecaoCurriculoPdf.Motivo.INVALID_PDF);
    }

    @Test
    void rejeitaArquivoAcimaDoLimiteDeBytes() {
        assertThatExceptionOfType(ExcecaoCurriculoPdf.class)
                .isThrownBy(() -> ExtratorTextoCurriculoPdf.extrair(new byte[2 * 1024 * 1024 + 1]))
                .extracting(ExcecaoCurriculoPdf::motivo)
                .isEqualTo(ExcecaoCurriculoPdf.Motivo.LIMIT_EXCEEDED);
    }

    @Test
    void rejeitaDocumentoAcimaDoLimiteDePaginas() throws IOException {
        byte[] resume = gerarPdf(11, "Resume");

        assertThatExceptionOfType(ExcecaoCurriculoPdf.class)
                .isThrownBy(() -> ExtratorTextoCurriculoPdf.extrair(resume))
                .extracting(ExcecaoCurriculoPdf::motivo)
                .isEqualTo(ExcecaoCurriculoPdf.Motivo.LIMIT_EXCEEDED);
    }

    @Test
    void informaQuandoPdfNaoTemTextoExtraivel() throws IOException {
        byte[] resume = gerarPdf(1, "");

        assertThatExceptionOfType(ExcecaoCurriculoPdf.class)
                .isThrownBy(() -> ExtratorTextoCurriculoPdf.extrair(resume))
                .extracting(ExcecaoCurriculoPdf::motivo)
                .isEqualTo(ExcecaoCurriculoPdf.Motivo.NO_TEXT);
    }

    private byte[] gerarPdf(int pages, String text) throws IOException {
        try (var document = new PDDocument(); var bytes = new ByteArrayOutputStream()) {
            for (int index = 0; index < pages; index++) {
                document.addPage(new PDPage());
            }
            if (!text.isEmpty()) {
                try (var stream = new PDPageContentStream(document, document.getPage(0))) {
                    stream.beginText();
                    stream.setFont(new PDType1Font(Standard14Fonts.FontName.HELVETICA), 12);
                    stream.newLineAtOffset(72, 720);
                    stream.showText(text);
                    stream.endText();
                }
            }
            document.save(bytes);
            return bytes.toByteArray();
        }
    }
}
