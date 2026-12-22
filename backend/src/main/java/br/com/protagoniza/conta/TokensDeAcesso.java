package br.com.protagoniza.conta;

import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.util.List;
import java.util.UUID;

import org.springframework.security.oauth2.jose.jws.MacAlgorithm;
import org.springframework.security.oauth2.jwt.JwsHeader;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.security.oauth2.jwt.JwtClaimsSet;
import org.springframework.security.oauth2.jwt.JwtEncoder;
import org.springframework.security.oauth2.jwt.JwtEncoderParameters;

final class TokensDeAcesso {

    private static final Duration LIFETIME = Duration.ofMinutes(15);

    private final JwtEncoder encoder;
    private final Clock clock;

    TokensDeAcesso(JwtEncoder encoder, Clock clock) {
        this.encoder = encoder;
        this.clock = clock;
    }

    Jwt emitir(long userId, int versaoSenha) {
        Instant now = clock.instant();
        var claims = JwtClaimsSet.builder()
                .issuer(ConfiguracaoJwt.ISSUER)
                .audience(List.of(ConfiguracaoJwt.AUDIENCE))
                .subject(Long.toString(userId))
                .id(UUID.randomUUID().toString())
                .claim("pv", versaoSenha)
                .issuedAt(now)
                .expiresAt(now.plus(LIFETIME))
                .build();
        return encoder.encode(JwtEncoderParameters.from(JwsHeader.with(MacAlgorithm.HS256).build(), claims));
    }
}
