package br.com.protagoniza.conta;

import java.time.Instant;
import java.time.OffsetDateTime;
import java.time.ZoneOffset;
import java.util.Optional;
import java.util.UUID;

import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Repository;

@Repository
class RepositorioSessoes {

    private final JdbcClient jdbc;

    RepositorioSessoes(JdbcClient jdbc) {
        this.jdbc = jdbc;
    }

    void criar(UUID id, long contaId, UUID familiaId, String hashToken, Instant emitidoEm, Instant expiraEm) {
        OffsetDateTime emitido = emitidoEm.atOffset(ZoneOffset.UTC);
        OffsetDateTime expira = expiraEm.atOffset(ZoneOffset.UTC);
        jdbc.sql("""
                INSERT INTO auth_sessions (
                    id, user_id, family_id, refresh_token_hash, issued_at, expires_at, last_refreshed_at
                )
                VALUES (:id, :conta, :familia, :hash, :emitido, :expira, :emitido)
                """)
                .param("id", id)
                .param("conta", contaId)
                .param("familia", familiaId)
                .param("hash", hashToken)
                .param("emitido", emitido)
                .param("expira", expira)
                .update();
    }

    Optional<RegistroSessao> buscarPorHashParaAtualizacao(String hashToken) {
        return jdbc.sql("""
                SELECT id, user_id, family_id, issued_at, expires_at, last_refreshed_at, revoked_at, replaced_by
                FROM auth_sessions
                WHERE refresh_token_hash = :hash
                FOR UPDATE
                """).param("hash", hashToken).query((result, row) -> new RegistroSessao(
                        result.getObject("id", UUID.class),
                        result.getLong("user_id"),
                        result.getObject("family_id", UUID.class),
                        paraInstant(result.getObject("issued_at", OffsetDateTime.class)),
                        paraInstant(result.getObject("expires_at", OffsetDateTime.class)),
                        paraInstant(result.getObject("last_refreshed_at", OffsetDateTime.class)),
                        paraInstant(result.getObject("revoked_at", OffsetDateTime.class)),
                        result.getObject("replaced_by", UUID.class)))
                .optional();
    }

    void marcarSubstituida(UUID id, UUID substituidaPor, Instant agora) {
        jdbc.sql("""
                UPDATE auth_sessions
                SET revoked_at = :agora,
                    replaced_by = :substituidaPor,
                    last_refreshed_at = :agora
                WHERE id = :id
                """)
                .param("agora", agora.atOffset(ZoneOffset.UTC))
                .param("substituidaPor", substituidaPor)
                .param("id", id)
                .update();
    }

    void revogarFamilia(UUID familiaId, Instant agora) {
        jdbc.sql("""
                UPDATE auth_sessions
                SET revoked_at = COALESCE(revoked_at, :agora)
                WHERE family_id = :familia AND revoked_at IS NULL
                """)
                .param("agora", agora.atOffset(ZoneOffset.UTC))
                .param("familia", familiaId)
                .update();
    }

    void revogarTodasDaConta(long contaId, Instant agora) {
        jdbc.sql("""
                UPDATE auth_sessions
                SET revoked_at = COALESCE(revoked_at, :agora)
                WHERE user_id = :conta AND revoked_at IS NULL
                """)
                .param("agora", agora.atOffset(ZoneOffset.UTC))
                .param("conta", contaId)
                .update();
    }

    boolean familiaAtiva(UUID familiaId, long contaId, Instant agora) {
        return jdbc.sql("""
                SELECT EXISTS (
                    SELECT 1 FROM auth_sessions
                    WHERE family_id = :familia
                      AND user_id = :conta
                      AND revoked_at IS NULL
                      AND expires_at > :agora
                )
                """)
                .param("familia", familiaId)
                .param("conta", contaId)
                .param("agora", agora.atOffset(ZoneOffset.UTC))
                .query(Boolean.class)
                .single();
    }

    void revogarFamiliaPorHash(String hashToken, Instant agora) {
        Optional<UUID> familia = jdbc.sql("""
                SELECT family_id FROM auth_sessions WHERE refresh_token_hash = :hash FOR UPDATE
                """).param("hash", hashToken).query(UUID.class).optional();
        familia.ifPresent(id -> revogarFamilia(id, agora));
    }

    @Scheduled(fixedDelay = 600_000)
    void limparExpiradas() {
        jdbc.sql("DELETE FROM auth_sessions WHERE expires_at < CURRENT_TIMESTAMP").update();
    }

    private static Instant paraInstant(OffsetDateTime valor) {
        return valor == null ? null : valor.toInstant();
    }

    record RegistroSessao(
            UUID id,
            long contaId,
            UUID familiaId,
            Instant emitidoEm,
            Instant expiraEm,
            Instant renovadoEm,
            Instant revogadoEm,
            UUID substituidoPor) {}
}
