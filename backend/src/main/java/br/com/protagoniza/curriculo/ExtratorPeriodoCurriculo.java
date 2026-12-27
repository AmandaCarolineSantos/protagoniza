package br.com.protagoniza.curriculo;

import java.time.LocalDate;
import java.util.Locale;
import java.util.Map;
import java.util.Optional;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

final class ExtratorPeriodoCurriculo {

    private static final Map<String, Integer> MESES = Map.ofEntries(
            Map.entry("jan", 1), Map.entry("janeiro", 1), Map.entry("january", 1),
            Map.entry("fev", 2), Map.entry("fevereiro", 2), Map.entry("feb", 2), Map.entry("february", 2),
            Map.entry("mar", 3), Map.entry("marco", 3), Map.entry("march", 3),
            Map.entry("abr", 4), Map.entry("abril", 4), Map.entry("apr", 4), Map.entry("april", 4),
            Map.entry("mai", 5), Map.entry("maio", 5), Map.entry("may", 5),
            Map.entry("jun", 6), Map.entry("junho", 6), Map.entry("june", 6),
            Map.entry("jul", 7), Map.entry("julho", 7), Map.entry("july", 7),
            Map.entry("ago", 8), Map.entry("agosto", 8), Map.entry("aug", 8), Map.entry("august", 8),
            Map.entry("set", 9), Map.entry("setembro", 9), Map.entry("sep", 9), Map.entry("sept", 9), Map.entry("september", 9),
            Map.entry("out", 10), Map.entry("outubro", 10), Map.entry("oct", 10), Map.entry("october", 10),
            Map.entry("nov", 11), Map.entry("novembro", 11), Map.entry("november", 11),
            Map.entry("dez", 12), Map.entry("dezembro", 12), Map.entry("dec", 12), Map.entry("december", 12)
    );

    private static final String TOKEN_MES_NOME = "(?:janeiro|fevereiro|mar[cç]o|abril|maio|junho|julho|agosto|setembro|outubro|novembro|dezembro|"
            + "january|february|march|april|may|june|july|august|september|october|november|december|"
            + "jan|fev|feb|mar|abr|apr|mai|jun|jul|ago|aug|set|sep|sept|out|oct|nov|dez|dec)\\.?";
    private static final String TOKEN_DATA = "(?:(?:0?[1-9]|[12]\\d|3[01])[/.-])?(?:(?:0?[1-9]|1[0-2])[/.-](?:19|20)\\d{2}|"
            + TOKEN_MES_NOME + "(?:\\s+de|\\s*/|\\s*-|\\s+)\\s*(?:19|20)\\d{2}|(?:19|20)\\d{2})";
    private static final String TOKEN_ATUAL = "(?:atual(?:mente)?|presente|present|current|hoje|em\\s+andamento)";

    private static final Pattern INTERVALO = Pattern.compile(
            "(?i)\\b(" + TOKEN_DATA + ")\\s*(?:[-–—]|\\b(?:a|at[eé]|to)\\b)\\s*(" + TOKEN_DATA + "|" + TOKEN_ATUAL + ")\\b");
    private static final Pattern DESDE = Pattern.compile(
            "(?i)\\b(?:desde|since|a\\s+partir\\s+de)\\s+(" + TOKEN_DATA + ")\\b");
    private static final Pattern DATA_DIA_MES_ANO = Pattern.compile("^(0?[1-9]|[12]\\d|3[01])[/.-](0?[1-9]|1[0-2])[/.-]((?:19|20)\\d{2})$");
    private static final Pattern DATA_MES_NUM_ANO = Pattern.compile("^(0?[1-9]|1[0-2])[/.-]((?:19|20)\\d{2})$");
    private static final Pattern DATA_MES_NOME_ANO = Pattern.compile("(?i)^(" + TOKEN_MES_NOME + ")(?:\\s+de|\\s*/|\\s*-|\\s+)\\s*((?:19|20)\\d{2})$");
    private static final Pattern DATA_SOMENTE_ANO = Pattern.compile("^((?:19|20)\\d{2})$");

    private ExtratorPeriodoCurriculo() {
    }

    static Optional<PeriodoExtraido> extrair(String linha) {
        if (linha == null || linha.isBlank()) {
            return Optional.empty();
        }
        Matcher intervalo = INTERVALO.matcher(linha);
        if (intervalo.find()) {
            String bruto = intervalo.group(0).strip();
            String inicioBruto = intervalo.group(1).strip();
            String fimBruto = intervalo.group(2).strip();
            DataInterpretada inicio = interpretarData(inicioBruto);
            boolean atual = ehAtual(fimBruto);
            DataInterpretada fim = atual ? new DataInterpretada(null, false) : interpretarData(fimBruto);
            boolean incompleto = inicio.apenasAno() || (!atual && fim.apenasAno());
            LocalDate inicioData = inicio.data();
            LocalDate fimData = atual ? null : fim.data();
            if (inicioData != null && fimData != null && fimData.isBefore(inicioData)) {
                incompleto = true;
                fimData = null;
            }
            return Optional.of(new PeriodoExtraido(inicioData, fimData, atual, bruto, incompleto,
                    incompleto ? "Período com data parcial (somente ano). Revise antes de importar." : null));
        }

        Matcher desde = DESDE.matcher(linha);
        if (desde.find()) {
            String bruto = desde.group(0).strip();
            DataInterpretada inicio = interpretarData(desde.group(1).strip());
            return Optional.of(new PeriodoExtraido(inicio.data(), null, true, bruto, inicio.apenasAno(),
                    inicio.apenasAno() ? "Período com data parcial (somente ano). Revise antes de importar." : null));
        }

        return Optional.empty();
    }

    static String removerPeriodoDaLinha(String linha, PeriodoExtraido periodo) {
        if (linha == null || periodo == null || periodo.textoOriginal() == null) {
            return linha == null ? "" : linha.strip();
        }
        String sem = linha.replace(periodo.textoOriginal(), " ")
                .replaceAll("\\(\\s*\\)", " ")
                .replaceAll("\\[\\s*\\]", " ")
                .replaceAll("[|•–—\\-]+\\s*$", "")
                .replaceAll("^\\s*[|•–—\\-]+", "")
                .replaceAll("\\s{2,}", " ")
                .strip();
        return sem;
    }

    private static boolean ehAtual(String valor) {
        String norm = NormalizadorTextoCurriculo.normalizarParaComparacao(valor);
        return norm.equals("atual") || norm.equals("atualmente") || norm.equals("presente")
                || norm.equals("present") || norm.equals("current") || norm.equals("hoje")
                || norm.equals("em andamento");
    }

    private static DataInterpretada interpretarData(String valor) {
        String limpo = valor.strip();
        Matcher dma = DATA_DIA_MES_ANO.matcher(limpo);
        if (dma.matches()) {
            int dia = Integer.parseInt(dma.group(1));
            int mes = Integer.parseInt(dma.group(2));
            int ano = Integer.parseInt(dma.group(3));
            try {
                return new DataInterpretada(LocalDate.of(ano, mes, dia), false);
            } catch (RuntimeException ignored) {
                return new DataInterpretada(LocalDate.of(ano, mes, 1), false);
            }
        }
        Matcher ma = DATA_MES_NUM_ANO.matcher(limpo);
        if (ma.matches()) {
            int mes = Integer.parseInt(ma.group(1));
            int ano = Integer.parseInt(ma.group(2));
            return new DataInterpretada(LocalDate.of(ano, mes, 1), false);
        }
        Matcher mna = DATA_MES_NOME_ANO.matcher(limpo);
        if (mna.matches()) {
            String mesNorm = NormalizadorTextoCurriculo.normalizarParaComparacao(mna.group(1));
            Integer mes = MESES.get(mesNorm.toLowerCase(Locale.ROOT));
            int ano = Integer.parseInt(mna.group(2));
            if (mes != null) {
                return new DataInterpretada(LocalDate.of(ano, mes, 1), false);
            }
        }
        Matcher ano = DATA_SOMENTE_ANO.matcher(limpo);
        if (ano.matches()) {
            // Regra 5.1: nunca inventar dia ou mes quando o curriculo informa apenas o ano.
            return new DataInterpretada(null, true);
        }
        return new DataInterpretada(null, true);
    }

    private record DataInterpretada(LocalDate data, boolean apenasAno) {
    }

    record PeriodoExtraido(
            LocalDate startedOn,
            LocalDate endedOn,
            boolean empregoAtual,
            String textoOriginal,
            boolean dataParcial,
            String aviso
    ) {
    }
}
