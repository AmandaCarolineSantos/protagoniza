package br.com.protagoniza.oportunidade;

import java.net.http.HttpClient;
import java.time.Duration;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Condition;
import org.springframework.context.annotation.ConditionContext;
import org.springframework.context.annotation.Conditional;
import org.springframework.context.annotation.Configuration;
import org.springframework.core.type.AnnotatedTypeMetadata;
import org.springframework.http.client.JdkClientHttpRequestFactory;
import org.springframework.web.client.RestClient;

@Configuration(proxyBeanMethods = false)
@ConditionalOnProperty(name = "PROTAGONIZA_JOOBLE_ENABLED", havingValue = "true")
@Conditional(ConfiguracaoJooble.ChaveConfigurada.class)
class ConfiguracaoJooble {

    static final int CONNECT_TIMEOUT_PADRAO_MS = 3_000;
    static final int READ_TIMEOUT_PADRAO_MS = 10_000;
    private static final int MIN_TIMEOUT_MS = 1_000;
    private static final int MAX_CONNECT_TIMEOUT_MS = 10_000;
    private static final int MAX_READ_TIMEOUT_MS = 15_000;

    @Bean
    FonteVagas jooble(
            @Value("${JOOBLE_API_KEY}") String apiKey,
            @Value("${PROTAGONIZA_JOOBLE_CONNECT_TIMEOUT_MS:3000}") int connectTimeoutMs,
            @Value("${PROTAGONIZA_JOOBLE_READ_TIMEOUT_MS:10000}") int readTimeoutMs) {
        int connectSegura = limitar(connectTimeoutMs, MIN_TIMEOUT_MS, MAX_CONNECT_TIMEOUT_MS);
        int readSegura = limitar(readTimeoutMs, MIN_TIMEOUT_MS, MAX_READ_TIMEOUT_MS);
        var client = criarCliente("https://br.jooble.org", connectSegura, readSegura);
        return new FonteVagasJooble(client, apiKey.strip());
    }

    static RestClient criarCliente(String baseUrl, int connectTimeoutMs, int readTimeoutMs) {
        var http = HttpClient.newBuilder()
                .connectTimeout(Duration.ofMillis(connectTimeoutMs))
                .followRedirects(HttpClient.Redirect.NEVER)
                .build();
        var requests = new JdkClientHttpRequestFactory(http);
        requests.setReadTimeout(Duration.ofMillis(readTimeoutMs));
        return RestClient.builder().baseUrl(baseUrl).requestFactory(requests).build();
    }

    static int limitar(int valor, int minimo, int maximo) {
        return Math.max(minimo, Math.min(maximo, valor));
    }

    static class ChaveConfigurada implements Condition {
        @Override
        public boolean matches(ConditionContext context, AnnotatedTypeMetadata metadata) {
            return !context.getEnvironment().getProperty("JOOBLE_API_KEY", "").isBlank();
        }
    }
}
