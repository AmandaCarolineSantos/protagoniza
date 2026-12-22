package br.com.protagoniza.curriculo;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Repository;

@Repository
public class LimiteEnviosCurriculo {
    private final JdbcClient jdbc;
    private final int maximo;
    private final int janelaSegundos;

    LimiteEnviosCurriculo(JdbcClient jdbc, @Value("${protagoniza.curriculo.limite:5}") int maximo,
                         @Value("${protagoniza.curriculo.janela-segundos:60}") int janelaSegundos) {
        if (maximo < 1 || janelaSegundos < 1) {
            throw new IllegalArgumentException("Configure limites positivos para o envio de currículos");
        }
        this.jdbc = jdbc;
        this.maximo = maximo;
        this.janelaSegundos = janelaSegundos;
    }

    public boolean registrar(long usuaria) {
        return jdbc.sql("""
                INSERT INTO resume_upload_limits AS limite (user_id, window_end, attempt_count)
                SELECT id, CURRENT_TIMESTAMP + :janela * interval '1 second', 1
                FROM user_accounts WHERE id = :usuaria
                ON CONFLICT (user_id) DO UPDATE SET
                    window_end = CASE WHEN limite.window_end <= CURRENT_TIMESTAMP
                        THEN EXCLUDED.window_end ELSE limite.window_end END,
                    attempt_count = CASE WHEN limite.window_end <= CURRENT_TIMESTAMP
                        THEN 1 ELSE limite.attempt_count + 1 END
                WHERE limite.window_end <= CURRENT_TIMESTAMP OR limite.attempt_count < :maximo
                """).param("usuaria", usuaria).param("janela", janelaSegundos)
                .param("maximo", maximo).update() == 1;
    }

    int janelaSegundos() {
        return janelaSegundos;
    }
}
