package br.com.protagoniza.perfil;

import java.net.URI;
import java.time.LocalDate;
import java.util.List;
import java.util.Locale;
import java.util.Map;

import br.com.protagoniza.perfil.ControladorFormacaoIdiomas.DadosCertificacao;
import br.com.protagoniza.perfil.ControladorFormacaoIdiomas.DadosFormacao;
import br.com.protagoniza.perfil.ControladorFormacaoIdiomas.DadosIdioma;
import br.com.protagoniza.perfil.ControladorFormacaoIdiomas.NivelFormacao;
import br.com.protagoniza.perfil.ControladorFormacaoIdiomas.NivelIdioma;
import br.com.protagoniza.perfil.ControladorFormacaoIdiomas.ResumoCertificacao;
import br.com.protagoniza.perfil.ControladorFormacaoIdiomas.ResumoFormacao;
import br.com.protagoniza.perfil.ControladorFormacaoIdiomas.ResumoIdioma;
import br.com.protagoniza.perfil.ControladorFormacaoIdiomas.SituacaoFormacao;
import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
@Transactional(readOnly = true)
public class ServicoFormacaoIdiomas {

    private final JdbcClient jdbc;

    ServicoFormacaoIdiomas(JdbcClient jdbc) {
        this.jdbc = jdbc;
    }

    public List<ResumoFormacao> listarFormacoes(long userId) {
        return mapearFormacoes(jdbc.sql("""
                SELECT e.id, e.institution, e.course, e.level, e.status, e.started_on, e.ended_on
                FROM academic_educations e
                JOIN professional_profiles p ON p.id = e.profile_id
                WHERE p.user_id = :userId
                ORDER BY e.id DESC
                """).param("userId", userId)).list();
    }

    @Transactional
    public ResumoFormacao criarFormacao(long userId, DadosFormacao input) {
        validarDatas(input.startedOn(), input.endedOn());
        return mapearFormacoes(jdbc.sql("""
                INSERT INTO academic_educations (profile_id, institution, course, level, status, started_on, ended_on)
                SELECT p.id, :institution, :course, :level, :status, :startedOn, :endedOn
                FROM professional_profiles p WHERE p.user_id = :userId
                RETURNING id, institution, course, level, status, started_on, ended_on
                """)
                .param("userId", userId)
                .param("institution", input.institution().strip())
                .param("course", input.course().strip())
                .param("level", input.level().name())
                .param("status", input.status().name())
                .param("startedOn", input.startedOn())
                .param("endedOn", input.endedOn())).optional()
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Perfil não encontrado"));
    }

    @Transactional
    public ResumoFormacao atualizarFormacao(long userId, long id, DadosFormacao input) {
        validarDatas(input.startedOn(), input.endedOn());
        return mapearFormacoes(jdbc.sql("""
                UPDATE academic_educations e
                SET institution = :institution, course = :course, level = :level, status = :status,
                    started_on = :startedOn, ended_on = :endedOn
                FROM professional_profiles p
                WHERE e.id = :id AND e.profile_id = p.id AND p.user_id = :userId
                RETURNING e.id, e.institution, e.course, e.level, e.status, e.started_on, e.ended_on
                """)
                .param("id", id)
                .param("userId", userId)
                .param("institution", input.institution().strip())
                .param("course", input.course().strip())
                .param("level", input.level().name())
                .param("status", input.status().name())
                .param("startedOn", input.startedOn())
                .param("endedOn", input.endedOn())).optional()
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Formação não encontrada"));
    }

    @Transactional
    public void removerFormacao(long userId, long id) {
        int removidos = jdbc.sql("""
                DELETE FROM academic_educations e
                USING professional_profiles p
                WHERE e.id = :id AND e.profile_id = p.id AND p.user_id = :userId
                """).params(Map.of("id", id, "userId", userId)).update();
        if (removidos == 0) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Formação não encontrada");
        }
    }

    public List<ResumoCertificacao> listarCertificacoes(long userId) {
        return mapearCertificacoes(jdbc.sql("""
                SELECT c.id, c.name, c.institution, c.workload_hours, c.completed_on, c.credential_url
                FROM personal_certifications c
                JOIN professional_profiles p ON p.id = c.profile_id
                WHERE p.user_id = :userId
                ORDER BY c.id DESC
                """).param("userId", userId)).list();
    }

    @Transactional
    public ResumoCertificacao criarCertificacao(long userId, DadosCertificacao input) {
        String url = validarUrlOpcional(input.credentialUrl());
        return mapearCertificacoes(jdbc.sql("""
                INSERT INTO personal_certifications (profile_id, name, institution, workload_hours, completed_on, credential_url)
                SELECT p.id, :name, :institution, :workloadHours, :completedOn, :credentialUrl
                FROM professional_profiles p WHERE p.user_id = :userId
                RETURNING id, name, institution, workload_hours, completed_on, credential_url
                """)
                .param("userId", userId)
                .param("name", input.name().strip())
                .param("institution", limparOpcional(input.institution()))
                .param("workloadHours", input.workloadHours())
                .param("completedOn", input.completedOn())
                .param("credentialUrl", url)).optional()
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Perfil não encontrado"));
    }

    @Transactional
    public ResumoCertificacao atualizarCertificacao(long userId, long id, DadosCertificacao input) {
        String url = validarUrlOpcional(input.credentialUrl());
        return mapearCertificacoes(jdbc.sql("""
                UPDATE personal_certifications c
                SET name = :name, institution = :institution, workload_hours = :workloadHours,
                    completed_on = :completedOn, credential_url = :credentialUrl
                FROM professional_profiles p
                WHERE c.id = :id AND c.profile_id = p.id AND p.user_id = :userId
                RETURNING c.id, c.name, c.institution, c.workload_hours, c.completed_on, c.credential_url
                """)
                .param("id", id)
                .param("userId", userId)
                .param("name", input.name().strip())
                .param("institution", limparOpcional(input.institution()))
                .param("workloadHours", input.workloadHours())
                .param("completedOn", input.completedOn())
                .param("credentialUrl", url)).optional()
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Certificação não encontrada"));
    }

    @Transactional
    public void removerCertificacao(long userId, long id) {
        int removidos = jdbc.sql("""
                DELETE FROM personal_certifications c
                USING professional_profiles p
                WHERE c.id = :id AND c.profile_id = p.id AND p.user_id = :userId
                """).params(Map.of("id", id, "userId", userId)).update();
        if (removidos == 0) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Certificação não encontrada");
        }
    }

    public List<ResumoIdioma> listarIdiomas(long userId) {
        return mapearIdiomas(jdbc.sql("""
                SELECT l.id, l.language, l.proficiency
                FROM user_languages l
                JOIN professional_profiles p ON p.id = l.profile_id
                WHERE p.user_id = :userId
                ORDER BY l.id DESC
                """).param("userId", userId)).list();
    }

    @Transactional
    public ResumoIdioma criarIdioma(long userId, DadosIdioma input) {
        return mapearIdiomas(jdbc.sql("""
                INSERT INTO user_languages (profile_id, language, proficiency)
                SELECT p.id, :language, :proficiency
                FROM professional_profiles p WHERE p.user_id = :userId
                RETURNING id, language, proficiency
                """)
                .param("userId", userId)
                .param("language", input.language().strip())
                .param("proficiency", input.proficiency().name())).optional()
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Perfil não encontrado"));
    }

    @Transactional
    public ResumoIdioma atualizarIdioma(long userId, long id, DadosIdioma input) {
        return mapearIdiomas(jdbc.sql("""
                UPDATE user_languages l
                SET language = :language, proficiency = :proficiency
                FROM professional_profiles p
                WHERE l.id = :id AND l.profile_id = p.id AND p.user_id = :userId
                RETURNING l.id, l.language, l.proficiency
                """)
                .param("id", id)
                .param("userId", userId)
                .param("language", input.language().strip())
                .param("proficiency", input.proficiency().name())).optional()
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Idioma não encontrado"));
    }

    @Transactional
    public void removerIdioma(long userId, long id) {
        int removidos = jdbc.sql("""
                DELETE FROM user_languages l
                USING professional_profiles p
                WHERE l.id = :id AND l.profile_id = p.id AND p.user_id = :userId
                """).params(Map.of("id", id, "userId", userId)).update();
        if (removidos == 0) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Idioma não encontrado");
        }
    }

    private static void validarDatas(LocalDate inicio, LocalDate fim) {
        if (inicio != null && fim != null && fim.isBefore(inicio)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "A data de conclusão deve ser igual ou posterior à inicial");
        }
    }

    private static String limparOpcional(String valor) {
        if (valor == null) {
            return null;
        }
        String limpo = valor.strip();
        return limpo.isEmpty() ? null : limpo;
    }

    private static String validarUrlOpcional(String valor) {
        String limpo = limparOpcional(valor);
        if (limpo == null) {
            return null;
        }
        if (limpo.toLowerCase(Locale.ROOT).startsWith("http://") || limpo.toLowerCase(Locale.ROOT).startsWith("https://")) {
            try {
                URI uri = URI.create(limpo);
                if (uri.getHost() == null || uri.getHost().isBlank()) {
                    throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Informe um link válido iniciado por http:// ou https://");
                }
            } catch (IllegalArgumentException ex) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Informe um link válido iniciado por http:// ou https://");
            }
        }
        return limpo;
    }

    private JdbcClient.MappedQuerySpec<ResumoFormacao> mapearFormacoes(JdbcClient.StatementSpec sql) {
        return sql.query((rs, row) -> new ResumoFormacao(
                rs.getLong("id"),
                rs.getString("institution"),
                rs.getString("course"),
                NivelFormacao.valueOf(rs.getString("level")),
                SituacaoFormacao.valueOf(rs.getString("status")),
                rs.getObject("started_on", LocalDate.class),
                rs.getObject("ended_on", LocalDate.class)
        ));
    }

    private JdbcClient.MappedQuerySpec<ResumoCertificacao> mapearCertificacoes(JdbcClient.StatementSpec sql) {
        return sql.query((rs, row) -> new ResumoCertificacao(
                rs.getLong("id"),
                rs.getString("name"),
                rs.getString("institution"),
                rs.getObject("workload_hours", Integer.class),
                rs.getObject("completed_on", LocalDate.class),
                rs.getString("credential_url")
        ));
    }

    private JdbcClient.MappedQuerySpec<ResumoIdioma> mapearIdiomas(JdbcClient.StatementSpec sql) {
        return sql.query((rs, row) -> new ResumoIdioma(
                rs.getLong("id"),
                rs.getString("language"),
                NivelIdioma.valueOf(rs.getString("proficiency"))
        ));
    }
}
