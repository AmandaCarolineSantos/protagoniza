package br.com.protagoniza.curriculo;

import java.text.Normalizer;
import java.util.Locale;
import java.util.regex.Pattern;

public final class NormalizadorTextoCurriculo {

    private static final Pattern DIACRITICOS = Pattern.compile("\\p{M}+");
    private static final Pattern HIFEN_QUEBRA = Pattern.compile("(?<=\\p{L})-\\s*\\n\\s*(?=\\p{L})");
    private static final Pattern ESPACOS_HORIZONTAIS = Pattern.compile("[ \\t\\x0B\\f\\u00A0]+");
    private static final Pattern QUEBRAS_EXCESSIVAS = Pattern.compile("\\n{3,}");
    private static final Pattern CARACTERES_CONTROLE = Pattern.compile("[\\x00-\\x08\\x0E-\\x1F\\x7F]");
    private static final Pattern NAO_ALFANUMERICO = Pattern.compile("[^a-z0-9]+");

    private NormalizadorTextoCurriculo() {
    }

    public static String normalizarTexto(String texto) {
        if (texto == null || texto.isBlank()) {
            return "";
        }
        String limpo = texto.replace("\r\n", "\n").replace('\r', '\n');
        limpo = CARACTERES_CONTROLE.matcher(limpo).replaceAll("");
        limpo = HIFEN_QUEBRA.matcher(limpo).replaceAll("");
        String[] linhas = limpo.split("\n", -1);
        var resultado = new StringBuilder(limpo.length());
        for (int i = 0; i < linhas.length; i++) {
            String linha = ESPACOS_HORIZONTAIS.matcher(linhas[i]).replaceAll(" ").strip();
            if (i > 0) {
                resultado.append('\n');
            }
            resultado.append(linha);
        }
        return QUEBRAS_EXCESSIVAS.matcher(resultado.toString()).replaceAll("\n\n").strip();
    }

    public static String normalizarParaComparacao(String valor) {
        if (valor == null || valor.isBlank()) {
            return "";
        }
        String semAcento = DIACRITICOS.matcher(Normalizer.normalize(valor, Normalizer.Form.NFD)).replaceAll("");
        return NAO_ALFANUMERICO.matcher(semAcento.toLowerCase(Locale.ROOT)).replaceAll(" ").strip();
    }

    public static String removerMarcador(String linha) {
        if (linha == null) {
            return "";
        }
        return linha.replaceFirst("^[•▪◦‣–—\\-*·]+\\s*", "").strip();
    }
}
