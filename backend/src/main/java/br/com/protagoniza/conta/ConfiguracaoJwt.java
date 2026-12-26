package br.com.protagoniza.conta;

import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.util.Base64;
import java.util.List;
import java.util.Objects;
import java.util.UUID;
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
    JwtDecoder decodificadorJwt(
            SecretKey jwtKey,
            RepositorioContaUsuaria contas,
            RevogacoesToken revogacoes,
            RepositorioSessoes sessoes,
            Clock relogio) {
        var decoder = NimbusJwtDecoder.withSecretKey(jwtKey).macAlgorithm(MacAlgorithm.HS256).build();
        var validadorTempo = new JwtTimestampValidator(TOLERANCIA_RELOGIO);
        validadorTempo.setClock(relogio);
        decoder.setJwtValidator(JwtValidators.createDefaultWithValidators(List.of(
                validadorTempo,
                new JwtIssuerValidator(ISSUER),
                new JwtAudienceValidator(AUDIENCE),
                new JwtClaimValidator<Instant>(JwtClaimNames.EXP, Objects::nonNull),
                new JwtClaimValidator<String>(JwtClaimNames.SUB, ConfiguracaoJwt::ehIdConta)
        )));
        return token -> {
            Jwt jwt = decoder.decode(token);
            long contaId = Long.parseLong(jwt.getSubject());
            Object versao = jwt.getClaims().getOrDefault("pv", 0);
            if (!(versao instanceof Number numero) || numero.longValue() != numero.intValue()
                    || !contas.existsByIdAndVersaoSenha(contaId, numero.intValue())
                    || revogacoes.estaRevogado(token)
                    || !sessaoVinculadaAtiva(jwt, contaId, sessoes, relogio.instant())) {
                throw new BadJwtException("Sessão encerrada");
            }
            return jwt;
        };
    }

    private static boolean sessaoVinculadaAtiva(Jwt jwt, long contaId, RepositorioSessoes sessoes, Instant agora) {
        String sid = jwt.getClaimAsString("sid");
        if (sid == null || sid.isBlank()) {
            return true;
        }
        try {
            return sessoes.familiaAtiva(UUID.fromString(sid), contaId, agora);
        } catch (IllegalArgumentException exception) {
            return false;
        }
    }

    @Bean
    TokensDeAcesso tokensDeAcesso(JwtEncoder jwtEncoder, Clock relogio) {
        return new TokensDeAcesso(jwtEncoder, relogio);
    }

    private static boolean ehIdConta(String subject) {
        try {
            return Long.parseLong(subject) > 0;
        } catch (NumberFormatException exception) {
            return false;
        }
    }
}
