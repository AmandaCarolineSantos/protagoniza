package br.com.protagoniza.situacao;

import br.com.protagoniza.conta.ConfiguracaoSegurancaApi;
import br.com.protagoniza.curriculo.LimiteEnviosCurriculo;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.context.annotation.Import;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.security.oauth2.jwt.BadJwtException;
import org.springframework.security.oauth2.jwt.JwtDecoder;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;
import static org.mockito.Mockito.when;

@WebMvcTest(ControladorStatus.class)
@Import(ConfiguracaoSegurancaApi.class)
class TesteControladorStatus {

    private final MockMvc mockMvc;

    @MockitoBean
    private JwtDecoder jwt;
    @MockitoBean
    private LimiteEnviosCurriculo limite;

    @Autowired
    TesteControladorStatus(MockMvc mockMvc) {
        this.mockMvc = mockMvc;
    }

    @Test
    void retornaStatusUpEmJson() throws Exception {
        mockMvc.perform(get("/api/v1/status").accept(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(content().contentTypeCompatibleWith(MediaType.APPLICATION_JSON))
                .andExpect(jsonPath("$.status").value("UP"));
    }

    @Test
    void exigeTokenForaDasRotasPublicas() throws Exception {
        mockMvc.perform(get("/api/v1/private"))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void rejeitaTokenInvalido() throws Exception {
        when(jwt.decode("invalid-token")).thenThrow(new BadJwtException("Token inválido"));
        mockMvc.perform(get("/api/v1/status").header(HttpHeaders.AUTHORIZATION, "Bearer invalid-token"))
                .andExpect(status().isUnauthorized());
    }
}
