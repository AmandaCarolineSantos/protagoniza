package br.com.protagoniza.conta;

import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.util.Base64;
import java.util.List;
import java.util.Objects;
import javax.crypto.SecretKey;
import javax.crypto.spec.SecretKeySpec;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.scheduling.annotation.EnableScheduling;
import org.springframework.security.oauth2.jose.jws.MacAlgorithm;
import org.springframework.security.oauth2.jwt.BadJwtException;
import org.springframework.security.oauth2.jwt.JwtAudienceValidator;
import org.springframework.security.oauth2.jwt.JwtClaimNames;
import org.springframework.security.oauth2.jwt.JwtClaimValidator;
import org.springframework.security.oauth2.jwt.JwtDecoder;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.security.oauth2.jwt.JwtEncoder;
import org.springframework.security.oauth2.jwt.JwtIssuerValidator;
import org.springframework.security.oauth2.jwt.JwtTimestampValidator;
import org.springframework.security.oauth2.jwt.JwtValidators;
import org.springframework.security.oauth2.jwt.NimbusJwtDecoder;
import org.springframework.security.oauth2.jwt.NimbusJwtEncoder;

@Configuration(proxyBeanMethods = false)
@EnableScheduling
public class ConfiguracaoJwt {

    static final Duration TOLERANCIA_RELOGIO = Duration.ofSeconds(60);
    static final String ISSUER = "protagoniza";
    static final String AUDIENCE = "protagoniza-api";

    @Bean
    SecretKey chaveJwt(@Value("${JWT_SECRET_BASE64}") String secret) {
        byte[] key;
        try {
            key = Base64.getDecoder().decode(secret);
        } catch (IllegalArgumentException exception) {
            throw new IllegalArgumentException("JWT_SECRET_BASE64 must be valid Base64");
        }
        if (key.length < 32) {
            throw new IllegalArgumentException("JWT_SECRET_BASE64 must encode at least 32 random bytes");
        }
        return new SecretKeySpec(key, "HmacSHA256");
    }

    @Bean
    JwtEncoder codificadorJwt(SecretKey jwtKey) {
        return NimbusJwtEncoder.withSecretKey(jwtKey).algorithm(MacAlgorithm.HS256).build();
    }

    @Bean
    JwtDecoder decodificadorJwt(SecretKey jwtKey, RepositorioContaUsuaria contas, RevogacoesToken revogacoes) {
        var decoder = NimbusJwtDecoder.withSecretKey(jwtKey).macAlgorithm(MacAlgorithm.HS256).build();
        decoder.setJwtValidator(JwtValidators.createDefaultWithValidators(List.of(
                new JwtTimestampValidator(TOLERANCIA_RELOGIO),
                new JwtIssuerValidator(ISSUER),
                new JwtAudienceValidator(AUDIENCE),
                new JwtClaimValidator<Instant>(JwtClaimNames.EXP, Objects::nonNull),
                new JwtClaimValidator<String>(JwtClaimNames.SUB, ConfiguracaoJwt::ehIdConta)
        )));
        return token -> {
            Jwt jwt = decoder.decode(token);
            Object versao = jwt.getClaims().getOrDefault("pv", 0);
            if (!(versao instanceof Number numero) || numero.longValue() != numero.intValue()
                    || !contas.existsByIdAndVersaoSenha(Long.parseLong(jwt.getSubject()), numero.intValue())
                    || revogacoes.estaRevogado(token)) {
                throw new BadJwtException("Sessão encerrada");
            }
            return jwt;
        };
    }

    @Bean
    TokensDeAcesso tokensDeAcesso(JwtEncoder jwtEncoder) {
        return new TokensDeAcesso(jwtEncoder, Clock.systemUTC());
    }

    private static boolean ehIdConta(String subject) {
        try {
            return Long.parseLong(subject) > 0;
        } catch (NumberFormatException exception) {
            return false;
        }
    }
}
