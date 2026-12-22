package br.com.protagoniza.curso;

import java.time.LocalDate;
import java.util.List;

import br.com.protagoniza.curso.ControladorCatalogoCursos.ResumoCurso;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Repository;

@Repository
class RepositorioCatalogoCursos {
    private final JdbcClient jdbc;

    RepositorioCatalogoCursos(JdbcClient jdbc) {
        this.jdbc = jdbc;
    }

    List<ResumoCurso> listar(Long skillId, String institution, boolean freeCertificateOnly,
                             boolean availableOnly, int page, LocalDate hoje) {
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
        String consulta = """
                SELECT id, title, institution, description, duration_minutes, access_url, certificate_type,
                       enrollment_deadline, language, last_verified_at,
                       (course.enrollment_deadline IS NULL OR course.enrollment_deadline >= :hoje) AS enrollment_open,
                       ARRAY(SELECT skill.name::text FROM course_skills link JOIN skills skill ON skill.id = link.skill_id
                             WHERE link.course_id = course.id ORDER BY skill.name, skill.id) AS skill_names
                FROM courses course
                """ + " " + where + """
                 ORDER BY enrollment_open DESC,
                          CASE course.certificate_type WHEN 'GRATUITO' THEN 0 WHEN 'NAO_INFORMADO' THEN 1
                               WHEN 'NAO_OFERECE' THEN 2 ELSE 3 END,
                          title, id
                 LIMIT 21 OFFSET :offset
                """;
        JdbcClient.StatementSpec query = jdbc.sql(consulta).param("offset", (long) page * 20).param("hoje", hoje);
        if (skillId != null) {
            query.param("skillId", skillId);
        }
        if (institution != null) {
            query.param("institution", institution);
        }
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

    List<String> listarInstituicoes() {
        return jdbc.sql("SELECT DISTINCT institution FROM courses WHERE is_free IS TRUE ORDER BY institution")
                .query(String.class).list();
    }
}
