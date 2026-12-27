package br.com.protagoniza.oportunidade;

import org.junit.jupiter.api.Test;
import org.springframework.boot.test.context.runner.ApplicationContextRunner;

import static org.assertj.core.api.Assertions.assertThat;

class TesteConfiguracaoJooble {
    private final ApplicationContextRunner contexto = new ApplicationContextRunner()
            .withUserConfiguration(ConfiguracaoJooble.class);

    @Test
    void chaveVaziaMantemAplicacaoDisponivelSemProvedor() {
        contexto.withPropertyValues("PROTAGONIZA_JOOBLE_ENABLED=true", "JOOBLE_API_KEY=")
                .run(app -> assertThat(app).hasNotFailed().doesNotHaveBean(FonteVagas.class));
    }

    @Test
    void chaveSoCarregaOProvedorComAtivacaoExplicita() {
        contexto.withPropertyValues("JOOBLE_API_KEY=chave-ficticia", "PROTAGONIZA_JOOBLE_ENABLED=false")
                .run(app -> assertThat(app).doesNotHaveBean(FonteVagas.class));
        contexto.withPropertyValues("JOOBLE_API_KEY=chave-ficticia", "PROTAGONIZA_JOOBLE_ENABLED=true")
                .run(app -> assertThat(app).hasSingleBean(FonteVagas.class));
    }

    @Test
    void aceitaTimeoutsConfiguraveisELimitaFaixaSegura() {
        contexto.withPropertyValues(
                        "JOOBLE_API_KEY=chave-ficticia",
                        "PROTAGONIZA_JOOBLE_ENABLED=true",
                        "PROTAGONIZA_JOOBLE_CONNECT_TIMEOUT_MS=3000",
                        "PROTAGONIZA_JOOBLE_READ_TIMEOUT_MS=10000")
                .run(app -> assertThat(app).hasNotFailed().hasSingleBean(FonteVagas.class));
        assertThat(ConfiguracaoJooble.limitar(100, 1_000, 10_000)).isEqualTo(1_000);
        assertThat(ConfiguracaoJooble.limitar(99_000, 1_000, 15_000)).isEqualTo(15_000);
        assertThat(ConfiguracaoJooble.limitar(10_000, 1_000, 15_000)).isEqualTo(10_000);
    }
}
