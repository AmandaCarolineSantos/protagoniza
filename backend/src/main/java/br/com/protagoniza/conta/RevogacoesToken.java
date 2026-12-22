package br.com.protagoniza.conta;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.time.ZoneOffset;
import java.util.HexFormat;

import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.stereotype.Repository;

@Repository
class RevogacoesToken {
    private final JdbcClient jdbc;

    RevogacoesToken(JdbcClient jdbc) {
        this.jdbc = jdbc;
    }

    void revogar(Jwt jwt) {
        jdbc.sql("""
                INSERT INTO revoked_access_tokens (token_digest, user_id, expires_at)
                SELECT :digest, id, :ate FROM user_accounts WHERE id = :conta
                ON CONFLICT (token_digest) DO NOTHING
                """).param("digest", resumir(jwt.getTokenValue()))
                .param("conta", Long.parseLong(jwt.getSubject()))
                .param("ate", jwt.getExpiresAt().plus(ConfiguracaoJwt.TOLERANCIA_RELOGIO).atOffset(ZoneOffset.UTC))
                .update();
    }

    boolean estaRevogado(String token) {
        return jdbc.sql("SELECT EXISTS (SELECT 1 FROM revoked_access_tokens WHERE token_digest = :digest)")
                .param("digest", resumir(token)).query(Boolean.class).single();
    }

    @Scheduled(fixedDelay = 600_000)
    void limparExpirados() {
        jdbc.sql("DELETE FROM revoked_access_tokens WHERE expires_at < CURRENT_TIMESTAMP").update();
    }

    private static String resumir(String token) {
        try {
            return HexFormat.of().formatHex(MessageDigest.getInstance("SHA-256")
                    .digest(token.getBytes(StandardCharsets.US_ASCII)));
        } catch (NoSuchAlgorithmException exception) {
            throw new IllegalStateException(exception);
        }
    }
}
