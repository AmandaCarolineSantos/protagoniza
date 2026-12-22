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

    @Bean
    FonteVagas jooble(@Value("${JOOBLE_API_KEY}") String apiKey) {
        var http = HttpClient.newBuilder().connectTimeout(Duration.ofSeconds(3))
                .followRedirects(HttpClient.Redirect.NEVER).build();
        var requests = new JdkClientHttpRequestFactory(http);
        requests.setReadTimeout(Duration.ofSeconds(5));
        var client = RestClient.builder().baseUrl("https://br.jooble.org").requestFactory(requests).build();
        return new FonteVagasJooble(client, apiKey.strip());
    }

    static class ChaveConfigurada implements Condition {
        @Override
        public boolean matches(ConditionContext context, AnnotatedTypeMetadata metadata) {
            return !context.getEnvironment().getProperty("JOOBLE_API_KEY", "").isBlank();
        }
    }
}
