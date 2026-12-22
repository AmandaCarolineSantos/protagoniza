package br.com.protagoniza.conta;

import java.util.Map;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.ProviderManager;
import org.springframework.security.authentication.dao.DaoAuthenticationProvider;
import org.springframework.security.core.userdetails.User;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.security.crypto.password.DelegatingPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.crypto.password.Pbkdf2PasswordEncoder;

@Configuration(proxyBeanMethods = false)
class ConfiguracaoAutenticacaoSenha {

    @Bean
    PasswordEncoder codificadorSenha() {
        var encoder = new Pbkdf2PasswordEncoder("", 16, 600_000,
                Pbkdf2PasswordEncoder.SecretKeyFactoryAlgorithm.PBKDF2WithHmacSHA256);
        return new DelegatingPasswordEncoder("pbkdf2-v1", Map.of("pbkdf2-v1", encoder));
    }

    @Bean
    AuthenticationManager gerenciadorAutenticacao(RepositorioContaUsuaria accounts, PasswordEncoder passwordEncoder) {
        var provider = new DaoAuthenticationProvider(email -> accounts.findByEmail(email)
                .map(user -> User.withUsername(user.email()).password(user.hashSenha()).roles("USER").build())
                .orElseThrow(() -> new UsernameNotFoundException("Account not found")));
        provider.setPasswordEncoder(passwordEncoder);
        return new ProviderManager(provider);
    }
}
