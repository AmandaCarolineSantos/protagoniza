package br.com.protagoniza.oportunidade;

import java.util.List;
import java.util.Optional;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.security.oauth2.jwt.Jwt;

import static org.assertj.core.api.Assertions.assertThat;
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

        assertThat(new ControladorOportunidades(fontes, jdbc).buscar(jwt, "  Cidade de teste  ", 2, null)).isEqualTo(retorno);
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

        assertThat(new ControladorOportunidades(fontes, jdbc).buscar(jwt, "Recife", 1, "  Excel  ")).isEqualTo(retorno);
        verify(fonte).buscar("Excel", "Recife", 1);
    }
}
