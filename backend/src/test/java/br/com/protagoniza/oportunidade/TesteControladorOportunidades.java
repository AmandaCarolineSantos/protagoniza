package br.com.protagoniza.oportunidade;

import java.util.List;
import java.util.Optional;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.Executors;
import java.util.concurrent.TimeUnit;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.server.ResponseStatusException;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatExceptionOfType;
import static org.mockito.ArgumentMatchers.contains;
import static org.mockito.Mockito.RETURNS_DEEP_STUBS;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

class TesteControladorOportunidades {
    @Test
    void encaminhaProfissaoDoPerfilLocalizacaoNormalizadaEPagina() {
        var fonte = mock(FonteVagas.class);
        @SuppressWarnings("unchecked")
        ObjectProvider<FonteVagas> fontes = mock(ObjectProvider.class);
        when(fontes.getIfAvailable()).thenReturn(fonte);
        var jdbc = mock(JdbcClient.class, RETURNS_DEEP_STUBS);
        when(jdbc.sql(contains("professional_profiles")).param("userId", 42L).query(String.class).optional())
                .thenReturn(Optional.of("Profissão de teste"));
        var retorno = new FonteVagas.ResultadosBuscaVagas(21, List.of(), false);
        when(fonte.buscar("Profissão de teste", "Cidade de teste", 2)).thenReturn(retorno);
        var jwt = Jwt.withTokenValue("teste").header("alg", "none").subject("42").build();

        var cota = mock(ServicoCotaJooble.class);
        assertThat(new ControladorOportunidades(fontes, jdbc, cota).buscar(jwt, "  Cidade de teste  ", 2, null)).isEqualTo(retorno);
        verify(cota).reservarConsulta(42L);
        verify(fonte).buscar("Profissão de teste", "Cidade de teste", 2);
    }

    @Test
    void usaPalavraChaveQuandoInformadaExplicitamente() {
        var fonte = mock(FonteVagas.class);
        @SuppressWarnings("unchecked")
        ObjectProvider<FonteVagas> fontes = mock(ObjectProvider.class);
        when(fontes.getIfAvailable()).thenReturn(fonte);
        var jdbc = mock(JdbcClient.class, RETURNS_DEEP_STUBS);
        var retorno = new FonteVagas.ResultadosBuscaVagas(5, List.of(), false);
        when(fonte.buscar("Excel", "Recife", 1)).thenReturn(retorno);
        var jwt = Jwt.withTokenValue("teste").header("alg", "none").subject("42").build();

        var cota = mock(ServicoCotaJooble.class);
        assertThat(new ControladorOportunidades(fontes, jdbc, cota).buscar(jwt, "Recife", 1, "  Excel  ")).isEqualTo(retorno);
        verify(cota).reservarConsulta(42L);
        verify(fonte).buscar("Excel", "Recife", 1);
    }

    @Test
    void bloqueiaBuscaSimultaneaDaMesmaUsuariaELiberaAposConclusao() throws Exception {
        var iniciou = new CountDownLatch(1);
        var liberar = new CountDownLatch(1);
        FonteVagas fonteLenta = (prof, loc, pag) -> {
            iniciou.countDown();
            try {
                liberar.await(5, TimeUnit.SECONDS);
            } catch (InterruptedException ignored) {
                Thread.currentThread().interrupt();
            }
            return new FonteVagas.ResultadosBuscaVagas(1, List.of(), false);
        };
        @SuppressWarnings("unchecked")
        ObjectProvider<FonteVagas> fontes = mock(ObjectProvider.class);
        when(fontes.getIfAvailable()).thenReturn(fonteLenta);
        var jdbc = mock(JdbcClient.class, RETURNS_DEEP_STUBS);
        var cota = mock(ServicoCotaJooble.class);
        var controlador = new ControladorOportunidades(fontes, jdbc, cota);
        var jwt = Jwt.withTokenValue("teste").header("alg", "none").subject("99").build();

        try (var pool = Executors.newSingleThreadExecutor()) {
            var primeira = pool.submit(() -> controlador.buscar(jwt, "Recife", 1, "Dados"));
            assertThat(iniciou.await(5, TimeUnit.SECONDS)).isTrue();

            // Segunda busca simultanea da mesma usuaria -> 429 imediato
            assertThatExceptionOfType(ResponseStatusException.class)
                    .isThrownBy(() -> controlador.buscar(jwt, "Recife", 1, "Dados"))
                    .extracting(ResponseStatusException::getStatusCode)
                    .isEqualTo(HttpStatus.TOO_MANY_REQUESTS);

            liberar.countDown();
            assertThat(primeira.get(5, TimeUnit.SECONDS).reportedTotal()).isEqualTo(1);
        }

        // Apos conclusao, nova busca manual funciona normalmente
        assertThat(controlador.buscar(jwt, "Recife", 1, "Dados").reportedTotal()).isEqualTo(1);
    }

    @Test
    void permiteBuscaRemotaSemLocalizacaoEAplicaModalidadeAoTermoSemAlterarLocalizacao() {
        var fonte = mock(FonteVagas.class);
        @SuppressWarnings("unchecked")
        ObjectProvider<FonteVagas> fontes = mock(ObjectProvider.class);
        when(fontes.getIfAvailable()).thenReturn(fonte);
        var jdbc = mock(JdbcClient.class, RETURNS_DEEP_STUBS);
        var cota = mock(ServicoCotaJooble.class);
        var retorno = new FonteVagas.ResultadosBuscaVagas(12, List.of(), false);
        when(fonte.buscar("Desenvolvedora Java remoto", "", 1)).thenReturn(retorno);
        when(fonte.buscar("Analista híbrido", "Recife", 1)).thenReturn(retorno);
        var jwt = Jwt.withTokenValue("teste").header("alg", "none").subject("55").build();
        var controlador = new ControladorOportunidades(fontes, jdbc, cota);

        assertThat(controlador.buscar(jwt, "", 1, "Desenvolvedora Java", "REMOTO")).isEqualTo(retorno);
        verify(fonte).buscar("Desenvolvedora Java remoto", "", 1);

        assertThat(controlador.buscar(jwt, "Recife", 1, "Analista", "HIBRIDO")).isEqualTo(retorno);
        verify(fonte).buscar("Analista híbrido", "Recife", 1);

        // Modalidade TODAS continua exigindo localizacao
        assertThatExceptionOfType(ResponseStatusException.class)
                .isThrownBy(() -> controlador.buscar(jwt, "   ", 1, "Analista", "TODAS"))
                .extracting(ResponseStatusException::getStatusCode)
                .isEqualTo(HttpStatus.BAD_REQUEST);
    }
}
