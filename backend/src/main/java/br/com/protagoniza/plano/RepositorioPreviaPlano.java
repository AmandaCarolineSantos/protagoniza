package br.com.protagoniza.plano;

import java.time.OffsetDateTime;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;
import java.util.Set;

import br.com.protagoniza.curso.ClassificacaoCertificado;
import br.com.protagoniza.curso.DisponibilidadeCursos;
import br.com.protagoniza.plano.ControladorPreviaPlano.CompetenciaNecessaria;
import br.com.protagoniza.plano.ControladorPreviaPlano.MetaRelacionada;
import br.com.protagoniza.plano.ControladorPreviaPlano.ObjetivoProfissional;
import br.com.protagoniza.plano.ControladorPreviaPlano.OpcaoCapacitacao;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Repository;

@Repository
class RepositorioPreviaPlano {

    private final JdbcClient jdbc;

    RepositorioPreviaPlano(JdbcClient jdbc) {
        this.jdbc = jdbc;
    }

    Optional<ObjetivoProfissional> consultarObjetivo(long userId) {
        return jdbc.sql("""
                SELECT p.id, p.name, profile.weekly_learning_hours FROM professional_profiles profile
                JOIN professions p ON p.id = profile.desired_profession_id WHERE profile.user_id = :userId
                """).param("userId", userId).query((result, row) -> new ObjetivoProfissional(result.getLong("id"),
                result.getString("name"), result.getObject("weekly_learning_hours", Integer.class))).optional();
    }

    List<CompetenciaNecessaria> listarCompetenciasDaProfissao(long professionId) {
        return jdbc.sql("""
                SELECT skill.id, skill.name FROM profession_skills link
                JOIN skills skill ON link.skill_id = skill.id WHERE link.profession_id = :id ORDER BY skill.name, skill.id
                """).param("id", professionId).query((result, row) -> new CompetenciaNecessaria(result.getLong("id"),
                result.getString("name"))).list();
    }

    Set<Long> listarCompetenciasConfirmadas(long userId) {
        return jdbc.sql("SELECT skill_id FROM user_skills WHERE user_id = :userId")
                .param("userId", userId).query(Long.class).set();
    }

    List<MetaRelacionada> listarMetas(long userId, long professionId) {
        return jdbc.sql("""
                SELECT goal.id, goal.title, goal.completed_at FROM goals goal
                JOIN development_plans plan ON plan.id = goal.development_plan_id AND plan.user_id = goal.user_id
                WHERE goal.user_id = :userId AND plan.profession_id = :professionId ORDER BY goal.id DESC
                """).param("userId", userId).param("professionId", professionId)
                .query((result, row) -> {
                    OffsetDateTime conclusao = result.getObject("completed_at", OffsetDateTime.class);
                    return new MetaRelacionada(result.getLong("id"), result.getString("title"),
                            conclusao == null ? null : conclusao.toInstant());
                })
                .list();
    }

    void bloquearGeracaoDePlano(long userId) {
        jdbc.sql("SELECT pg_advisory_xact_lock(:userId)").param("userId", userId).query().singleRow();
    }

    long obterOuCriarPlano(long userId, long professionId) {
        return jdbc.sql("""
                SELECT id FROM development_plans WHERE user_id = :userId AND profession_id = :professionId
                ORDER BY id LIMIT 1
                """).param("userId", userId).param("professionId", professionId).query(Long.class).optional()
                .orElseGet(() -> jdbc.sql("""
                        INSERT INTO development_plans (user_id, profession_id, created_at)
                        VALUES (:userId, :professionId, now()) RETURNING id
                        """).param("userId", userId).param("professionId", professionId).query(Long.class).single());
    }

    int criarMetaSeAusente(long userId, long planId, String titulo) {
        return jdbc.sql("""
                INSERT INTO goals (user_id, development_plan_id, title)
                SELECT :userId, :planId, :titulo
                WHERE NOT EXISTS (SELECT 1 FROM goals WHERE user_id = :userId AND development_plan_id = :planId AND title = :titulo)
                """).param("userId", userId).param("planId", planId).param("titulo", titulo).update();
    }

    List<OpcaoCapacitacao> listarCursos(Set<Long> missing, LocalDate hoje) {
        if (missing.isEmpty()) {
            return List.of();
        }
        return jdbc.sql("""
                WITH recomendados AS (
                    SELECT course.id, course.title, course.institution, course.duration_minutes, course.access_url,
                           course.certificate_type, link.skill_id, course.enrollment_deadline,
                           course.language, course.last_verified_at,
                           CASE course.certificate_type
                               WHEN 'GRATUITO' THEN 0
                               WHEN 'NAO_INFORMADO' THEN 1
                               WHEN 'NAO_OFERECE' THEN 2
                               ELSE 3
                           END AS prioridade_certificado,
                           ROW_NUMBER() OVER (
                               PARTITION BY link.skill_id, course.institution
                               ORDER BY CASE course.certificate_type
                                            WHEN 'GRATUITO' THEN 0
                                            WHEN 'NAO_INFORMADO' THEN 1
                                            WHEN 'NAO_OFERECE' THEN 2
                                            ELSE 3
                                        END, course.title, course.id
                           ) AS ordem_na_instituicao
                    FROM course_skills link
                    JOIN courses course ON course.id = link.course_id
                    WHERE link.skill_id IN (:ids) AND course.is_free IS TRUE AND
                """ + DisponibilidadeCursos.INSCRICOES_ABERTAS + """
                )
                SELECT id, title, institution, duration_minutes, access_url, certificate_type,
                       skill_id, enrollment_deadline, language, last_verified_at
                FROM recomendados
                ORDER BY skill_id, ordem_na_instituicao, prioridade_certificado, title, id
                """)
                .param("ids", missing).param("hoje", hoje).query((result, row) -> new OpcaoCapacitacao(result.getLong("id"),
                result.getString("title"), result.getString("institution"), result.getObject("duration_minutes", Integer.class),
                result.getString("access_url"), ClassificacaoCertificado.valueOf(result.getString("certificate_type")),
                result.getLong("skill_id"), result.getObject("enrollment_deadline", LocalDate.class), true,
                result.getString("language"), result.getObject("last_verified_at", LocalDate.class))).list();
    }

    List<Long> listarCompetenciasComOfertasEncerradas(Set<Long> missing, LocalDate hoje) {
        if (missing.isEmpty()) {
            return List.of();
        }
        return jdbc.sql("""
                SELECT DISTINCT link.skill_id
                FROM course_skills link
                JOIN courses course ON course.id = link.course_id
                WHERE link.skill_id IN (:ids)
                  AND course.is_free IS TRUE
                  AND course.enrollment_deadline IS NOT NULL
                  AND course.enrollment_deadline < :hoje
                ORDER BY link.skill_id
                """)
                .param("ids", missing).param("hoje", hoje).query(Long.class).list();
    }
}
