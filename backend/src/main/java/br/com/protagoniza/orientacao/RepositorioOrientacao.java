package br.com.protagoniza.orientacao;

import java.time.Instant;
import java.time.OffsetDateTime;
import java.time.ZoneOffset;
import java.util.ArrayList;
import java.util.Collection;
import java.util.Comparator;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;

import br.com.protagoniza.orientacao.ControladorOrientacao.Afinidade;
import br.com.protagoniza.orientacao.ControladorOrientacao.Alternativa;
import br.com.protagoniza.orientacao.ControladorOrientacao.Pergunta;
import br.com.protagoniza.orientacao.ControladorOrientacao.Resposta;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Repository;

@Repository
class RepositorioOrientacao {

    private static final long CHAVE_LOCK_ORIENTACAO = 0x4F524945_00000000L;

    private final JdbcClient jdbc;

    RepositorioOrientacao(JdbcClient jdbc) {
        this.jdbc = jdbc;
    }

    /** Serializa gravações concorrentes do questionário por conta sem conflitos de serialização. */
    void bloquearContaNaTransacao(long contaId) {
        jdbc.sql("SELECT pg_advisory_xact_lock(:chave)")
                .param("chave", CHAVE_LOCK_ORIENTACAO ^ contaId)
                .query(Object.class)
                .optional();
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

    Optional<RegistroProgresso> buscarProgresso(long contaId) {
        return jdbc.sql("""
                SELECT status, current_step, pending_recalculation, updated_at, completed_at
                FROM guidance_progress
                WHERE user_id = :conta
                """).param("conta", contaId).query((result, row) -> new RegistroProgresso(
                        result.getString("status"),
                        result.getInt("current_step"),
                        result.getBoolean("pending_recalculation"),
                        paraInstant(result.getObject("updated_at", OffsetDateTime.class)),
                        paraInstant(result.getObject("completed_at", OffsetDateTime.class))))
                .optional();
    }

    List<Resposta> listarRespostas(long contaId) {
        return jdbc.sql("""
                SELECT r.question_id, r.option_id, r.answer_seq
                FROM guidance_answers r
                JOIN guidance_questions q ON q.id = r.question_id
                WHERE r.user_id = :conta AND q.active
                ORDER BY q.display_order, q.id
                """).param("conta", contaId)
                .query((result, row) -> new Resposta(
                        result.getLong("question_id"),
                        result.getLong("option_id"),
                        result.getLong("answer_seq")))
                .list();
    }

    List<Afinidade> listarResultado(long contaId) {
        return jdbc.sql("""
                SELECT r.career_area_id, a.name, r.raw_points, r.normalized_index
                FROM guidance_results r
                JOIN career_areas a ON a.id = r.career_area_id
                WHERE r.user_id = :conta
                ORDER BY r.rank_position, a.name, r.career_area_id
                """).param("conta", contaId)
                .query((result, row) -> new Afinidade(
                        result.getLong("career_area_id"),
                        result.getString("name"),
                        result.getLong("raw_points"),
                        result.getInt("normalized_index")))
                .list();
    }

    EstadoSalvamento salvarResposta(
            long contaId,
            long perguntaId,
            long alternativaId,
            Integer etapaAtual,
            Long versaoBase,
            Instant agora) {
        OffsetDateTime instante = agora.atOffset(ZoneOffset.UTC);
        Optional<RegistroResposta> anterior = jdbc.sql("""
                SELECT option_id, answer_seq FROM guidance_answers
                WHERE user_id = :conta AND question_id = :pergunta
                """).param("conta", contaId).param("pergunta", perguntaId)
                .query((rs, row) -> new RegistroResposta(rs.getLong("option_id"), rs.getLong("answer_seq")))
                .optional();

        long versaoAtual = anterior.map(RegistroResposta::sequencia).orElse(0L);
        // Controle otimista baseado na versão do servidor: rejeita escrita baseada em versão defasada.
        if (versaoBase != null && versaoBase != versaoAtual) {
            throw new org.springframework.web.server.ResponseStatusException(
                    org.springframework.http.HttpStatus.CONFLICT,
                    "Esta resposta foi atualizada em outra aba ou dispositivo. Atualize o progresso e tente novamente.");
        }

        long novaVersao = versaoAtual + 1;
        boolean alterouResposta = anterior.isEmpty() || anterior.get().alternativaId() != alternativaId;
        int etapa = etapaAtual == null ? 0 : etapaAtual;

        jdbc.sql("""
                INSERT INTO guidance_progress (user_id, status, current_step, pending_recalculation, created_at, updated_at)
                VALUES (:conta, 'IN_PROGRESS', :etapa, false, :agora, :agora)
                ON CONFLICT (user_id) DO UPDATE
                SET current_step = COALESCE(:etapaOpcional, guidance_progress.current_step),
                    pending_recalculation = CASE
                        WHEN guidance_progress.status = 'COMPLETED' AND :alterou THEN true
                        ELSE guidance_progress.pending_recalculation
                    END,
                    updated_at = :agora
                """)
                .param("conta", contaId)
                .param("etapa", etapa)
                .param("etapaOpcional", etapaAtual)
                .param("alterou", alterouResposta)
                .param("agora", instante)
                .update();

        jdbc.sql("""
                INSERT INTO guidance_answers (user_id, question_id, option_id, answer_seq, answered_at)
                VALUES (:conta, :pergunta, :alternativa, :versao, :agora)
                ON CONFLICT (user_id, question_id) DO UPDATE
                SET option_id = EXCLUDED.option_id,
                    answer_seq = EXCLUDED.answer_seq,
                    answered_at = EXCLUDED.answered_at
                """)
                .param("conta", contaId)
                .param("pergunta", perguntaId)
                .param("alternativa", alternativaId)
                .param("versao", novaVersao)
                .param("agora", instante)
                .update();

        return consultarEstadoAtual(contaId, alternativaId, novaVersao, agora);
    }

    private EstadoSalvamento consultarEstadoAtual(long contaId, long alternativaPersistida, long versao, Instant agora) {
        int totalRespondidas = jdbc.sql("""
                SELECT COUNT(*) FROM guidance_answers r
                JOIN guidance_questions q ON q.id = r.question_id
                WHERE r.user_id = :conta AND q.active
                """).param("conta", contaId).query(Integer.class).single();

        boolean revisaoPendente = jdbc.sql("""
                SELECT pending_recalculation FROM guidance_progress WHERE user_id = :conta
                """).param("conta", contaId).query(Boolean.class).single();

        return new EstadoSalvamento(alternativaPersistida, versao, totalRespondidas, revisaoPendente, agora);
    }

    void atualizarEtapa(long contaId, int etapaAtual, Instant agora) {
        OffsetDateTime instante = agora.atOffset(ZoneOffset.UTC);
        jdbc.sql("""
                INSERT INTO guidance_progress (user_id, status, current_step, pending_recalculation, created_at, updated_at)
                VALUES (:conta, 'IN_PROGRESS', :etapa, false, :agora, :agora)
                ON CONFLICT (user_id) DO UPDATE
                SET current_step = EXCLUDED.current_step,
                    updated_at = EXCLUDED.updated_at
                """)
                .param("conta", contaId)
                .param("etapa", etapaAtual)
                .param("agora", instante)
                .update();
    }

    void salvarConclusao(long contaId, Map<Long, Long> respostas, List<Afinidade> afinidades, Instant agora) {
        OffsetDateTime instante = agora.atOffset(ZoneOffset.UTC);
        int ultimaEtapa = Math.max(0, respostas.size() - 1);

        jdbc.sql("""
                INSERT INTO guidance_progress (
                    user_id, status, current_step, pending_recalculation, completed_at, created_at, updated_at
                )
                VALUES (:conta, 'COMPLETED', :etapa, false, :agora, :agora, :agora)
                ON CONFLICT (user_id) DO UPDATE
                SET status = 'COMPLETED',
                    current_step = :etapa,
                    pending_recalculation = false,
                    completed_at = :agora,
                    updated_at = :agora
                """)
                .param("conta", contaId)
                .param("etapa", ultimaEtapa)
                .param("agora", instante)
                .update();

        for (Map.Entry<Long, Long> resposta : respostas.entrySet()) {
            jdbc.sql("""
                    INSERT INTO guidance_answers (user_id, question_id, option_id, answer_seq, answered_at)
                    VALUES (:conta, :pergunta, :alternativa, 1, :agora)
                    ON CONFLICT (user_id, question_id) DO UPDATE
                    SET option_id = EXCLUDED.option_id,
                        answer_seq = CASE
                            WHEN guidance_answers.option_id <> EXCLUDED.option_id THEN guidance_answers.answer_seq + 1
                            ELSE GREATEST(guidance_answers.answer_seq, 1)
                        END,
                        answered_at = EXCLUDED.answered_at
                    """)
                    .param("conta", contaId)
                    .param("pergunta", resposta.getKey())
                    .param("alternativa", resposta.getValue())
                    .param("agora", instante)
                    .update();
        }

        jdbc.sql("DELETE FROM guidance_results WHERE user_id = :conta")
                .param("conta", contaId)
                .update();

        for (int indice = 0; indice < afinidades.size(); indice++) {
            Afinidade area = afinidades.get(indice);
            jdbc.sql("""
                    INSERT INTO guidance_results (
                        user_id, career_area_id, raw_points, normalized_index, rank_position, calculated_at
                    )
                    VALUES (:conta, :area, :pontos, :indice, :posicao, :agora)
                    """)
                    .param("conta", contaId)
                    .param("area", area.areaId())
                    .param("pontos", area.pontos())
                    .param("indice", area.indice())
                    .param("posicao", indice + 1)
                    .param("agora", instante)
                    .update();
        }
    }

    void reiniciar(long contaId) {
        jdbc.sql("DELETE FROM guidance_progress WHERE user_id = :conta")
                .param("conta", contaId)
                .update();
    }

    private static Instant paraInstant(OffsetDateTime valor) {
        return valor == null ? null : valor.toInstant();
    }

    private record RegistroResposta(long alternativaId, long sequencia) {}

    record RegistroProgresso(
            String estado,
            int etapaAtual,
            boolean revisaoPendente,
            Instant atualizadoEm,
            Instant concluidoEm) {}

    record EstadoSalvamento(
            long alternativaPersistida,
            long versao,
            int totalRespondidas,
            boolean revisaoPendente,
            Instant atualizadoEm) {}
}
