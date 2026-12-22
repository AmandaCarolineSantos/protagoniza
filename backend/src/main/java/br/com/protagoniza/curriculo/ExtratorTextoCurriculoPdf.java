package br.com.protagoniza.curriculo;

import java.io.IOException;
import java.io.Writer;
import java.nio.charset.StandardCharsets;
import java.util.Arrays;

import org.apache.pdfbox.Loader;
import org.apache.pdfbox.io.MemoryUsageSetting;
import org.apache.pdfbox.io.RandomAccessReadBuffer;
import org.apache.pdfbox.io.ScratchFile;
import org.apache.pdfbox.text.PDFTextStripper;

import static br.com.protagoniza.curriculo.ExcecaoCurriculoPdf.Motivo.INVALID_PDF;
import static br.com.protagoniza.curriculo.ExcecaoCurriculoPdf.Motivo.LIMIT_EXCEEDED;
import static br.com.protagoniza.curriculo.ExcecaoCurriculoPdf.Motivo.NO_TEXT;

final class ExtratorTextoCurriculoPdf {

    private static final byte[] PDF_HEADER = "%PDF-".getBytes(StandardCharsets.US_ASCII);
    static final int MAX_BYTES = 2 * 1024 * 1024;
    private static final int MAX_PAGES = 10;
    private static final int MAX_CHARACTERS = 50_000;
    private static final long MAX_SCRATCH_MEMORY = 4L * 1024 * 1024;
    private static final long MAX_SCRATCH_TOTAL = 32L * 1024 * 1024;

    private ExtratorTextoCurriculoPdf() {
    }

    static String extrair(byte[] content) {
        return extrair(content, MemoryUsageSetting.setupMixed(MAX_SCRATCH_MEMORY, MAX_SCRATCH_TOTAL));
    }

    static String extrair(byte[] content, MemoryUsageSetting memoria) {
        if (content.length > MAX_BYTES) {
            throw new ExcecaoCurriculoPdf(LIMIT_EXCEEDED);
        }
        if (content.length < PDF_HEADER.length
                || !Arrays.equals(content, 0, PDF_HEADER.length, PDF_HEADER, 0, PDF_HEADER.length)) {
            throw new ExcecaoCurriculoPdf(INVALID_PDF);
        }

        try (var scratch = new ScratchFile(memoria);
             var source = new RandomAccessReadBuffer(content);
             var document = Loader.loadPDF(source, () -> scratch)) {
            if (document.getNumberOfPages() > MAX_PAGES) {
                throw new ExcecaoCurriculoPdf(LIMIT_EXCEEDED);
            }
            if (document.isEncrypted()) {
                throw new ExcecaoCurriculoPdf(INVALID_PDF);
            }

            var stripper = new PDFTextStripper();
            stripper.setEndPage(MAX_PAGES);
            var output = new EscritorTextoLimitado();
            stripper.writeText(document, output);
            String text = output.text.toString().strip();
            if (text.isEmpty()) {
                throw new ExcecaoCurriculoPdf(NO_TEXT);
            }
            return text;
        } catch (IOException exception) {
            throw new ExcecaoCurriculoPdf(INVALID_PDF);
        }
    }

    private static final class EscritorTextoLimitado extends Writer {

        private final StringBuilder text = new StringBuilder();

        @Override
        public void write(char[] characters, int offset, int length) {
            if (length > MAX_CHARACTERS - text.length()) {
                throw new ExcecaoCurriculoPdf(LIMIT_EXCEEDED);
            }
            text.append(characters, offset, length);
        }

        @Override
        public void flush() {
        }

        @Override
        public void close() {
        }
    }
}
