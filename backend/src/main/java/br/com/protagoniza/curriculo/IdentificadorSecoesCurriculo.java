package br.com.protagoniza.curriculo;

import java.util.ArrayList;
import java.util.EnumMap;
import java.util.List;
import java.util.Map;
import java.util.Set;

final class IdentificadorSecoesCurriculo {

    enum Secao {
        CABECALHO,
        RESUMO,
        OBJETIVO,
        EXPERIENCIAS,
        FORMACAO,
        CURSOS_CERTIFICACOES,
        COMPETENCIAS,
        IDIOMAS,
        PROJETOS,
        OUTROS
    }

    private static final Map<Secao, Set<String>> TITULOS = Map.of(
            Secao.RESUMO, Set.of(
                    "resumo", "resumo profissional", "sobre mim", "sobre", "perfil profissional",
                    "apresentacao", "apresentacao profissional", "professional summary", "summary",
                    "about me", "profile", "executive summary"
            ),
            Secao.OBJETIVO, Set.of(
                    "objetivo", "objetivo profissional", "objetivos", "objetivos profissionais",
                    "career objective", "objective", "professional objective"
            ),
            Secao.EXPERIENCIAS, Set.of(
                    "experiencia", "experiencias", "experiencia profissional", "experiencias profissionais",
                    "historico profissional", "atuacao profissional", "trajetoria profissional",
                    "vivencia profissional", "professional experience", "work experience",
                    "experience", "employment history", "work history"
            ),
            Secao.FORMACAO, Set.of(
                    "formacao", "formacao academica", "educacao", "escolaridade",
                    "formacao escolar", "formacao educacional", "education",
                    "academic background", "academic education"
            ),
            Secao.CURSOS_CERTIFICACOES, Set.of(
                    "cursos", "certificacoes", "cursos e certificacoes", "cursos complementares",
                    "certificados", "qualificacoes", "qualificacoes e cursos", "formacao complementar",
                    "cursos e aperfeicoamento", "courses", "certifications",
                    "courses and certifications", "licenses and certifications", "training"
            ),
            Secao.COMPETENCIAS, Set.of(
                    "competencias", "habilidades", "conhecimentos", "competencias tecnicas",
                    "competencias comportamentais", "habilidades tecnicas", "habilidades e competencias",
                    "conhecimentos tecnicos", "skills", "hard skills", "soft skills",
                    "technical skills", "core competencies", "competencies"
            ),
            Secao.IDIOMAS, Set.of(
                    "idiomas", "linguas", "languages", "language skills"
            ),
            Secao.PROJETOS, Set.of(
                    "projetos", "projetos academicos", "projetos profissionais", "projetos relevantes",
                    "portfolio", "projects", "academic projects", "personal projects"
            )
    );

    private IdentificadorSecoesCurriculo() {
    }

    static Map<Secao, List<String>> segmentar(String textoNormalizado) {
        Map<Secao, List<String>> secoes = new EnumMap<>(Secao.class);
        for (Secao secao : Secao.values()) {
            secoes.put(secao, new ArrayList<>());
        }
        if (textoNormalizado == null || textoNormalizado.isBlank()) {
            return secoes;
        }

        Secao atual = Secao.CABECALHO;
        for (String linhaOriginal : textoNormalizado.split("\n", -1)) {
            String linha = linhaOriginal.strip();
            Secao detectada = detectarTituloSecao(linha);
            if (detectada != null) {
                atual = detectada;
                String restante = extrairConteudoAposDoisPontos(linha);
                if (!restante.isBlank()) {
                    secoes.get(atual).add(restante);
                }
                continue;
            }
            secoes.get(atual).add(linha);
        }
        return secoes;
    }

    static Secao detectarTituloSecao(String linha) {
        if (linha == null || linha.isBlank() || linha.length() > 80) {
            return null;
        }
        String semMarcador = NormalizadorTextoCurriculo.removerMarcador(linha);
        int indiceDoisPontos = semMarcador.indexOf(':');
        String candidato = indiceDoisPontos > 0 ? semMarcador.substring(0, indiceDoisPontos) : semMarcador;
        String normalizado = NormalizadorTextoCurriculo.normalizarParaComparacao(candidato);
        if (normalizado.isEmpty()) {
            return null;
        }
        for (var entrada : TITULOS.entrySet()) {
            if (entrada.getValue().contains(normalizado)) {
                return entrada.getKey();
            }
        }
        return null;
    }

    private static String extrairConteudoAposDoisPontos(String linha) {
        int indice = linha.indexOf(':');
        if (indice < 0 || indice >= linha.length() - 1) {
            return "";
        }
        return linha.substring(indice + 1).strip();
    }
}
