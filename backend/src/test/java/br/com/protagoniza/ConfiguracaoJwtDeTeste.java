package br.com.protagoniza;

import java.security.SecureRandom;
import java.util.Base64;

import org.springframework.boot.test.context.TestConfiguration;
import org.springframework.context.annotation.Bean;
import org.springframework.test.context.DynamicPropertyRegistrar;

@TestConfiguration(proxyBeanMethods = false)
public class ConfiguracaoJwtDeTeste {

    @Bean
    DynamicPropertyRegistrar chaveJwtDeTeste() {
        byte[] bytes = new byte[32];
        new SecureRandom().nextBytes(bytes);
        String secret = Base64.getEncoder().encodeToString(bytes);
        return registry -> registry.add("JWT_SECRET_BASE64", () -> secret);
    }
}
