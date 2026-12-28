package br.com.protagoniza.oportunidade;

import java.util.Optional;

import br.com.protagoniza.conta.ConfiguracaoSegurancaApi;
import br.com.protagoniza.curriculo.LimiteEnviosCurriculo;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.mockito.Answers;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.context.annotation.Import;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.security.oauth2.jwt.JwtDecoder;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.client.MockRestServiceServer;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.web.client.RestClient;

import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.client.match.MockRestRequestMatchers.content;
import static org.springframework.test.web.client.match.MockRestRequestMatchers.requestTo;
import static org.springframework.test.web.client.response.MockRestResponseCreators.withSuccess;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@WebMvcTest(controllers = ControladorOportunidades.class, properties = "spring.mvc.problemdetails.enabled=true")
@Import(ConfiguracaoSegurancaApi.class)
class TesteHttpOportunidades {
    @Autowired
    private MockMvc mvc;
    @MockitoBean
    private JwtDecoder jwt;
    @MockitoBean
    private LimiteEnviosCurriculo limite;
    @MockitoBean(answers = Answers.RETURNS_DEEP_STUBS)
    private JdbcClient jdbc;
    @MockitoBean
    private FonteVagas fonte;
    @MockitoBean
    private ServicoCotaJooble cota;

    @BeforeEach
    void autenticarContaDeTeste() {
        when(jwt.decode("sessao-teste")).thenReturn(Jwt.withTokenValue("sessao-teste")
                .header("alg", "HS256").subject("42").build());
    }

    @Test
    void entregaRemuneracaoOpcionalComLocalizacaoEProfissaoDoPerfil() throws Exception {
        var cliente = RestClient.builder().baseUrl("https://br.jooble.org");
        var servidor = MockRestServiceServer.bindTo(cliente).build();
        var adaptador = new FonteVagasJooble(cliente.build(), "chave-ficticia");
        when(jdbc.sql(anyString()).param("userId", 42L).query(String.class).optional())
                .thenReturn(Optional.of("Analista de Dados"));
        when(fonte.buscar("Analista de Dados", "São Paulo", 2))
                .thenAnswer(invocacao -> adaptador.buscar("Analista de Dados", "São Paulo", 2));
        servidor.expect(requestTo("https://br.jooble.org/api/chave-ficticia"))
                .andExpect(content().json("""
                        {"keywords":"Analista de Dados","location":"São Paulo","page":2,"ResultOnPage":20}
                        """))
                .andRespond(withSuccess("""
                        {"totalCount":42,"jobs":[
                          {"title":"Vaga simulada A","link":"https://br.jooble.org/jdp/teste-a","salary":"3000 - 4000 BRL","updated":"2026-12-20T10:00:00"},
                          {"title":"Vaga simulada B","link":"https://br.jooble.org/jdp/teste-b","salary":"","updated":""}
                        ]}
                        """, MediaType.APPLICATION_JSON));

        mvc.perform(get("/api/v1/opportunities").param("location", "  São Paulo  ").param("page", "2")
                        .header(HttpHeaders.AUTHORIZATION, "Bearer sessao-teste"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.items[0].salary").value("3000 - 4000 BRL"))
                .andExpect(jsonPath("$.items[0].publishedAt").value("2026-12-20"))
                .andExpect(jsonPath("$.items[1].salary").doesNotExist())
                .andExpect(jsonPath("$.items[1].publishedAt").doesNotExist())
                .andExpect(jsonPath("$.hasNext").value(true));
        servidor.verify();
    }

    @Test
    void exigeSessaoLocalizacaoValidaEPaginaPositiva() throws Exception {
        mvc.perform(get("/api/v1/opportunities").param("location", "São Paulo"))
                .andExpect(status().isUnauthorized());
        mvc.perform(get("/api/v1/opportunities").param("location", " ")
                        .header(HttpHeaders.AUTHORIZATION, "Bearer sessao-teste"))
                .andExpect(status().isBadRequest());
        mvc.perform(get("/api/v1/opportunities").param("location", "São Paulo").param("page", "0")
                        .header(HttpHeaders.AUTHORIZATION, "Bearer sessao-teste"))
                .andExpect(status().isBadRequest());
    }
}
