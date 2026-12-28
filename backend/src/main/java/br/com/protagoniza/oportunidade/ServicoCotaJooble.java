package br.com.protagoniza.oportunidade;

import java.time.Clock;
import java.time.LocalDate;
import java.time.ZoneOffset;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
class ServicoCotaJooble {

    static final int LIMITE_DIARIO_GLOBAL_PADRAO = 100;
    static final int LIMITE_DIARIO_CONTA_PADRAO = 10;
    static final String MENSAGEM_LIMITE_DIARIO =
            "O limite diário de consultas de vagas foi atingido. Você pode continuar pesquisando oportunidades pelos portais abaixo ou tentar novamente amanhã.";

    private final JdbcClient jdbc;
    private final Clock relogio;
    private final int limiteDiarioGlobal;
    private final int limiteDiarioConta;

    @Autowired
    ServicoCotaJooble(
            JdbcClient jdbc,
            @Value("${PROTAGONIZA_JOOBLE_LIMITE_DIARIO_GLOBAL:100}") int limiteDiarioGlobal,
            @Value("${PROTAGONIZA_JOOBLE_LIMITE_DIARIO_CONTA:10}") int limiteDiarioConta) {
        this(jdbc, Clock.systemUTC(), limiteDiarioGlobal, limiteDiarioConta);
    }

    ServicoCotaJooble(JdbcClient jdbc, Clock relogio, int limiteDiarioGlobal, int limiteDiarioConta) {
        this.jdbc = jdbc;
        this.relogio = relogio;
        this.limiteDiarioGlobal = ConfiguracaoJooble.limitar(limiteDiarioGlobal, 1, 10_000);
        this.limiteDiarioConta = ConfiguracaoJooble.limitar(limiteDiarioConta, 1, 1_000);
    }

    @Transactional
    public void reservarConsulta(long userId) {
        LocalDate hojeUtc = LocalDate.now(relogio.withZone(ZoneOffset.UTC));

        // Limpeza automatica de registros individuais de dias anteriores (minimizacao de dados)
        jdbc.sql("DELETE FROM jooble_user_daily_usage WHERE usage_date < :data")
                .param("data", hojeUtc).update();

        jdbc.sql("""
                INSERT INTO jooble_daily_usage (usage_date, request_count)
                VALUES (:data, 0)
                ON CONFLICT (usage_date) DO NOTHING
                """).param("data", hojeUtc).update();

        jdbc.sql("""
                INSERT INTO jooble_user_daily_usage (usage_date, user_id, request_count)
                VALUES (:data, :userId, 0)
                ON CONFLICT (usage_date, user_id) DO NOTHING
                """).param("data", hojeUtc).param("userId", userId).update();

        int contaAtualizada = jdbc.sql("""
                UPDATE jooble_user_daily_usage
                SET request_count = request_count + 1
                WHERE usage_date = :data
                  AND user_id = :userId
                  AND request_count < :limite
                """)
                .param("data", hojeUtc)
                .param("userId", userId)
                .param("limite", limiteDiarioConta)
                .update();
        if (contaAtualizada == 0) {
            throw new ResponseStatusException(HttpStatus.TOO_MANY_REQUESTS, MENSAGEM_LIMITE_DIARIO);
        }

        int globalAtualizado = jdbc.sql("""
                UPDATE jooble_daily_usage
                SET request_count = request_count + 1
                WHERE usage_date = :data
                  AND request_count < :limite
                """)
                .param("data", hojeUtc)
                .param("limite", limiteDiarioGlobal)
                .update();
        if (globalAtualizado == 0) {
            throw new ResponseStatusException(HttpStatus.TOO_MANY_REQUESTS, MENSAGEM_LIMITE_DIARIO);
        }
    }

    int consultarUsoGlobalHoje() {
        LocalDate hojeUtc = LocalDate.now(relogio.withZone(ZoneOffset.UTC));
        return jdbc.sql("SELECT request_count FROM jooble_daily_usage WHERE usage_date = :data")
                .param("data", hojeUtc).query(Integer.class).optional().orElse(0);
    }

    int consultarUsoContaHoje(long userId) {
        LocalDate hojeUtc = LocalDate.now(relogio.withZone(ZoneOffset.UTC));
        return jdbc.sql("SELECT request_count FROM jooble_user_daily_usage WHERE usage_date = :data AND user_id = :userId")
                .param("data", hojeUtc).param("userId", userId).query(Integer.class).optional().orElse(0);
    }
}
