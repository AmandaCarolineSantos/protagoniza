package br.com.protagoniza.curso;

import java.text.Normalizer;
import java.time.LocalDate;
import java.util.List;
import java.util.Locale;
import java.util.regex.Pattern;

import br.com.protagoniza.curso.ControladorCatalogoCursos.ResumoCurso;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Repository;

@Repository
class RepositorioCatalogoCursos {
    private static final String ACENTOS_ORIGEM = "áàâãäéèêëíìîïóòôõöúùûüçñ";
    private static final String ACENTOS_DESTINO = "aaaaaeeeeiiiiooooouuuucn";
    private static final Pattern CARACTERES_REGEX = Pattern.compile("([\\\\.^$|?*+()\\[\\]{}])");

    private final JdbcClient jdbc;

    RepositorioCatalogoCursos(JdbcClient jdbc) {
        this.jdbc = jdbc;
    }

    List<ResumoCurso> listar(Long skillId, String institution, boolean freeCertificateOnly,
                             boolean availableOnly, int page, LocalDate hoje) {
        return listar(skillId, institution, freeCertificateOnly, availableOnly, null, page, hoje);
    }

    List<ResumoCurso> listar(Long skillId, String institution, boolean freeCertificateOnly,
                             boolean availableOnly, String queryTerm, int page, LocalDate hoje) {
        String termoNormalizado = normalizarTermo(queryTerm);
        String where = construirFiltro(skillId, institution, freeCertificateOnly, availableOnly, termoNormalizado);
        String ordemRelevancia = termoNormalizado == null
                ? ""
                : """
                  CASE
                      WHEN %s THEN 0
                      WHEN EXISTS (
                          SELECT 1 FROM course_skills cs JOIN skills s ON s.id = cs.skill_id
                          WHERE cs.course_id = course.id AND %s
                      ) THEN 1
                      WHEN EXISTS (
                          SELECT 1 FROM course_skills cs JOIN skill_synonyms syn ON syn.skill_id = cs.skill_id
                          WHERE cs.course_id = course.id AND %s
                      ) THEN 2
                      ELSE 3
                  END,
                  """.formatted(
                        expressaoBusca("course.title"),
                        expressaoBusca("s.name"),
                        expressaoBusca("syn.name")
                );
        String consulta = """
                SELECT id, title, institution, description, duration_minutes, access_url, certificate_type,
                       enrollment_deadline, language, last_verified_at,
                       (course.enrollment_deadline IS NULL OR course.enrollment_deadline >= :hoje) AS enrollment_open,
                       ARRAY(SELECT skill.name::text FROM course_skills link JOIN skills skill ON skill.id = link.skill_id
                             WHERE link.course_id = course.id ORDER BY skill.name, skill.id) AS skill_names
                FROM courses course
                """ + " " + where + "\nORDER BY " + ordemRelevancia + """
                          enrollment_open DESC,
                          CASE course.certificate_type WHEN 'GRATUITO' THEN 0 WHEN 'NAO_INFORMADO' THEN 1
                               WHEN 'NAO_OFERECE' THEN 2 ELSE 3 END,
                          title, id
                 LIMIT 21 OFFSET :offset
                """;
        JdbcClient.StatementSpec query = vincularFiltros(
                jdbc.sql(consulta).param("offset", (long) page * 20).param("hoje", hoje),
                skillId, institution, termoNormalizado);
        return query.query((result, row) -> new ResumoCurso(result.getLong("id"),
                result.getString("title"), result.getString("institution"), result.getString("description"),
                result.getObject("duration_minutes", Integer.class), result.getString("access_url"), true,
                ClassificacaoCertificado.valueOf(result.getString("certificate_type")),
                List.of((String[]) result.getArray("skill_names").getArray()),
                result.getObject("enrollment_deadline", LocalDate.class),
                result.getBoolean("enrollment_open"),
                result.getString("language"),
                result.getObject("last_verified_at", LocalDate.class))).list();
    }

    long contar(Long skillId, String institution, boolean freeCertificateOnly,
                boolean availableOnly, LocalDate hoje) {
        return contar(skillId, institution, freeCertificateOnly, availableOnly, null, hoje);
    }

    long contar(Long skillId, String institution, boolean freeCertificateOnly,
                boolean availableOnly, String queryTerm, LocalDate hoje) {
        String termoNormalizado = normalizarTermo(queryTerm);
        String consulta = "SELECT COUNT(*) FROM courses course "
                + construirFiltro(skillId, institution, freeCertificateOnly, availableOnly, termoNormalizado);
        JdbcClient.StatementSpec query = vincularFiltros(jdbc.sql(consulta).param("hoje", hoje),
                skillId, institution, termoNormalizado);
        return query.query(Long.class).single();
    }

    long contarInstituicoes(Long skillId, String institution, boolean freeCertificateOnly,
                            boolean availableOnly, String queryTerm, LocalDate hoje) {
        String termoNormalizado = normalizarTermo(queryTerm);
        String consulta = "SELECT COUNT(DISTINCT course.institution) FROM courses course "
                + construirFiltro(skillId, institution, freeCertificateOnly, availableOnly, termoNormalizado);
        JdbcClient.StatementSpec query = vincularFiltros(jdbc.sql(consulta).param("hoje", hoje),
                skillId, institution, termoNormalizado);
        return query.query(Long.class).single();
    }

    List<String> listarInstituicoes(boolean availableOnly, LocalDate hoje) {
        String consulta = availableOnly
                ? "SELECT DISTINCT course.institution FROM courses course WHERE course.is_free IS TRUE AND "
                  + DisponibilidadeCursos.INSCRICOES_ABERTAS + " ORDER BY course.institution"
                : "SELECT DISTINCT course.institution FROM courses course WHERE course.is_free IS TRUE ORDER BY course.institution";
        JdbcClient.StatementSpec query = jdbc.sql(consulta);
        if (availableOnly) {
            query = query.param("hoje", hoje);
        }
        return query.query(String.class).list();
    }

    private static String construirFiltro(Long skillId, String institution, boolean freeCertificateOnly,
                                          boolean availableOnly, String termoNormalizado) {
        StringBuilder where = new StringBuilder("WHERE course.is_free IS TRUE");
        if (availableOnly) {
            where.append(" AND ").append(DisponibilidadeCursos.INSCRICOES_ABERTAS);
        }
        if (skillId != null) {
            where.append(" AND EXISTS (SELECT 1 FROM course_skills WHERE course_id = course.id AND skill_id = :skillId)");
        }
        if (institution != null) {
            where.append(" AND course.institution = :institution");
        }
        if (freeCertificateOnly) {
            where.append(" AND course.certificate_type = 'GRATUITO'");
        }
        if (termoNormalizado != null) {
            where.append("""
                     AND (
                        %s
                        OR %s
                        OR %s
                        OR EXISTS (
                            SELECT 1
                            FROM course_skills cs
                            JOIN skills s ON s.id = cs.skill_id
                            WHERE cs.course_id = course.id
                              AND %s
                        )
                        OR EXISTS (
                            SELECT 1
                            FROM course_skills cs
                            JOIN skill_synonyms syn ON syn.skill_id = cs.skill_id
                            WHERE cs.course_id = course.id
                              AND %s
                        )
                    )""".formatted(
                    expressaoBusca("course.title"),
                    expressaoBusca("course.institution"),
                    expressaoBusca("course.description"),
                    expressaoBusca("s.name"),
                    expressaoBusca("syn.name")
            ));
        }
        return where.toString();
    }

    /**
     * Correspondência por fronteira de token preservando caracteres de tecnologia (+, #, .).
     * Evita falsos positivos como Java -> JavaScript, C -> C++/C#/Excel, SQL -> NoSQL, .NET -> Internet.
     */
    private static String expressaoBusca(String coluna) {
        return "translate(lower(" + coluna + "), '" + ACENTOS_ORIGEM + "', '" + ACENTOS_DESTINO + "') ~ :termoRegex";
    }

    private static JdbcClient.StatementSpec vincularFiltros(JdbcClient.StatementSpec query, Long skillId,
                                                            String institution, String termoNormalizado) {
        if (skillId != null) {
            query = query.param("skillId", skillId);
        }
        if (institution != null) {
            query = query.param("institution", institution);
        }
        if (termoNormalizado != null) {
            String escapado = CARACTERES_REGEX.matcher(termoNormalizado).replaceAll("\\\\$1")
                    .replaceAll("\\s+", "\\\\s+");
            String regex = "(^|[^a-z0-9_+#.])" + escapado + "($|[^a-z0-9_+#.])";
            query = query.param("termoRegex", regex);
        }
        return query;
    }

    private static String normalizarTermo(String termo) {
        if (termo == null || termo.isBlank()) {
            return null;
        }
        String semAcento = Normalizer.normalize(termo.strip().toLowerCase(Locale.ROOT), Normalizer.Form.NFD)
                .replaceAll("\\p{M}+", "");
        return semAcento.isBlank() ? null : semAcento;
    }
}
