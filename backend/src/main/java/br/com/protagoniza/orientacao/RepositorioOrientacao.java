package br.com.protagoniza.orientacao;

import java.util.ArrayList;
import java.util.Collection;
import java.util.Comparator;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

import br.com.protagoniza.orientacao.ControladorOrientacao.Afinidade;
import br.com.protagoniza.orientacao.ControladorOrientacao.Alternativa;
import br.com.protagoniza.orientacao.ControladorOrientacao.Pergunta;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Repository;

@Repository
class RepositorioOrientacao {

    private final JdbcClient jdbc;

    RepositorioOrientacao(JdbcClient jdbc) {
        this.jdbc = jdbc;
    }

    List<Pergunta> listarPerguntasAtivas(int limite) {
        return jdbc.sql("""
                SELECT p.id AS pergunta_id, p.prompt, a.id AS alternativa_id, a.label
                FROM (SELECT id, prompt, display_order FROM guidance_questions WHERE active
                    ORDER BY display_order, id LIMIT :limite) p
                LEFT JOIN guidance_options a ON a.question_id = p.id
                ORDER BY p.display_order, p.id, a.display_order, a.id
                """).param("limite", limite).query(result -> {
                    Map<Long, Pergunta> perguntas = new LinkedHashMap<>();
                    while (result.next()) {
                        long id = result.getLong("pergunta_id");
                        Pergunta pergunta = perguntas.get(id);
                        if (pergunta == null) {
                            pergunta = new Pergunta(id, result.getString("prompt"), new ArrayList<>());
                            perguntas.put(id, pergunta);
                        }
                        Long alternativaId = result.getObject("alternativa_id", Long.class);
                        if (alternativaId != null) {
                            pergunta.alternativas().add(new Alternativa(alternativaId, result.getString("label")));
                        }
                    }
                    return perguntas.values().stream()
                            .map(pergunta -> new Pergunta(pergunta.id(), pergunta.texto(), List.copyOf(pergunta.alternativas())))
                            .toList();
                });
    }

    /** Pontuação bruta por área, já com o índice de 0 a 100 calculado sobre o intervalo alcançável. */
    List<Afinidade> somarPontosPorArea(Collection<Long> alternativas) {
        return jdbc.sql("""
                WITH limites AS (
                    SELECT area_id, SUM(minimo) AS minimo, SUM(maximo) AS maximo FROM (
                        SELECT area.id AS area_id, question.id AS question_id,
                               MIN(COALESCE(peso.points, 0)) AS minimo, MAX(COALESCE(peso.points, 0)) AS maximo
                        FROM career_areas area
                        CROSS JOIN guidance_questions question
                        JOIN guidance_options opcao ON opcao.question_id = question.id
                        LEFT JOIN guidance_option_weights peso
                            ON peso.option_id = opcao.id AND peso.career_area_id = area.id
                        WHERE question.active
                        GROUP BY area.id, question.id
                    ) por_pergunta GROUP BY area_id
                )
                SELECT area.id, area.name, COALESCE(sum(peso.points), 0) AS pontos,
                       COALESCE(max(limites.minimo), 0) AS minimo, COALESCE(max(limites.maximo), 0) AS maximo
                FROM career_areas area
                LEFT JOIN limites ON limites.area_id = area.id
                LEFT JOIN guidance_option_weights peso ON peso.career_area_id = area.id AND peso.option_id IN (:ids)
                GROUP BY area.id, area.name
                """).param("ids", alternativas).query((result, row) -> new Afinidade(
                        result.getLong("id"), result.getString("name"), result.getLong("pontos"),
                        NormalizacaoAfinidade.normalizar(result.getLong("pontos"), result.getLong("minimo"),
                                result.getLong("maximo"))))
                .list().stream()
                .sorted(Comparator.comparingInt(Afinidade::indice).reversed()
                        .thenComparing(Comparator.comparingLong(Afinidade::pontos).reversed())
                        .thenComparing(Afinidade::nome).thenComparingLong(Afinidade::areaId))
                .toList();
    }
}

