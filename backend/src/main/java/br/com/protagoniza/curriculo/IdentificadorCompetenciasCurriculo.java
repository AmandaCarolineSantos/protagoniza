package br.com.protagoniza.curriculo;

import java.text.Normalizer;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.regex.MatchResult;
import java.util.regex.Pattern;
import java.util.stream.Stream;

final class IdentificadorCompetenciasCurriculo {

    private static final Pattern DIACRITICS = Pattern.compile("\\p{M}+");
    private static final Pattern QUEBRA_HIFENIZADA = Pattern.compile("(\\p{L})-\\s*[\\r\\n]+\\s*(\\p{L})");
    private static final Pattern SEPARADOR_CLAUSULA = Pattern.compile("[\\r\\n;!?•▪◦]+|\\.(?!\\p{L}|\\p{N})|\\s+[-–—]\\s+");
    private static final Pattern TOKEN = Pattern.compile("\\.?[\\p{L}\\p{N}]+(?:\\.[\\p{L}\\p{N}]+)*(?:\\+\\+|#)?");

    private static final List<Pattern> PADROES_NEGACAO_OU_FUTURO = List.of(
            Pattern.compile("\\bnao\\s+(?:possuo|tenho|domino|conheco|utilizo|atuo|trabalhei|estudei|realizei|conclui)\\b"),
            Pattern.compile("\\bsem\\s+(?:experiencia|conhecimento|dominio|pratica|vivencia|atuacao)\\b"),
            Pattern.compile("\\bnenhuma\\s+(?:experiencia|pratica|vivencia)\\b"),
            Pattern.compile("\\b(?:interesse|desejo|vontade|objetivo|meta|plano)\\s+(?:em|de)\\s+(?:aprender|estudar|cursar|desenvolver|conhecer|iniciar)\\b"),
            Pattern.compile("\\b(?:pretendo|gostaria\\s+de|quero|busco|planejo|espero)\\s+(?:aprender|estudar|cursar|desenvolver|conhecer|iniciar)\\b"),
            Pattern.compile("\\b(?:curso|formacao|treinamento)\\s+(?:futuro|previsto|planejado|a\\s+realizar|nao\\s+iniciado|ainda\\s+nao\\s+realizado)\\b"),
            Pattern.compile("\\bainda\\s+nao\\s+(?:realizei|conclui|cursei|estudei|iniciei|domino|utilizei)\\b"),
            Pattern.compile("\\b(?:no\\s+experience|without\\s+experience|want\\s+to\\s+learn|interested\\s+in\\s+learning|planning\\s+to\\s+study)\\b")
    );

    private IdentificadorCompetenciasCurriculo() {
    }

    static List<Long> identificar(String text, List<TermosCompetencia> catalog) {
        return identificarDetalhado(text, catalog).stream()
                .filter(resultado -> resultado.confiabilidade() == ConfiabilidadeCompetencia.IDENTIFICADA)
                .map(ResultadoCompetencia::skillId)
                .toList();
    }

    static List<ResultadoCompetencia> identificarDetalhado(String text, List<TermosCompetencia> catalog) {
        if (text == null || text.isBlank() || catalog == null || catalog.isEmpty()) {
            return List.of();
        }
        String semHifenizacao = unirPalavrasHifenizadas(text);
        List<ClausulaNormalizada> clausulas = segmentarClausulas(semHifenizacao);
        String textoCompletoSemContextoNegativo = clausulas.stream()
                .filter(c -> !c.contextoNegativoOuFuturo())
                .map(ClausulaNormalizada::normalizada)
                .filter(s -> !s.isEmpty())
                .reduce((a, b) -> a + " " + b)
                .map(s -> " " + s + " ")
                .orElse(" ");

        Map<Long, ResultadoCompetencia> encontrados = new LinkedHashMap<>();
        for (TermosCompetencia skill : catalog) {
            List<String> termosNormalizados = Stream.concat(Stream.of(skill.name()), skill.synonyms().stream())
                    .map(IdentificadorCompetenciasCurriculo::normalizar)
                    .filter(t -> !t.isEmpty())
                    .distinct()
                    .toList();
            if (termosNormalizados.isEmpty()) {
                continue;
            }
            boolean encontradaEmContextoValido = termosNormalizados.stream()
                    .anyMatch(term -> textoCompletoSemContextoNegativo.contains(" " + term + " "));
            if (encontradaEmContextoValido) {
                encontrados.put(skill.skillId(), new ResultadoCompetencia(
                        skill.skillId(), skill.name(), ConfiabilidadeCompetencia.IDENTIFICADA));
                continue;
            }
            boolean encontradaApenasEmContextoNegativo = clausulas.stream()
                    .filter(ClausulaNormalizada::contextoNegativoOuFuturo)
                    .map(c -> " " + c.normalizada() + " ")
                    .anyMatch(norm -> termosNormalizados.stream().anyMatch(term -> norm.contains(" " + term + " ")));
            if (encontradaApenasEmContextoNegativo) {
                encontrados.put(skill.skillId(), new ResultadoCompetencia(
                        skill.skillId(), skill.name(), ConfiabilidadeCompetencia.IGNORADA_POR_CONTEXTO));
            }
        }

        return encontrados.values().stream()
                .sorted(java.util.Comparator.comparingLong(ResultadoCompetencia::skillId))
                .toList();
    }

    static String unirPalavrasHifenizadas(String text) {
        return QUEBRA_HIFENIZADA.matcher(text).replaceAll("$1$2");
    }

    static String normalizar(String text) {
        if (text == null || text.isBlank()) {
            return "";
        }
        String semHifenizacao = unirPalavrasHifenizadas(text);
        String decomposed = Normalizer.normalize(semHifenizacao.toLowerCase(Locale.ROOT), Normalizer.Form.NFD);
        String withoutAccents = DIACRITICS.matcher(decomposed).replaceAll("");
        return String.join(" ", TOKEN.matcher(withoutAccents).results().map(MatchResult::group).toList());
    }

    private static List<ClausulaNormalizada> segmentarClausulas(String text) {
        String[] partes = SEPARADOR_CLAUSULA.split(text);
        List<ClausulaNormalizada> resultado = new ArrayList<>(partes.length);
        for (String parte : partes) {
            String norm = normalizar(parte);
            if (!norm.isEmpty()) {
                boolean negativoOuFuturo = PADROES_NEGACAO_OU_FUTURO.stream().anyMatch(p -> p.matcher(norm).find());
                resultado.add(new ClausulaNormalizada(norm, negativoOuFuturo));
            }
        }
        return resultado;
    }

    private record ClausulaNormalizada(String normalizada, boolean contextoNegativoOuFuturo) {
    }

    enum ConfiabilidadeCompetencia {
        IDENTIFICADA,
        IGNORADA_POR_CONTEXTO
    }

    record ResultadoCompetencia(long skillId, String name, ConfiabilidadeCompetencia confiabilidade) {
    }

    record TermosCompetencia(long skillId, String name, List<String> synonyms) {
        TermosCompetencia {
            synonyms = List.copyOf(synonyms);
        }
    }
}
