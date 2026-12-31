package br.com.protagoniza.curriculo;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Optional;
import java.util.Set;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

import br.com.protagoniza.curriculo.ExtratorPeriodoCurriculo.PeriodoExtraido;
import br.com.protagoniza.curriculo.IdentificadorSecoesCurriculo.Secao;

final class ExtratorDadosCurriculo {

    enum ConfiabilidadeDado {
        IDENTIFICADA,
        INCOMPLETA,
        REVISAO
    }

    private static final Pattern EMAIL = Pattern.compile("[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\\.[A-Za-z]{2,}");
    private static final Pattern TELEFONE = Pattern.compile("(?:\\+?55\\s*)?(?:\\(?\\d{2}\\)?\\s*)?(?:9\\s*)?\\d{4}[-.\\s]?\\d{4}");
    private static final Pattern URL_PROFISSIONAL = Pattern.compile(
            "(?i)(?:https?://)?(?:www\\.)?(?:linkedin\\.com/in/[A-Za-z0-9\\-_%]+|github\\.com/[A-Za-z0-9\\-_.]+|[a-z0-9\\-]+\\.(?:dev|io|me|com\\.br|com|org|net)(?:/[^\\s,;]*)?)");
    private static final Pattern CIDADE_UF = Pattern.compile(
            "([\\p{L}][\\p{L}\\s'.-]{1,45})\\s*[-,/]\\s*(AC|AL|AP|AM|BA|CE|DF|ES|GO|MA|MT|MS|MG|PA|PB|PR|PE|PI|RJ|RN|RS|RO|RR|SC|SP|SE|TO)\\b");
    private static final Pattern CARGA_HORARIA = Pattern.compile("(?i)(\\d{1,4})\\s*(?:h|hs|hrs|hora|horas)\\b");
    private static final Pattern ANO_QUATRO_DIGITOS = Pattern.compile("\\b((?:19|20)\\d{2})\\b");

    private static final Map<String, String> NIVEIS_FORMACAO = Map.ofEntries(
            Map.entry("doutorado", "DOUTORADO"),
            Map.entry("phd", "DOUTORADO"),
            Map.entry("mestrado", "MESTRADO"),
            Map.entry("master", "MESTRADO"),
            Map.entry("pos graduacao", "POS_GRADUACAO"),
            Map.entry("especializacao", "POS_GRADUACAO"),
            Map.entry("mba", "POS_GRADUACAO"),
            Map.entry("graduacao", "GRADUACAO"),
            Map.entry("bacharelado", "GRADUACAO"),
            Map.entry("licenciatura", "GRADUACAO"),
            Map.entry("tecnologo", "GRADUACAO"),
            Map.entry("superior", "GRADUACAO"),
            Map.entry("bachelor", "GRADUACAO"),
            Map.entry("tecnico", "TECNICO"),
            Map.entry("ensino medio", "ENSINO_MEDIO")
    );

    private static final Map<String, String> NIVEIS_IDIOMA = Map.ofEntries(
            Map.entry("nativo", "NATIVO"),
            Map.entry("native", "NATIVO"),
            Map.entry("materno", "NATIVO"),
            Map.entry("fluente", "FLUENTE"),
            Map.entry("fluent", "FLUENTE"),
            Map.entry("bilingue", "FLUENTE"),
            Map.entry("avancado", "AVANCADO"),
            Map.entry("advanced", "AVANCADO"),
            Map.entry("c1", "AVANCADO"),
            Map.entry("c2", "FLUENTE"),
            Map.entry("intermediario", "INTERMEDIARIO"),
            Map.entry("intermediate", "INTERMEDIARIO"),
            Map.entry("b1", "INTERMEDIARIO"),
            Map.entry("b2", "INTERMEDIARIO"),
            Map.entry("basico", "BASICO"),
            Map.entry("basic", "BASICO"),
            Map.entry("iniciante", "BASICO"),
            Map.entry("a1", "BASICO"),
            Map.entry("a2", "BASICO")
    );

    private static final Set<String> IDIOMAS_CONHECIDOS = Set.of(
            "portugues", "ingles", "espanhol", "frances", "alemao", "italiano", "japones",
            "mandarim", "chines", "coreano", "libras", "english", "spanish", "french", "german", "italian"
    );

    private ExtratorDadosCurriculo() {
    }

    static DadosEstruturadosCurriculo extrair(String textoBruto) {
        String normalizado = NormalizadorTextoCurriculo.normalizarTexto(textoBruto);
        Map<Secao, List<String>> secoes = IdentificadorSecoesCurriculo.segmentar(normalizado);

        List<String> cabecalho = secoes.getOrDefault(Secao.CABECALHO, List.of());
        ContatoExtraido contato = extrairContato(cabecalho, normalizado);
        TextoExtraido resumo = extrairTextoSecao(secoes.getOrDefault(Secao.RESUMO, List.of()), 1_200);
        TextoExtraido objetivo = extrairTextoSecao(secoes.getOrDefault(Secao.OBJETIVO, List.of()), 400);
        List<ExperienciaExtraida> experiencias = extrairExperiencias(secoes.getOrDefault(Secao.EXPERIENCIAS, List.of()));
        List<FormacaoExtraida> formacoes = extrairFormacoes(secoes.getOrDefault(Secao.FORMACAO, List.of()));
        List<CertificacaoExtraida> certificacoes = extrairCertificacoes(secoes.getOrDefault(Secao.CURSOS_CERTIFICACOES, List.of()));
        List<IdiomaExtraido> idiomas = extrairIdiomas(secoes.getOrDefault(Secao.IDIOMAS, List.of()));

        List<String> avisos = new ArrayList<>();
        if (experiencias.isEmpty()) {
            avisos.add("Nenhuma experiência profissional estruturada foi identificada automaticamente.");
        }
        if (experiencias.stream().anyMatch(e -> e.confiabilidade() != ConfiabilidadeDado.IDENTIFICADA)) {
            avisos.add("Algumas experiências possuem informações incompletas ou datas parciais e precisam de revisão.");
        }
        return new DadosEstruturadosCurriculo(contato, resumo, objetivo, experiencias, formacoes, certificacoes, idiomas, avisos);
    }

    private static ContatoExtraido extrairContato(List<String> cabecalho, String textoCompleto) {
        String blocoCabecalho = String.join("\n", cabecalho);
        String fonteBusca = blocoCabecalho.isBlank() ? textoCompleto : blocoCabecalho;

        String email = primeiroGrupo(EMAIL, fonteBusca).orElseGet(() -> primeiroGrupo(EMAIL, textoCompleto).orElse(null));
        String telefone = primeiroGrupo(TELEFONE, fonteBusca).orElse(null);

        String cidadeEstado = null;
        Matcher mCidade = CIDADE_UF.matcher(fonteBusca);
        if (mCidade.find()) {
            cidadeEstado = mCidade.group(1).strip() + " - " + mCidade.group(2).strip();
        }

        Set<String> links = new LinkedHashSet<>();
        Matcher mUrl = URL_PROFISSIONAL.matcher(fonteBusca);
        while (mUrl.find() && links.size() < 5) {
            String link = mUrl.group(0).strip();
            if (!link.contains("@")) {
                links.add(link.startsWith("http") ? link : "https://" + link);
            }
        }

        String nome = null;
        for (String linha : cabecalho) {
            String limpa = NormalizadorTextoCurriculo.removerMarcador(linha);
            if (limpa.isBlank() || limpa.length() < 3 || limpa.length() > 80) {
                continue;
            }
            if (EMAIL.matcher(limpa).find() || TELEFONE.matcher(limpa).find() || URL_PROFISSIONAL.matcher(limpa).find()) {
                continue;
            }
            String norm = NormalizadorTextoCurriculo.normalizarParaComparacao(limpa);
            if (norm.equals("curriculo") || norm.equals("curriculum") || norm.equals("curriculum vitae") || norm.equals("resume")) {
                continue;
            }
            if (limpa.split("\\s+").length >= 2 && !limpa.matches(".*\\d.*")) {
                nome = limpa;
                break;
            }
        }

        ConfiabilidadeDado confiabilidade = (nome != null || email != null)
                ? (nome != null && email != null ? ConfiabilidadeDado.IDENTIFICADA : ConfiabilidadeDado.INCOMPLETA)
                : ConfiabilidadeDado.REVISAO;
        return new ContatoExtraido(nome, email, telefone, cidadeEstado, List.copyOf(links), confiabilidade);
    }

    private static TextoExtraido extrairTextoSecao(List<String> linhas, int limite) {
        String texto = linhas.stream()
                .map(NormalizadorTextoCurriculo::removerMarcador)
                .filter(l -> !l.isBlank())
                .reduce((a, b) -> a + " " + b)
                .orElse("");
        if (texto.isBlank()) {
            return null;
        }
        String limitado = texto.length() > limite ? texto.substring(0, limite).strip() : texto;
        return new TextoExtraido(limitado, ConfiabilidadeDado.IDENTIFICADA);
    }

    private static List<ExperienciaExtraida> extrairExperiencias(List<String> linhas) {
        List<List<String>> blocos = dividirEmBlocos(linhas);
        List<ExperienciaExtraida> resultado = new ArrayList<>();

        for (List<String> bloco : blocos) {
            List<ExperienciaExtraida> extraidasDoBloco = extrairExperienciasDeBloco(bloco);
            resultado.addAll(extraidasDoBloco);
        }
        return resultado;
    }

    private static List<ExperienciaExtraida> extrairExperienciasDeBloco(List<String> bloco) {
        List<ExperienciaExtraida> lista = new ArrayList<>();
        if (bloco.isEmpty()) {
            return lista;
        }

        // Subdivide um bloco unico se houver multiplos cabecalhos com periodo dentro dele
        List<List<String>> subBlocos = new ArrayList<>();
        List<String> atual = new ArrayList<>();
        boolean viuPeriodoNoAtual = false;
        for (int i = 0; i < bloco.size(); i++) {
            String linha = bloco.get(i);
            boolean temPeriodo = ExtratorPeriodoCurriculo.extrair(linha).isPresent();
            boolean linhaEhMarcador = linha.matches("^[•▪◦‣*·]\\s+.*");
            if (temPeriodo && !linhaEhMarcador && viuPeriodoNoAtual && atual.size() >= 2) {
                // Se a linha anterior era o titulo/cargo deste novo periodo, mova-a para o novo sub-bloco
                String ultima = atual.getLast();
                boolean ultimaEhTituloCurto = !ultima.matches("^[•▪◦‣*·]\\s+.*") && ultima.length() <= 90
                        && ExtratorPeriodoCurriculo.extrair(ultima).isEmpty();
                if (ultimaEhTituloCurto && atual.size() >= 3) {
                    atual.removeLast();
                    subBlocos.add(atual);
                    atual = new ArrayList<>();
                    atual.add(ultima);
                } else {
                    subBlocos.add(atual);
                    atual = new ArrayList<>();
                }
                viuPeriodoNoAtual = false;
            }
            atual.add(linha);
            if (temPeriodo && !linhaEhMarcador) {
                viuPeriodoNoAtual = true;
            }
        }
        if (!atual.isEmpty()) {
            subBlocos.add(atual);
        }

        for (List<String> sub : subBlocos) {
            interpretarExperienciaUnica(sub).ifPresent(lista::add);
        }
        return lista;
    }

    private static Optional<ExperienciaExtraida> interpretarExperienciaUnica(List<String> linhas) {
        if (linhas.isEmpty()) {
            return Optional.empty();
        }
        PeriodoExtraido periodo = null;
        int indicePeriodo = -1;
        for (int i = 0; i < Math.min(linhas.size(), 4); i++) {
            Optional<PeriodoExtraido> encontrado = ExtratorPeriodoCurriculo.extrair(linhas.get(i));
            if (encontrado.isPresent()) {
                periodo = encontrado.get();
                indicePeriodo = i;
                break;
            }
        }

        String cargo = null;
        String empresa = null;
        List<String> descricaoLinhas = new ArrayList<>();

        List<String> cabecalhoLinhas = new ArrayList<>();
        int inicioDescricao = indicePeriodo >= 0 ? indicePeriodo + 1 : 1;
        for (int i = 0; i < Math.min(linhas.size(), Math.max(inicioDescricao, 2)); i++) {
            String linha = linhas.get(i);
            if (i == indicePeriodo) {
                String restante = ExtratorPeriodoCurriculo.removerPeriodoDaLinha(linha, periodo);
                if (!restante.isBlank()) {
                    cabecalhoLinhas.add(restante);
                }
            } else if (!linha.matches("^[•▪◦‣*·]\\s+.*") && linha.length() <= 140) {
                cabecalhoLinhas.add(NormalizadorTextoCurriculo.removerMarcador(linha));
            } else {
                inicioDescricao = Math.min(inicioDescricao, i);
                break;
            }
        }

        if (!cabecalhoLinhas.isEmpty()) {
            String primeira = cabecalhoLinhas.getFirst();
            String[] partes = separarCargoEmpresa(primeira);
            if (partes != null) {
                String[] ordenado = classificarCargoEEmpresa(partes[0], partes[1]);
                cargo = ordenado[0];
                empresa = ordenado[1];
                if (cabecalhoLinhas.size() > 1 && indicePeriodo != 1) {
                    descricaoLinhas.add(cabecalhoLinhas.get(1));
                }
            } else {
                if (cabecalhoLinhas.size() > 1) {
                    String segunda = cabecalhoLinhas.get(1);
                    if (segunda.length() <= 100 && !segunda.endsWith(".")) {
                        String[] ordenado = classificarCargoEEmpresa(primeira, segunda);
                        cargo = ordenado[0];
                        empresa = ordenado[1];
                    } else {
                        cargo = primeira;
                        descricaoLinhas.add(segunda);
                    }
                } else {
                    cargo = primeira;
                }
            }
        }

        for (int i = inicioDescricao; i < linhas.size(); i++) {
            if (i == indicePeriodo) {
                continue;
            }
            String limpa = NormalizadorTextoCurriculo.removerMarcador(linhas.get(i));
            if (!limpa.isBlank() && !limpa.equals(cargo) && !limpa.equals(empresa)) {
                descricaoLinhas.add(limpa);
            }
        }

        if ((cargo == null || cargo.isBlank()) && empresa == null && periodo == null) {
            return Optional.empty();
        }
        if (cargo != null && cargo.length() > 150) {
            cargo = cargo.substring(0, 150).strip();
        }
        if (empresa != null && empresa.length() > 150) {
            empresa = empresa.substring(0, 150).strip();
        }

        String descricao = descricaoLinhas.isEmpty() ? null : String.join("\n", descricaoLinhas);
        if (descricao != null && descricao.length() > 4_000) {
            descricao = descricao.substring(0, 4_000).strip();
        }

        List<String> avisos = new ArrayList<>();
        if (cargo == null || cargo.isBlank()) {
            avisos.add("Cargo não identificado com segurança.");
        }
        if (empresa == null || empresa.isBlank()) {
            avisos.add("Empresa não identificada.");
        }
        if (periodo == null) {
            avisos.add("Período não identificado no documento.");
        } else if (periodo.dataParcial() && periodo.aviso() != null) {
            avisos.add(periodo.aviso());
        }

        ConfiabilidadeDado confiabilidade;
        if (cargo == null || cargo.isBlank()) {
            confiabilidade = ConfiabilidadeDado.REVISAO;
        } else if (empresa == null || periodo == null || periodo.dataParcial()) {
            confiabilidade = ConfiabilidadeDado.INCOMPLETA;
        } else {
            confiabilidade = ConfiabilidadeDado.IDENTIFICADA;
        }

        return Optional.of(new ExperienciaExtraida(
                cargo,
                empresa,
                periodo == null ? null : periodo.startedOn(),
                periodo == null ? null : periodo.endedOn(),
                periodo != null && periodo.empregoAtual(),
                periodo == null ? null : periodo.textoOriginal(),
                descricao,
                confiabilidade,
                avisos.isEmpty() ? null : String.join(" ", avisos),
                false,
                null
        ));
    }

    private static final Set<String> PALAVRAS_CARGO = Set.of(
            "analista", "assistente", "auxiliar", "desenvolvedor", "desenvolvedora",
            "engenheiro", "engenheira", "coordenador", "coordenadora", "gerente",
            "estagiario", "estagiaria", "professor", "professora", "enfermeiro", "enfermeira",
            "tecnico", "tecnica", "consultor", "consultora", "vendedor", "vendedora",
            "atendente", "recepcionista", "operador", "operadora", "supervisor", "supervisora",
            "diretor", "diretora", "especialista", "lider", "product", "developer",
            "engineer", "manager", "designer", "scrum", "qa", "devops", "cientista",
            "contador", "contadora", "advogado", "advogada", "psicologo", "psicologa",
            "nutricionista", "farmaceutico", "farmaceutica", "pedagogo", "pedagoga",
            "secretaria", "secretario", "comprador", "compradora", "caixa", "balconista",
            "fisioterapeuta", "suporte", "tester", "arquiteto", "arquiteta", "programador",
            "programadora", "trainee", "jovem aprendiz", "aprendiz", "monitor", "monitora",
            "instrutor", "instrutora", "redator", "redatora", "social media", "auditor", "auditora"
    );

    private static final Set<String> PALAVRAS_EMPRESA = Set.of(
            "ltda", "s.a", "s/a", "eireli", "epp", "banco", "hospital", "clinica",
            "escola", "colegio", "universidade", "faculdade", "instituto", "prefeitura",
            "secretaria municipal", "secretaria estadual", "ministerio", "grupo",
            "industria", "comercio", "servicos", "tecnologia", "solucoes", "consultoria",
            "farmacia", "supermercado", "lojas", "magazine", "rede", "fundacao",
            "associacao", "cooperativa", "agencia", "escritorio", "laboratorio",
            "centro medico", "corp", "inc", "tech", "systems", "solutions", "software",
            "labs", "studio", "digital", "saude", "educacao", "seguros", "logistica",
            "alimentos", "varejo", "telecom", "energia", "engenharia"
    );

    /**
     * Classifica qual segmento corresponde a cargo e qual corresponde a empresa/organizacao,
     * tratando tanto curriculos no formato "Cargo - Empresa" quanto "Empresa - Cargo"
     * (ou duas linhas em qualquer ordem). Em caso de empate ou ambiguidade, preserva a ordem original.
     */
    static String[] classificarCargoEEmpresa(String primeiro, String segundo) {
        int scoreCargoPrimeiro = pontuarTermos(primeiro, PALAVRAS_CARGO);
        int scoreEmpresaPrimeiro = pontuarTermos(primeiro, PALAVRAS_EMPRESA);
        int scoreCargoSegundo = pontuarTermos(segundo, PALAVRAS_CARGO);
        int scoreEmpresaSegundo = pontuarTermos(segundo, PALAVRAS_EMPRESA);

        int evidenciaOrdemNormal = scoreCargoPrimeiro + scoreEmpresaSegundo;
        int evidenciaOrdemInvertida = scoreEmpresaPrimeiro + scoreCargoSegundo;

        if (evidenciaOrdemInvertida > evidenciaOrdemNormal
                && (scoreCargoSegundo > scoreCargoPrimeiro || scoreEmpresaPrimeiro > scoreEmpresaSegundo)) {
            return new String[]{segundo, primeiro};
        }
        return new String[]{primeiro, segundo};
    }

    private static int pontuarTermos(String texto, Set<String> termos) {
        if (texto == null || texto.isBlank()) {
            return 0;
        }
        String norm = " " + NormalizadorTextoCurriculo.normalizarParaComparacao(texto) + " ";
        int pontos = 0;
        for (String termo : termos) {
            if (norm.contains(" " + termo + " ")) {
                pontos++;
            }
        }
        return pontos;
    }

    private static String[] separarCargoEmpresa(String linha) {
        String[] separadores = {" | ", " — ", " – ", " - ", " @ ", " na ", " no ", " at "};
        for (String sep : separadores) {
            int idx = linha.indexOf(sep);
            if (idx > 1 && idx < linha.length() - sep.length() - 1) {
                String esquerda = linha.substring(0, idx).strip();
                String direita = linha.substring(idx + sep.length()).strip();
                if (!esquerda.isBlank() && !direita.isBlank()) {
                    return new String[]{esquerda, direita};
                }
            }
        }
        return null;
    }

    private static List<FormacaoExtraida> extrairFormacoes(List<String> linhas) {
        List<List<String>> blocosBrutos = dividirEmBlocos(linhas);
        List<List<String>> blocos = new ArrayList<>();
        for (List<String> bloco : blocosBrutos) {
            List<String> atual = new ArrayList<>();
            boolean viuPeriodo = false;
            for (String linha : bloco) {
                boolean temPeriodo = ExtratorPeriodoCurriculo.extrair(linha).isPresent();
                if (temPeriodo && viuPeriodo && atual.size() >= 2) {
                    String ultima = atual.getLast();
                    if (ExtratorPeriodoCurriculo.extrair(ultima).isEmpty() && atual.size() >= 3) {
                        atual.removeLast();
                        blocos.add(atual);
                        atual = new ArrayList<>();
                        atual.add(ultima);
                    } else {
                        blocos.add(atual);
                        atual = new ArrayList<>();
                    }
                    viuPeriodo = false;
                }
                atual.add(linha);
                if (temPeriodo) {
                    viuPeriodo = true;
                }
            }
            if (!atual.isEmpty()) {
                blocos.add(atual);
            }
        }
        List<FormacaoExtraida> resultado = new ArrayList<>();

        for (List<String> bloco : blocos) {
            String junto = String.join(" | ", bloco);
            if (junto.isBlank()) {
                continue;
            }
            PeriodoExtraido periodo = null;
            for (String linha : bloco) {
                Optional<PeriodoExtraido> p = ExtratorPeriodoCurriculo.extrair(linha);
                if (p.isPresent()) {
                    periodo = p.get();
                    break;
                }
            }

            String nivel = detectarNivelFormacao(junto);
            String situacao = detectarSituacaoFormacao(junto, periodo);

            String curso = NormalizadorTextoCurriculo.removerMarcador(bloco.getFirst());
            if (periodo != null) {
                curso = ExtratorPeriodoCurriculo.removerPeriodoDaLinha(curso, periodo);
            }
            String instituicao = null;
            String[] partes = separarCargoEmpresa(curso);
            if (partes != null) {
                curso = partes[0];
                instituicao = partes[1];
            } else if (bloco.size() > 1) {
                String segunda = NormalizadorTextoCurriculo.removerMarcador(bloco.get(1));
                if (periodo != null) {
                    segunda = ExtratorPeriodoCurriculo.removerPeriodoDaLinha(segunda, periodo);
                }
                if (!segunda.isBlank()) {
                    instituicao = segunda;
                }
            }

            if (curso.isBlank() && instituicao == null) {
                continue;
            }
            ConfiabilidadeDado conf = (curso != null && !curso.isBlank() && instituicao != null && nivel != null)
                    ? ConfiabilidadeDado.IDENTIFICADA
                    : ConfiabilidadeDado.INCOMPLETA;
            resultado.add(new FormacaoExtraida(
                    limitar(instituicao, 150),
                    limitar(curso, 150),
                    nivel,
                    situacao,
                    periodo == null ? null : periodo.startedOn(),
                    periodo == null ? null : periodo.endedOn(),
                    periodo == null ? extrairAnoTexto(junto) : periodo.textoOriginal(),
                    conf
            ));
        }
        return resultado;
    }

    private static List<CertificacaoExtraida> extrairCertificacoes(List<String> linhas) {
        List<CertificacaoExtraida> resultado = new ArrayList<>();
        for (String linha : linhas) {
            String limpa = NormalizadorTextoCurriculo.removerMarcador(linha);
            if (limpa.isBlank() || limpa.length() < 3) {
                continue;
            }
            Integer carga = null;
            Matcher mCarga = CARGA_HORARIA.matcher(limpa);
            if (mCarga.find()) {
                carga = Integer.parseInt(mCarga.group(1));
            }
            String anoTexto = extrairAnoTexto(limpa);
            String semCarga = CARGA_HORARIA.matcher(limpa).replaceAll("").replaceAll("\\(\\s*\\)", "").strip();
            String[] partes = separarCargoEmpresa(semCarga);
            String nome = partes != null ? partes[0] : semCarga;
            String instituicao = partes != null ? partes[1] : null;
            ConfiabilidadeDado conf = instituicao != null ? ConfiabilidadeDado.IDENTIFICADA : ConfiabilidadeDado.INCOMPLETA;
            resultado.add(new CertificacaoExtraida(limitar(nome, 180), limitar(instituicao, 150), carga, anoTexto, conf));
        }
        return resultado;
    }

    private static List<IdiomaExtraido> extrairIdiomas(List<String> linhas) {
        List<IdiomaExtraido> resultado = new ArrayList<>();
        Set<String> vistos = new LinkedHashSet<>();
        for (String linha : linhas) {
            String limpa = NormalizadorTextoCurriculo.removerMarcador(linha);
            if (limpa.isBlank()) {
                continue;
            }
            String[] itens = limpa.split("[,;|]");
            for (String item : itens) {
                String trecho = item.strip();
                if (trecho.isBlank()) {
                    continue;
                }
                String norm = NormalizadorTextoCurriculo.normalizarParaComparacao(trecho);
                String idiomaDetectado = null;
                for (String conhecido : IDIOMAS_CONHECIDOS) {
                    if (norm.contains(conhecido)) {
                        idiomaDetectado = formatarIdioma(conhecido);
                        break;
                    }
                }
                if (idiomaDetectado == null || !vistos.add(idiomaDetectado.toLowerCase(Locale.ROOT))) {
                    continue;
                }
                String nivel = detectarNivelIdioma(norm);
                ConfiabilidadeDado conf = nivel != null ? ConfiabilidadeDado.IDENTIFICADA : ConfiabilidadeDado.INCOMPLETA;
                resultado.add(new IdiomaExtraido(idiomaDetectado, nivel, conf));
            }
        }
        return resultado;
    }

    private static String detectarNivelFormacao(String texto) {
        String norm = NormalizadorTextoCurriculo.normalizarParaComparacao(texto);
        for (var entry : NIVEIS_FORMACAO.entrySet()) {
            if (norm.contains(entry.getKey())) {
                return entry.getValue();
            }
        }
        return null;
    }

    private static String detectarSituacaoFormacao(String texto, PeriodoExtraido periodo) {
        String norm = NormalizadorTextoCurriculo.normalizarParaComparacao(texto);
        if (norm.contains("em andamento") || norm.contains("cursando") || norm.contains("in progress")
                || (periodo != null && periodo.empregoAtual())) {
            return "EM_ANDAMENTO";
        }
        if (norm.contains("interrompido") || norm.contains("trancado") || norm.contains("incompleto")) {
            return "INTERROMPIDO";
        }
        if (norm.contains("concluido") || norm.contains("completo") || norm.contains("formado")
                || (periodo != null && periodo.endedOn() != null)) {
            return "CONCLUIDO";
        }
        return null;
    }

    private static String detectarNivelIdioma(String textoNormalizado) {
        for (var entry : NIVEIS_IDIOMA.entrySet()) {
            if (Pattern.compile("(?<=^|\\s)" + Pattern.quote(entry.getKey()) + "(?=$|\\s)").matcher(textoNormalizado).find()) {
                return entry.getValue();
            }
        }
        return null;
    }

    private static String formatarIdioma(String norm) {
        return switch (norm) {
            case "portugues" -> "Português";
            case "ingles", "english" -> "Inglês";
            case "espanhol", "spanish" -> "Espanhol";
            case "frances", "french" -> "Francês";
            case "alemao", "german" -> "Alemão";
            case "italiano", "italian" -> "Italiano";
            case "japones" -> "Japonês";
            case "mandarim", "chines" -> "Mandarim";
            case "coreano" -> "Coreano";
            case "libras" -> "Libras";
            default -> norm;
        };
    }

    private static List<List<String>> dividirEmBlocos(List<String> linhas) {
        List<List<String>> blocos = new ArrayList<>();
        List<String> atual = new ArrayList<>();
        for (String linha : linhas) {
            if (linha.isBlank()) {
                if (!atual.isEmpty()) {
                    blocos.add(atual);
                    atual = new ArrayList<>();
                }
            } else {
                atual.add(linha);
            }
        }
        if (!atual.isEmpty()) {
            blocos.add(atual);
        }
        return blocos;
    }

    private static Optional<String> primeiroGrupo(Pattern padrao, String texto) {
        Matcher m = padrao.matcher(texto);
        return m.find() ? Optional.of(m.group(0).strip()) : Optional.empty();
    }

    private static String extrairAnoTexto(String texto) {
        Matcher m = ANO_QUATRO_DIGITOS.matcher(texto);
        return m.find() ? m.group(1) : null;
    }

    private static String limitar(String valor, int max) {
        if (valor == null) {
            return null;
        }
        String limpo = valor.strip();
        if (limpo.isEmpty()) {
            return null;
        }
        return limpo.length() > max ? limpo.substring(0, max).strip() : limpo;
    }

    record ContatoExtraido(String nome, String email, String telefone, String cidadeEstado,
                           List<String> links, ConfiabilidadeDado confiabilidade) {
    }

    record TextoExtraido(String conteudo, ConfiabilidadeDado confiabilidade) {
    }

    record ExperienciaExtraida(String role, String organization, LocalDate startedOn, LocalDate endedOn,
                               boolean empregoAtual, String periodoTexto, String description,
                               ConfiabilidadeDado confiabilidade, String aviso,
                               boolean possivelDuplicidade, Long experienciaExistenteId) {
        ExperienciaExtraida comDuplicidade(Long existenteId) {
            return new ExperienciaExtraida(role, organization, startedOn, endedOn, empregoAtual, periodoTexto,
                    description, confiabilidade,
                    aviso == null ? "Experiência semelhante já cadastrada no seu perfil."
                            : aviso + " Experiência semelhante já cadastrada no seu perfil.",
                    true, existenteId);
        }
    }

    record FormacaoExtraida(String institution, String course, String level, String status,
                            LocalDate startedOn, LocalDate endedOn, String periodoTexto,
                            ConfiabilidadeDado confiabilidade) {
    }

    record CertificacaoExtraida(String name, String institution, Integer workloadHours,
                                String completionText, ConfiabilidadeDado confiabilidade) {
    }

    record IdiomaExtraido(String language, String level, ConfiabilidadeDado confiabilidade) {
    }

    record DadosEstruturadosCurriculo(
            ContatoExtraido contato,
            TextoExtraido resumo,
            TextoExtraido objetivo,
            List<ExperienciaExtraida> experiencias,
            List<FormacaoExtraida> formacoes,
            List<CertificacaoExtraida> certificacoes,
            List<IdiomaExtraido> idiomas,
            List<String> avisos
    ) {
    }
}
