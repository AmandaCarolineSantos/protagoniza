package br.com.protagoniza.curriculo;

import java.awt.Color;
import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;

import br.com.protagoniza.curriculo.ServicoMeuCurriculo.ModeloCurriculo;
import org.apache.pdfbox.pdmodel.PDDocument;
import org.apache.pdfbox.pdmodel.PDPage;
import org.apache.pdfbox.pdmodel.PDPageContentStream;
import org.apache.pdfbox.pdmodel.common.PDRectangle;
import org.apache.pdfbox.pdmodel.font.PDFont;
import org.apache.pdfbox.pdmodel.font.PDType1Font;
import org.apache.pdfbox.pdmodel.font.Standard14Fonts;
import org.apache.pdfbox.pdmodel.font.encoding.WinAnsiEncoding;

final class GeradorPdfCurriculo {

    private static final float MARGEM_X = 48f;
    private static final float MARGEM_TOPO = 50f;
    private static final float MARGEM_BASE = 48f;
    private static final float LARGURA_UTIL = PDRectangle.A4.getWidth() - (2 * MARGEM_X);
    private static final DateTimeFormatter MES_ANO = DateTimeFormatter.ofPattern("MM/yyyy", Locale.ROOT);

    private static final Color TEXTO_PRINCIPAL = new Color(30, 41, 59);
    private static final Color TEXTO_SECUNDARIO = new Color(71, 85, 105);
    private static final Color ROXO_PRIMARIO = new Color(109, 40, 217);
    private static final Color ROXO_SUAVE = new Color(245, 243, 255);
    private static final Color LINHA_DIVISORA = new Color(203, 213, 225);
    private static final Color LINHA_ROXA = new Color(196, 181, 253);

    private GeradorPdfCurriculo() {
    }

    static byte[] gerar(ConteudoCurriculoPdf dados) throws IOException {
        try (var documento = new PDDocument(); var saida = new ByteArrayOutputStream()) {
            var fonteNormal = new PDType1Font(Standard14Fonts.FontName.HELVETICA);
            var fonteNegrito = new PDType1Font(Standard14Fonts.FontName.HELVETICA_BOLD);
            var fonteItalico = new PDType1Font(Standard14Fonts.FontName.HELVETICA_OBLIQUE);

            var escritor = new EscritorA4(documento, dados.modelo(), fonteNormal, fonteNegrito, fonteItalico);
            escritor.escreverCabecalho(dados);

            if (dados.modelo() == ModeloCurriculo.PRIMEIRO_EMPREGO) {
                escreverSecaoTexto(escritor, "Objetivo profissional", dados.objetivo());
                escreverSecaoTexto(escritor, "Resumo profissional", dados.resumo());
                escreverSecaoFormacoes(escritor, dados.formacoes());
                escreverSecaoCompetencias(escritor, dados.competencias());
                escreverSecaoCertificacoes(escritor, dados.certificacoes());
                escreverSecaoTexto(escritor, "Projetos e atividades relevantes", dados.projetos());
                escreverSecaoIdiomas(escritor, dados.idiomas());
                escreverSecaoExperiencias(escritor, dados.experiencias());
            } else {
                escreverSecaoTexto(escritor, "Objetivo profissional", dados.objetivo());
                escreverSecaoTexto(escritor, "Resumo profissional", dados.resumo());
                escreverSecaoExperiencias(escritor, dados.experiencias());
                escreverSecaoFormacoes(escritor, dados.formacoes());
                escreverSecaoCompetencias(escritor, dados.competencias());
                escreverSecaoCertificacoes(escritor, dados.certificacoes());
                escreverSecaoIdiomas(escritor, dados.idiomas());
                escreverSecaoTexto(escritor, "Projetos profissionais ou acadêmicos", dados.projetos());
            }

            escritor.fechar();
            documento.save(saida);
            return saida.toByteArray();
        }
    }

    private static void escreverSecaoTexto(EscritorA4 escritor, String titulo, String texto) throws IOException {
        if (texto == null || texto.isBlank()) {
            return;
        }
        escritor.escreverTituloSecao(titulo);
        for (String paragrafo : texto.split("\\R+")) {
            if (!paragrafo.isBlank()) {
                escritor.escreverParagrafo(paragrafo.strip(), 10.2f, TEXTO_PRINCIPAL, false);
            }
        }
        escritor.espaco(8f);
    }

    private static void escreverSecaoExperiencias(EscritorA4 escritor, List<ItemExperienciaPdf> itens) throws IOException {
        if (itens == null || itens.isEmpty()) {
            return;
        }
        escritor.escreverTituloSecao("Experiência profissional");
        for (ItemExperienciaPdf exp : itens) {
            escritor.garantirEspacoMinimo(42f);
            String cabecalho = exp.empresa() != null && !exp.empresa().isBlank()
                    ? exp.cargo() + " — " + exp.empresa()
                    : exp.cargo();
            escritor.escreverParagrafo(cabecalho, 10.8f, TEXTO_PRINCIPAL, true);
            String periodo = formatarPeriodo(exp.inicio(), exp.fim(), true);
            if (!periodo.isBlank()) {
                escritor.escreverParagrafo(periodo, 9.4f, TEXTO_SECUNDARIO, false);
            }
            if (exp.descricao() != null && !exp.descricao().isBlank()) {
                for (String linha : exp.descricao().split("\\R+")) {
                    if (!linha.isBlank()) {
                        escritor.escreverParagrafo("- " + linha.strip().replaceFirst("^[•\\-*·]\\s*", ""), 9.8f, TEXTO_PRINCIPAL, false);
                    }
                }
            }
            escritor.espaco(6f);
        }
    }

    private static void escreverSecaoFormacoes(EscritorA4 escritor, List<ItemFormacaoPdf> itens) throws IOException {
        if (itens == null || itens.isEmpty()) {
            return;
        }
        escritor.escreverTituloSecao("Formação acadêmica");
        for (ItemFormacaoPdf f : itens) {
            escritor.garantirEspacoMinimo(34f);
            escritor.escreverParagrafo(f.curso() + " (" + rotuloNivel(f.nivel()) + ")", 10.5f, TEXTO_PRINCIPAL, true);
            String detalhes = f.instituicao() + " · " + rotuloSituacao(f.situacao());
            String periodo = formatarPeriodo(f.inicio(), f.fim(), "EM_ANDAMENTO".equals(f.situacao()));
            if (!periodo.isBlank()) {
                detalhes = detalhes + " · " + periodo;
            }
            escritor.escreverParagrafo(detalhes, 9.5f, TEXTO_SECUNDARIO, false);
            escritor.espaco(6f);
        }
    }

    private static void escreverSecaoCompetencias(EscritorA4 escritor, List<String> competencias) throws IOException {
        if (competencias == null || competencias.isEmpty()) {
            return;
        }
        escritor.escreverTituloSecao("Competências");
        escritor.escreverParagrafo(String.join("  ·  ", competencias), 10f, TEXTO_PRINCIPAL, false);
        escritor.espaco(8f);
    }

    private static void escreverSecaoCertificacoes(EscritorA4 escritor, List<ItemCertificacaoPdf> itens) throws IOException {
        if (itens == null || itens.isEmpty()) {
            return;
        }
        escritor.escreverTituloSecao("Cursos e certificações");
        for (ItemCertificacaoPdf c : itens) {
            var detalhes = new ArrayList<String>();
            if (c.instituicao() != null && !c.instituicao().isBlank()) {
                detalhes.add(c.instituicao());
            }
            if (c.cargaHoraria() != null) {
                detalhes.add(c.cargaHoraria() + "h");
            }
            if (c.dataConclusao() != null) {
                detalhes.add(MES_ANO.format(c.dataConclusao()));
            }
            String linha = "- " + c.nome() + (detalhes.isEmpty() ? "" : " — " + String.join(" · ", detalhes));
            escritor.escreverParagrafo(linha, 9.8f, TEXTO_PRINCIPAL, false);
            if (c.linkCredencial() != null && !c.linkCredencial().isBlank()) {
                escritor.escreverParagrafo("  Credencial: " + c.linkCredencial(), 8.8f, TEXTO_SECUNDARIO, false);
            }
        }
        escritor.espaco(7f);
    }

    private static void escreverSecaoIdiomas(EscritorA4 escritor, List<ItemIdiomaPdf> itens) throws IOException {
        if (itens == null || itens.isEmpty()) {
            return;
        }
        escritor.escreverTituloSecao("Idiomas");
        List<String> formatados = itens.stream()
                .map(i -> i.idioma() + " (" + rotuloIdioma(i.nivel()) + ")")
                .toList();
        escritor.escreverParagrafo(String.join("  ·  ", formatados), 10f, TEXTO_PRINCIPAL, false);
        escritor.espaco(8f);
    }

    private static String formatarPeriodo(LocalDate inicio, LocalDate fim, boolean exibirAtualSeSemFim) {
        if (inicio == null && fim == null) {
            return "";
        }
        if (inicio != null && fim != null) {
            return MES_ANO.format(inicio) + " – " + MES_ANO.format(fim);
        }
        if (inicio != null) {
            return MES_ANO.format(inicio) + (exibirAtualSeSemFim ? " – Atual" : "");
        }
        return "Até " + MES_ANO.format(fim);
    }

    private static String rotuloNivel(String nivel) {
        return switch (nivel) {
            case "ENSINO_MEDIO" -> "Ensino Médio";
            case "TECNICO" -> "Técnico";
            case "GRADUACAO" -> "Graduação";
            case "POS_GRADUACAO" -> "Pós-graduação";
            case "MESTRADO" -> "Mestrado";
            case "DOUTORADO" -> "Doutorado";
            default -> "Outro";
        };
    }

    private static String rotuloSituacao(String situacao) {
        return switch (situacao) {
            case "CONCLUIDO" -> "Concluído";
            case "EM_ANDAMENTO" -> "Em andamento";
            case "INTERROMPIDO" -> "Interrompido";
            default -> situacao;
        };
    }

    private static String rotuloIdioma(String nivel) {
        return switch (nivel) {
            case "BASICO" -> "Básico";
            case "INTERMEDIARIO" -> "Intermediário";
            case "AVANCADO" -> "Avançado";
            case "FLUENTE" -> "Fluente";
            case "NATIVO" -> "Nativo";
            default -> nivel;
        };
    }

    static String sanitizarWinAnsi(String texto) {
        if (texto == null) {
            return "";
        }
        var sb = new StringBuilder(texto.length());
        for (int i = 0; i < texto.length(); i++) {
            char c = texto.charAt(i);
            if (c == '\t') {
                sb.append("  ");
            } else if (c >= 32 && WinAnsiEncoding.INSTANCE.contains(c)) {
                sb.append(c);
            } else if (c == '–' || c == '—') {
                sb.append('-');
            } else if (c == '•' || c == '▪' || c == '◦') {
                sb.append('\u00B7');
            } else if (c == '\u00A0') {
                sb.append(' ');
            }
        }
        return sb.toString();
    }

    private static final class EscritorA4 {
        private final PDDocument documento;
        private final ModeloCurriculo modelo;
        private final PDFont normal;
        private final PDFont negrito;
        private final PDFont italico;
        private PDPageContentStream stream;
        private float y;

        EscritorA4(PDDocument documento, ModeloCurriculo modelo, PDFont normal, PDFont negrito, PDFont italico) throws IOException {
            this.documento = documento;
            this.modelo = modelo;
            this.normal = normal;
            this.negrito = negrito;
            this.italico = italico;
            novaPagina();
        }

        void escreverCabecalho(ConteudoCurriculoPdf dados) throws IOException {
            if (modelo == ModeloCurriculo.MODERNO) {
                stream.setNonStrokingColor(ROXO_PRIMARIO);
                stream.addRect(0, PDRectangle.A4.getHeight() - 14f, PDRectangle.A4.getWidth(), 14f);
                stream.fill();
            } else if (modelo == ModeloCurriculo.PRIMEIRO_EMPREGO) {
                stream.setNonStrokingColor(ROXO_SUAVE);
                stream.addRect(MARGEM_X - 10f, y - 54f, LARGURA_UTIL + 20f, 68f);
                stream.fill();
            }

            Color corNome = modelo == ModeloCurriculo.PROFISSIONAL_ATS ? TEXTO_PRINCIPAL : ROXO_PRIMARIO;
            escreverParagrafo(dados.nome(), 18f, corNome, true);

            List<String> contatos = new ArrayList<>();
            if (dados.email() != null && !dados.email().isBlank()) {
                contatos.add(dados.email());
            }
            if (dados.telefone() != null && !dados.telefone().isBlank()) {
                contatos.add(dados.telefone());
            }
            if (dados.cidadeEstado() != null && !dados.cidadeEstado().isBlank()) {
                contatos.add(dados.cidadeEstado());
            }
            if (!contatos.isEmpty()) {
                escreverParagrafo(String.join("  |  ", contatos), 9.6f, TEXTO_SECUNDARIO, false);
            }
            if (dados.links() != null && !dados.links().isEmpty()) {
                escreverParagrafo(String.join("  |  ", dados.links()), 9.0f, TEXTO_SECUNDARIO, false);
            }
            espaco(8f);
            desenharLinha(modelo == ModeloCurriculo.PROFISSIONAL_ATS ? LINHA_DIVISORA : LINHA_ROXA, 1f);
            espaco(10f);
        }

        void escreverTituloSecao(String titulo) throws IOException {
            garantirEspacoMinimo(36f);
            Color corTitulo = modelo == ModeloCurriculo.PROFISSIONAL_ATS ? TEXTO_PRINCIPAL : ROXO_PRIMARIO;
            String textoTitulo = modelo == ModeloCurriculo.PROFISSIONAL_ATS ? titulo.toUpperCase(Locale.ROOT) : titulo;
            escreverParagrafo(textoTitulo, 11.5f, corTitulo, true);
            desenharLinha(modelo == ModeloCurriculo.PROFISSIONAL_ATS ? LINHA_DIVISORA : LINHA_ROXA, 0.7f);
            espaco(6f);
        }

        void escreverParagrafo(String texto, float tamanho, Color cor, boolean usarNegrito) throws IOException {
            PDFont fonte = usarNegrito ? negrito : normal;
            float alturaLinha = tamanho * 1.42f;
            List<String> linhas = quebrarLinhas(sanitizarWinAnsi(texto), fonte, tamanho, LARGURA_UTIL);
            for (String linha : linhas) {
                garantirEspacoMinimo(alturaLinha);
                stream.beginText();
                stream.setNonStrokingColor(cor);
                stream.setFont(fonte, tamanho);
                stream.newLineAtOffset(MARGEM_X, y);
                stream.showText(linha);
                stream.endText();
                y -= alturaLinha;
            }
        }

        void espaco(float pontos) throws IOException {
            if (y - pontos < MARGEM_BASE) {
                novaPagina();
            } else {
                y -= pontos;
            }
        }

        void garantirEspacoMinimo(float alturaNecessaria) throws IOException {
            if (y - alturaNecessaria < MARGEM_BASE) {
                novaPagina();
            }
        }

        private void desenharLinha(Color cor, float espessura) throws IOException {
            stream.setStrokingColor(cor);
            stream.setLineWidth(espessura);
            stream.moveTo(MARGEM_X, y + 4f);
            stream.lineTo(MARGEM_X + LARGURA_UTIL, y + 4f);
            stream.stroke();
        }

        private void novaPagina() throws IOException {
            if (stream != null) {
                stream.close();
            }
            var pagina = new PDPage(PDRectangle.A4);
            documento.addPage(pagina);
            stream = new PDPageContentStream(documento, pagina);
            y = PDRectangle.A4.getHeight() - MARGEM_TOPO;
        }

        void fechar() throws IOException {
            if (stream != null) {
                stream.close();
                stream = null;
            }
        }

        private static List<String> quebrarLinhas(String texto, PDFont fonte, float tamanho, float larguraMax) throws IOException {
            List<String> resultado = new ArrayList<>();
            if (texto.isBlank()) {
                return resultado;
            }
            String[] palavras = texto.split("\\s+");
            var linhaAtual = new StringBuilder();
            for (String palavra : palavras) {
                String candidata = linhaAtual.isEmpty() ? palavra : linhaAtual + " " + palavra;
                float largura = fonte.getStringWidth(candidata) / 1000f * tamanho;
                if (largura <= larguraMax || linhaAtual.isEmpty()) {
                    linhaAtual.setLength(0);
                    linhaAtual.append(candidata);
                } else {
                    resultado.add(linhaAtual.toString());
                    linhaAtual.setLength(0);
                    linhaAtual.append(palavra);
                }
            }
            if (!linhaAtual.isEmpty()) {
                resultado.add(linhaAtual.toString());
            }
            return resultado;
        }
    }

    record ItemExperienciaPdf(String cargo, String empresa, LocalDate inicio, LocalDate fim, String descricao) {
    }

    record ItemFormacaoPdf(String instituicao, String curso, String nivel, String situacao, LocalDate inicio, LocalDate fim) {
    }

    record ItemCertificacaoPdf(String nome, String instituicao, Integer cargaHoraria, LocalDate dataConclusao, String linkCredencial) {
    }

    record ItemIdiomaPdf(String idioma, String nivel) {
    }

    record ConteudoCurriculoPdf(
            ModeloCurriculo modelo,
            String nome,
            String email,
            String telefone,
            String cidadeEstado,
            List<String> links,
            String objetivo,
            String resumo,
            List<ItemExperienciaPdf> experiencias,
            List<ItemFormacaoPdf> formacoes,
            List<String> competencias,
            List<ItemCertificacaoPdf> certificacoes,
            List<ItemIdiomaPdf> idiomas,
            String projetos
    ) {
    }
}
