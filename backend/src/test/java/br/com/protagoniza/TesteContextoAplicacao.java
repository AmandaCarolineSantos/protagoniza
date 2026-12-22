package br.com.protagoniza;

import org.junit.jupiter.api.Test;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.context.annotation.Import;

@SpringBootTest
@Import(ConfiguracaoPostgresDeTeste.class)
class TesteContextoAplicacao {

    @Test
    void carregaContexto() {
    }

}
