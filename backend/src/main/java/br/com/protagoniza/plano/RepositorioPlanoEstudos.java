package br.com.protagoniza.plano;

import java.time.Instant;
import java.time.LocalDate;
import java.time.OffsetDateTime;
import java.util.List;
import java.util.Optional;
import java.util.Set;

import br.com.protagoniza.curso.ClassificacaoCertificado;
import br.com.protagoniza.plano.ControladorPlanoEstudos.CursoEstudo;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Repository;

@Repository
class RepositorioPlanoEstudos {

    private final JdbcClient jdbc;

    RepositorioPlanoEstudos(JdbcClient jdbc) {
        this.jdbc = jdbc;
    }

    List<CursoEstudo> listarCursosSelecionados(long userId, LocalDate hoje) {
        return jdbc.sql("""
                SELECT usc.course_id,
                       c.title,
                       c.institution,
                       c.duration_minutes,
                       c.access_url,
                       c.certificate_type,
                       c.enrollment_deadline,
                       (c.enrollment_deadline IS NULL OR c.enrollment_deadline >= :hoje) AS enrollment_open,
                       c.language,
                       c.last_verified_at,
                       usc.status,
                       usc.added_at,
                       usc.started_at,
                       usc.completed_at,
                       ARRAY(
                           SELECT s.name::text
                           FROM course_skills cs
                           JOIN skills s ON s.id = cs.skill_id
                           WHERE cs.course_id = c.id
                           ORDER BY s.name, s.id
                       ) AS skill_names,
                       EXISTS (
                           SELECT 1
                           FROM personal_certifications pc
                           JOIN professional_profiles pp ON pp.id = pc.profile_id
                           WHERE pp.user_id = :userId
                             AND lower(btrim(pc.name)) = lower(btrim(c.title))
                             AND lower(coalesce(btrim(pc.institution), '')) = lower(btrim(c.institution))
                       ) AS added_to_resume
                FROM user_study_courses usc
                JOIN courses c ON c.id = usc.course_id
                WHERE usc.user_id = :userId
                ORDER BY CASE usc.status
                             WHEN 'EM_ANDAMENTO' THEN 0
                             WHEN 'NAO_INICIADO' THEN 1
                             ELSE 2
                         END,
                         usc.added_at DESC,
                         c.title,
                         c.id
                """)
                .param("userId", userId)
                .param("hoje", hoje)
                .query((rs, rowNum) -> new CursoEstudo(
                        rs.getLong("course_id"),
                        rs.getString("title"),
                        rs.getString("institution"),
                        rs.getObject("duration_minutes", Integer.class),
                        rs.getString("access_url"),
                        ClassificacaoCertificado.valueOf(rs.getString("certificate_type")),
                        rs.getObject("enrollment_deadline", LocalDate.class),
                        rs.getBoolean("enrollment_open"),
                        rs.getString("language"),
                        rs.getObject("last_verified_at", LocalDate.class),
                        List.of((String[]) rs.getArray("skill_names").getArray()),
                        StatusCursoEstudo.valueOf(rs.getString("status")),
                        paraInstant(rs.getObject("added_at", OffsetDateTime.class)),
                        paraInstant(rs.getObject("started_at", OffsetDateTime.class)),
                        paraInstant(rs.getObject("completed_at", OffsetDateTime.class)),
                        rs.getBoolean("added_to_resume")
                ))
                .list();
    }

    private static Instant paraInstant(OffsetDateTime valor) {
        return valor == null ? null : valor.toInstant();
    }

    Optional<Integer> consultarDisponibilidadeSemanal(long userId) {
        return jdbc.sql("""
                SELECT weekly_learning_hours
                FROM professional_profiles
                WHERE user_id = :userId
                """)
                .param("userId", userId)
                .query((rs, rowNum) -> rs.getObject("weekly_learning_hours", Integer.class))
                .optional();
    }

    Optional<CursoCatalogoResumo> consultarCursoGratuito(long courseId, LocalDate hoje) {
        return jdbc.sql("""
                SELECT id,
                       title,
                       institution,
                       duration_minutes,
                       (enrollment_deadline IS NULL OR enrollment_deadline >= :hoje) AS enrollment_open
                FROM courses
                WHERE id = :courseId AND is_free IS TRUE
                """)
                .param("courseId", courseId)
                .param("hoje", hoje)
                .query((rs, rowNum) -> new CursoCatalogoResumo(
                        rs.getLong("id"),
                        rs.getString("title"),
                        rs.getString("institution"),
                        rs.getObject("duration_minutes", Integer.class),
                        rs.getBoolean("enrollment_open")
                ))
                .optional();
    }

    Set<Long> filtrarCursosGratuitosExistentes(Set<Long> courseIds) {
        if (courseIds.isEmpty()) {
            return Set.of();
        }
        return Set.copyOf(jdbc.sql("""
                SELECT id FROM courses WHERE is_free IS TRUE AND id IN (:ids)
                """)
                .param("ids", courseIds)
                .query(Long.class)
                .list());
    }

    boolean possuiCursoSelecionado(long userId, long courseId) {
        return jdbc.sql("""
                SELECT EXISTS (
                    SELECT 1 FROM user_study_courses WHERE user_id = :userId AND course_id = :courseId
                )
                """)
                .param("userId", userId)
                .param("courseId", courseId)
                .query(Boolean.class)
                .single();
    }

    Optional<StatusCursoEstudo> consultarStatusCursoSelecionado(long userId, long courseId) {
        return jdbc.sql("""
                SELECT status FROM user_study_courses WHERE user_id = :userId AND course_id = :courseId
                """)
                .param("userId", userId)
                .param("courseId", courseId)
                .query((rs, rowNum) -> StatusCursoEstudo.valueOf(rs.getString("status")))
                .optional();
    }

    void adicionarSeAusente(long userId, long courseId) {
        jdbc.sql("""
                INSERT INTO user_study_courses (user_id, course_id, status)
                VALUES (:userId, :courseId, 'NAO_INICIADO')
                ON CONFLICT (user_id, course_id) DO NOTHING
                """)
                .param("userId", userId)
                .param("courseId", courseId)
                .update();
    }

    int atualizarStatus(long userId, long courseId, StatusCursoEstudo status) {
        return switch (status) {
            case NAO_INICIADO -> jdbc.sql("""
                    UPDATE user_study_courses
                    SET status = 'NAO_INICIADO',
                        started_at = NULL,
                        completed_at = NULL
                    WHERE user_id = :userId AND course_id = :courseId
                    """)
                    .param("userId", userId)
                    .param("courseId", courseId)
                    .update();
            case EM_ANDAMENTO -> jdbc.sql("""
                    UPDATE user_study_courses
                    SET status = 'EM_ANDAMENTO',
                        started_at = COALESCE(started_at, CURRENT_TIMESTAMP),
                        completed_at = NULL
                    WHERE user_id = :userId AND course_id = :courseId
                    """)
                    .param("userId", userId)
                    .param("courseId", courseId)
                    .update();
            case CONCLUIDO -> jdbc.sql("""
                    UPDATE user_study_courses
                    SET status = 'CONCLUIDO',
                        started_at = COALESCE(started_at, CURRENT_TIMESTAMP),
                        completed_at = COALESCE(completed_at, CURRENT_TIMESTAMP)
                    WHERE user_id = :userId AND course_id = :courseId
                    """)
                    .param("userId", userId)
                    .param("courseId", courseId)
                    .update();
        };
    }

    int remover(long userId, long courseId) {
        return jdbc.sql("""
                DELETE FROM user_study_courses
                WHERE user_id = :userId AND course_id = :courseId
                """)
                .param("userId", userId)
                .param("courseId", courseId)
                .update();
    }

    void removerAusentes(long userId, Set<Long> manterIds) {
        if (manterIds.isEmpty()) {
            jdbc.sql("DELETE FROM user_study_courses WHERE user_id = :userId")
                    .param("userId", userId)
                    .update();
            return;
        }
        jdbc.sql("DELETE FROM user_study_courses WHERE user_id = :userId AND course_id NOT IN (:ids)")
                .param("userId", userId)
                .param("ids", manterIds)
                .update();
    }

    Optional<Long> buscarProfileId(long userId) {
        return jdbc.sql("SELECT id FROM professional_profiles WHERE user_id = :userId")
                .param("userId", userId)
                .query(Long.class)
                .optional();
    }

    boolean existeCertificacaoEquivalente(long profileId, String name, String institution) {
        return jdbc.sql("""
                SELECT EXISTS (
                    SELECT 1
                    FROM personal_certifications
                    WHERE profile_id = :profileId
                      AND lower(btrim(name)) = lower(btrim(:name))
                      AND lower(coalesce(btrim(institution), '')) = lower(coalesce(btrim(:institution), ''))
                )
                """)
                .param("profileId", profileId)
                .param("name", name)
                .param("institution", institution)
                .query(Boolean.class)
                .single();
    }

    long inserirCertificacaoDeCurso(long profileId, String name, String institution,
                                    Integer workloadHours, LocalDate completedOn) {
        return jdbc.sql("""
                INSERT INTO personal_certifications (profile_id, name, institution, workload_hours, completed_on, credential_url)
                VALUES (:profileId, :name, :institution, :workloadHours, :completedOn, NULL)
                RETURNING id
                """)
                .param("profileId", profileId)
                .param("name", name)
                .param("institution", institution)
                .param("workloadHours", workloadHours)
                .param("completedOn", completedOn)
                .query(Long.class)
                .single();
    }

    record CursoCatalogoResumo(long id, String title, String institution, Integer durationMinutes,
                               boolean enrollmentOpen) {
    }
}
