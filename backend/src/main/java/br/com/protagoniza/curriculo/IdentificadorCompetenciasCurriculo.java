package br.com.protagoniza.curriculo;

import java.text.Normalizer;
import java.util.List;
import java.util.Locale;
import java.util.regex.MatchResult;
import java.util.regex.Pattern;
import java.util.stream.Stream;

final class IdentificadorCompetenciasCurriculo {

    private static final Pattern DIACRITICS = Pattern.compile("\\p{M}+");
    private static final Pattern TOKEN = Pattern.compile("\\.?[\\p{L}\\p{N}]+(?:\\.[\\p{L}\\p{N}]+)*(?:\\+\\+|#)?");

    private IdentificadorCompetenciasCurriculo() {
    }

    static List<Long> identificar(String text, List<TermosCompetencia> catalog) {
        String normalizedText = " " + normalizar(text) + " ";
        return catalog.stream()
                .filter(skill -> Stream.concat(Stream.of(skill.name()), skill.synonyms().stream())
                        .map(IdentificadorCompetenciasCurriculo::normalizar)
                        .anyMatch(term -> !term.isEmpty() && normalizedText.contains(" " + term + " ")))
                .map(TermosCompetencia::skillId)
                .distinct()
                .sorted()
                .toList();
    }

    private static String normalizar(String text) {
        String decomposed = Normalizer.normalize(text.toLowerCase(Locale.ROOT), Normalizer.Form.NFD);
        String withoutAccents = DIACRITICS.matcher(decomposed).replaceAll("");
        return String.join(" ", TOKEN.matcher(withoutAccents).results().map(MatchResult::group).toList());
    }

    record TermosCompetencia(long skillId, String name, List<String> synonyms) {
        TermosCompetencia {
            synonyms = List.copyOf(synonyms);
        }
    }
}
