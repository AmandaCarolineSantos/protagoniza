package br.com.protagoniza.conta;

import java.util.Optional;

import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Repository;

@Repository
class RepositorioRedefinicaoSenha {
    private final JdbcClient jdbc;

    RepositorioRedefinicaoSenha(JdbcClient jdbc) {
        this.jdbc = jdbc;
    }

    boolean emitir(String email, String hash) {
        return jdbc.sql("""
                INSERT INTO password_resets (user_id, token_hash, issued_at, expires_at)
                SELECT id, :hash, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP + interval '30 minutes'
                FROM user_accounts WHERE email = :email
                ON CONFLICT (user_id) DO UPDATE
                SET token_hash = EXCLUDED.token_hash, issued_at = EXCLUDED.issued_at, expires_at = EXCLUDED.expires_at
                WHERE password_resets.issued_at <= CURRENT_TIMESTAMP - interval '2 minutes'
                """).param("email", email).param("hash", hash).update() == 1;
    }

    Optional<Long> consumir(String hash) {
        return jdbc.sql("""
                DELETE FROM password_resets WHERE token_hash = :hash AND expires_at > CURRENT_TIMESTAMP
                RETURNING user_id
                """).param("hash", hash).query(Long.class).optional();
    }

    String atualizarSenha(long conta, String hashSenha) {
        return jdbc.sql("""
                UPDATE user_accounts SET password_hash = :senha, password_version = password_version + 1
                WHERE id = :conta RETURNING email
                """).param("senha", hashSenha).param("conta", conta).query(String.class).single();
    }
}
