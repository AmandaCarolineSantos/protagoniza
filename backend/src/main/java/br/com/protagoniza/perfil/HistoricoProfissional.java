package br.com.protagoniza.perfil;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;

import br.com.protagoniza.catalogo.ConsultasCatalogo.ItemCatalogo;
import br.com.protagoniza.perfil.ControladorHistoricoProfissional.ResumoExperiencia;
import br.com.protagoniza.perfil.ControladorHistoricoProfissional.DadosExperiencia;
import br.com.protagoniza.perfil.ControladorHistoricoProfissional.PaginaExperiencias;
import br.com.protagoniza.perfil.ControladorHistoricoProfissional.RespostaCompetencias;
import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
@Transactional(readOnly = true)
class HistoricoProfissional {

    private final JdbcClient jdbc;

    HistoricoProfissional(JdbcClient jdbc) {
        this.jdbc = jdbc;
    }

    PaginaExperiencias listarExperiencias(long userId, int page) {
        List<ResumoExperiencia> experiences = mapearExperiencias(jdbc.sql("""
                SELECT e.* FROM professional_experiences e
                JOIN professional_profiles p ON p.id = e.profile_id WHERE p.user_id = :userId
                ORDER BY e.id DESC LIMIT 21 OFFSET :offset
                """).params(Map.of("userId", userId, "offset", (long) page * 20))).list();
        return new PaginaExperiencias(experiences.stream().limit(20).toList(), experiences.size() > 20);
    }

    @Transactional
    ResumoExperiencia criarExperiencia(long userId, DadosExperiencia input) {
        return mapearExperiencias(prepararParametros(jdbc.sql("""
                INSERT INTO professional_experiences (profile_id, role, organization, started_on, ended_on, description)
                SELECT p.id, :role, :organization, :startedOn, :endedOn, :description
                FROM professional_profiles p WHERE p.user_id = :userId
                RETURNING id, role, organization, started_on, ended_on, description
                """), input).param("userId", userId)).optional()
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Perfil não encontrado"));
    }

    @Transactional
    ResumoExperiencia atualizarExperiencia(long userId, long id, DadosExperiencia input) {
        return mapearExperiencias(prepararParametros(jdbc.sql("""
                UPDATE professional_experiences e SET role = :role, organization = :organization,
                started_on = :startedOn, ended_on = :endedOn, description = :description
                FROM professional_profiles p WHERE e.id = :id AND p.user_id = :userId AND e.profile_id = p.id
                RETURNING e.id, e.role, e.organization, e.started_on, e.ended_on, e.description
                """), input).params(Map.of("id", id, "userId", userId))).optional()
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Experiência não encontrada"));
    }

    RespostaCompetencias listarCompetencias(long userId) {
        List<ItemCatalogo> items = jdbc.sql("""
                SELECT skill.id, skill.name FROM user_skills selection
                JOIN skills skill ON skill.id = selection.skill_id
                WHERE selection.user_id = :userId ORDER BY skill.id
                """).param("userId", userId).query((result, row) ->
                new ItemCatalogo(result.getLong("id"), result.getString("name"))).list();
        return new RespostaCompetencias(items.stream().map(ItemCatalogo::id).toList(), items);
    }

    @Transactional
    RespostaCompetencias substituirCompetencias(long userId, List<Long> skillIds) {
        List<Long> selected = skillIds.stream().distinct().sorted().toList();
        jdbc.sql("SELECT id FROM professional_profiles WHERE user_id = :userId FOR UPDATE")
                .param("userId", userId).query(Long.class).optional()
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Perfil não encontrado"));
        if (!selected.isEmpty()) {
            List<Long> found = jdbc.sql("SELECT id FROM skills WHERE id IN (:ids) FOR KEY SHARE")
                    .param("ids", selected).query(Long.class).list();
            if (found.size() != selected.size()) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "A seleção contém uma competência desconhecida");
            }
        }
        jdbc.sql("DELETE FROM user_skills WHERE user_id = :userId").param("userId", userId).update();
        if (!selected.isEmpty()) {
            jdbc.sql("INSERT INTO user_skills (user_id, skill_id) SELECT :userId, id FROM skills WHERE id IN (:ids)")
                    .param("userId", userId).param("ids", selected).update();
        }
        return listarCompetencias(userId);
    }

    private JdbcClient.StatementSpec prepararParametros(JdbcClient.StatementSpec sql, DadosExperiencia input) {
        if (input.startedOn() != null && input.endedOn() != null && input.endedOn().isBefore(input.startedOn())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "A data final deve ser igual ou posterior à inicial");
        }
        return sql.param("role", input.role().strip()).param("organization", input.organization())
                .param("startedOn", input.startedOn()).param("endedOn", input.endedOn())
                .param("description", input.description());
    }

    private JdbcClient.MappedQuerySpec<ResumoExperiencia> mapearExperiencias(JdbcClient.StatementSpec sql) {
        return sql.query((result, row) -> new ResumoExperiencia(result.getLong("id"), result.getString("role"),
                result.getString("organization"), result.getObject("started_on", LocalDate.class),
                result.getObject("ended_on", LocalDate.class), result.getString("description")));
    }
}
