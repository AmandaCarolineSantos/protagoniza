package br.com.protagoniza.conta;

import java.security.SecureRandom;
import java.time.Clock;
import java.time.Instant;
import java.time.ZoneOffset;
import java.time.temporal.ChronoUnit;
import java.util.Base64;

import org.junit.jupiter.api.Test;
import org.springframework.security.oauth2.jwt.JwtException;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

class TesteTokensDeAcesso {

    private final ConfiguracaoJwt configuration = new ConfiguracaoJwt();
    private final RepositorioContaUsuaria contas = mock(RepositorioContaUsuaria.class);
    private final RevogacoesToken revogacoes = mock(RevogacoesToken.class);
    private final RepositorioSessoes sessoes = mock(RepositorioSessoes.class);
    private final String secret = gerarChaveAleatoria();

    @Test
    void emiteTokenDeCurtaDuracaoComIdDaConta() {
        Instant now = Instant.now().truncatedTo(ChronoUnit.SECONDS);
        var key = configuration.chaveJwt(secret);
        var tokens = new TokensDeAcesso(configuration.codificadorJwt(key), Clock.fixed(now, ZoneOffset.UTC));

        when(contas.existsByIdAndVersaoSenha(12L, 2)).thenReturn(true);
        var jwt = configuration.decodificadorJwt(key, contas, revogacoes, sessoes, Clock.fixed(now, ZoneOffset.UTC))
                .decode(tokens.emitir(12L, 2).getTokenValue());

        assertThat(jwt.getSubject()).isEqualTo("12");
        assertThat(jwt.getIssuedAt()).isEqualTo(now);
        assertThat(jwt.getExpiresAt()).isEqualTo(now.plusSeconds(900));
        assertThat(jwt.getClaims()).containsOnlyKeys("sub", "iss", "aud", "iat", "exp", "pv", "jti");
    }

    @Test
    void limitaExpiracaoDoJwtAoLimiteAbsolutoDaSessao() {
        Instant now = Instant.now().truncatedTo(ChronoUnit.SECONDS);
        Instant limiteSessao = now.plusSeconds(300);
        var familia = java.util.UUID.randomUUID();
        var key = configuration.chaveJwt(secret);
        var tokens = new TokensDeAcesso(configuration.codificadorJwt(key), Clock.fixed(now, ZoneOffset.UTC));

        var emitido = tokens.emitir(12L, 1, familia, limiteSessao);
        assertThat(emitido.getExpiresAt()).isEqualTo(limiteSessao);
        assertThat(emitido.getClaimAsString("sid")).isEqualTo(familia.toString());
    }

    @Test
    void rejeitaTokenAssinadoComOutraChave() {
        var key = configuration.chaveJwt(secret);
        var otherKey = configuration.chaveJwt(gerarChaveAleatoria());
        var tokens = new TokensDeAcesso(configuration.codificadorJwt(otherKey), Clock.systemUTC());

        assertThatThrownBy(() -> configuration.decodificadorJwt(key, contas, revogacoes, sessoes, Clock.systemUTC())
                .decode(tokens.emitir(12L, 0).getTokenValue()))
                .isInstanceOf(JwtException.class);
    }

    @Test
    void rejeitaTokenExpirado() {
        var key = configuration.chaveJwt(secret);
        var earlierClock = Clock.fixed(Instant.now().minusSeconds(1_800), ZoneOffset.UTC);
        var tokens = new TokensDeAcesso(configuration.codificadorJwt(key), earlierClock);

        assertThatThrownBy(() -> configuration.decodificadorJwt(key, contas, revogacoes, sessoes, Clock.systemUTC())
                .decode(tokens.emitir(12L, 0).getTokenValue()))
                .isInstanceOf(JwtException.class);
    }

    @Test
    void rejeitaChaveComMenosDeTrintaEDoisBytes() {
        assertThatThrownBy(() -> configuration.chaveJwt("AA=="))
                .isInstanceOf(IllegalArgumentException.class);
    }

    private static String gerarChaveAleatoria() {
        byte[] bytes = new byte[32];
        new SecureRandom().nextBytes(bytes);
        return Base64.getEncoder().encodeToString(bytes);
    }
}
