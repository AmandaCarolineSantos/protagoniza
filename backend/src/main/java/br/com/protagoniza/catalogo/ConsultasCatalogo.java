package br.com.protagoniza.catalogo;

import java.util.List;

import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Repository;

@Repository
public class ConsultasCatalogo {

    private static final int PAGE_SIZE = 30;

    private final JdbcClient jdbc;

    ConsultasCatalogo(JdbcClient jdbc) {
        this.jdbc = jdbc;
    }

    PaginaCatalogo listarAreas(int page) {
        return paginar(jdbc.sql("SELECT id, name FROM career_areas ORDER BY name, id LIMIT :limit OFFSET :offset"), page);
    }

    PaginaCatalogo listarProfissoes(long areaId, int page) {
        return paginar(jdbc.sql("""
                SELECT id, name FROM professions WHERE career_area_id = :areaId
                ORDER BY name, id LIMIT :limit OFFSET :offset
                """).param("areaId", areaId), page);
    }

    PaginaCatalogo listarCompetencias(int page, String busca) {
        if (busca.isEmpty()) {
            return paginar(jdbc.sql("SELECT id, name FROM skills ORDER BY name, id LIMIT :limit OFFSET :offset"), page);
        }
        return paginar(jdbc.sql("""
                SELECT skill.id, skill.name FROM skills skill
                WHERE strpos(lower(skill.name), lower(:busca)) > 0 OR EXISTS (
                    SELECT 1 FROM skill_synonyms synonym
                    WHERE synonym.skill_id = skill.id AND strpos(lower(synonym.name), lower(:busca)) > 0
                )
                ORDER BY skill.name, skill.id LIMIT :limit OFFSET :offset
                """).param("busca", busca), page);
    }

    public List<TermoCompetencia> listarTermosCompetencias() {
        return jdbc.sql("""
                SELECT skills.id AS skill_id, skills.name, skill_synonyms.name AS synonym
                FROM skills LEFT JOIN skill_synonyms ON skill_synonyms.skill_id = skills.id
                ORDER BY skills.id, skill_synonyms.name
                """).query((result, row) -> new TermoCompetencia(result.getLong("skill_id"), result.getString("name"),
                result.getString("synonym"))).list();
    }

    private PaginaCatalogo paginar(JdbcClient.StatementSpec query, int page) {
        List<ItemCatalogo> rows = query.param("limit", PAGE_SIZE + 1).param("offset", (long) page * PAGE_SIZE)
                .query((result, row) -> new ItemCatalogo(result.getLong("id"), result.getString("name"))).list();
        return new PaginaCatalogo(rows.stream().limit(PAGE_SIZE).toList(), rows.size() > PAGE_SIZE);
    }

    public record TermoCompetencia(long skillId, String name, String synonym) {
    }

    public record ItemCatalogo(long id, String name) {
    }

    record PaginaCatalogo(List<ItemCatalogo> items, boolean hasNext) {
    }
}
