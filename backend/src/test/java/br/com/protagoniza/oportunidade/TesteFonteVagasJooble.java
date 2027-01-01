package br.com.protagoniza.oportunidade;

import java.net.InetSocketAddress;
import java.net.SocketTimeoutException;
import java.nio.charset.StandardCharsets;
import java.util.concurrent.atomic.AtomicInteger;

import com.sun.net.httpserver.HttpServer;
import org.junit.jupiter.api.Test;
import org.springframework.http.HttpMethod;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.test.web.client.MockRestServiceServer;
import org.springframework.web.client.RestClient;
import org.springframework.web.server.ResponseStatusException;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatExceptionOfType;
import static org.springframework.test.web.client.match.MockRestRequestMatchers.content;
import static org.springframework.test.web.client.match.MockRestRequestMatchers.method;
import static org.springframework.test.web.client.match.MockRestRequestMatchers.requestTo;
import static org.springframework.test.web.client.response.MockRestResponseCreators.withStatus;
import static org.springframework.test.web.client.response.MockRestResponseCreators.withException;
import static org.springframework.test.web.client.response.MockRestResponseCreators.withSuccess;

class TesteFonteVagasJooble {

    private final RestClient.Builder client = RestClient.builder().baseUrl("https://br.jooble.org");
    private final MockRestServiceServer server = MockRestServiceServer.bindTo(client).build();
    private final FonteVagas source = new FonteVagasJooble(client.build(), "placeholder");

    @Test
    void converteRespostaDocumentadaSemConsultaExterna() {
        server.expect(requestTo("https://br.jooble.org/api/placeholder"))
                .andExpect(method(HttpMethod.POST))
                .andExpect(content().json("""
                        {"keywords":"Função de teste","location":"Cidade de teste","page":2,"ResultOnPage":20}
                        """))
                .andRespond(withSuccess("""
                        {"totalCount":45,"jobs":[{"id":25,"title":"Vaga de teste","company":"Empresa de teste",
                        "location":"Cidade de teste","link":"https://br.jooble.org/jdp/teste","source":"Origem de teste",
                        "snippet":"<b>Descrição</b> retornada&nbsp;pelo provedor","salary":" 3000 - 4000 BRL ",
                        "updated":"2026-12-20T14:30:00.0000000"}]}
                        """, MediaType.APPLICATION_JSON));

        var result = source.buscar("Função de teste", "Cidade de teste", 2);

        assertThat(result.items()).singleElement().satisfies(job -> assertThat(job.title()).isEqualTo("Vaga de teste"));
        assertThat(result.items().getFirst().description()).isEqualTo("Descrição retornada pelo provedor");
        assertThat(result.items().getFirst().salary()).isEqualTo("3000 - 4000 BRL");
        assertThat(result.items().getFirst().publishedAt()).isEqualTo("2026-12-20");
        assertThat(result.hasNext()).isTrue();
        server.verify();
    }

    @Test
    void informaLimiteDoProvedorSemRetornarVagasFicticias() {
        server.expect(requestTo("https://br.jooble.org/api/placeholder"))
                .andRespond(withStatus(HttpStatus.TOO_MANY_REQUESTS));

        assertThatExceptionOfType(ResponseStatusException.class)
                .isThrownBy(() -> source.buscar("Função de teste", "Cidade de teste", 1))
                .extracting(ResponseStatusException::getStatusCode).isEqualTo(HttpStatus.SERVICE_UNAVAILABLE);
        server.verify();
    }

    @Test
    void informaTimeoutSemExporDetalhesDaIntegracao() {
        server.expect(requestTo("https://br.jooble.org/api/placeholder"))
                .andRespond(withException(new SocketTimeoutException("Detalhe da conexão")));
        assertThatExceptionOfType(ResponseStatusException.class)
                .isThrownBy(() -> source.buscar("Função de teste", "Cidade de teste", 1))
                .satisfies(erro -> {
                    assertThat(erro.getStatusCode()).isEqualTo(HttpStatus.SERVICE_UNAVAILABLE);
                    assertThat(erro.getReason()).contains("tempo limite");
                    assertThat(erro.getMessage()).doesNotContain("placeholder", "Detalhe da conexão");
                });
        server.verify();
    }

    @Test
    void rejeitaRespostaSemContagemNoLugarDeExibirCatalogoVazio() {
        server.expect(requestTo("https://br.jooble.org/api/placeholder"))
                .andRespond(withSuccess("{\"jobs\":[]}", MediaType.APPLICATION_JSON));
        assertThatExceptionOfType(ResponseStatusException.class)
                .isThrownBy(() -> source.buscar("Função de teste", "Cidade de teste", 1))
                .extracting(ResponseStatusException::getStatusCode).isEqualTo(HttpStatus.BAD_GATEWAY);
        server.verify();
    }

    @Test
    void ultimaPaginaIgnoraLinkForaDoProvedor() {
        server.expect(requestTo("https://br.jooble.org/api/placeholder"))
                .andRespond(withSuccess("""
                        {"totalCount":21,"jobs":[{"title":"Exemplo","link":"https://example.test/vaga"}]}
                        """, MediaType.APPLICATION_JSON));
        var pagina = source.buscar("Função de teste", "Cidade de teste", 2);
        assertThat(pagina.hasNext()).isFalse();
        assertThat(pagina.items()).isEmpty();
        server.verify();
    }

    @Test
    void diferenciaCredencialRecusadaDeIndisponibilidadeDoProvedor() {
        server.expect(requestTo("https://br.jooble.org/api/placeholder"))
                .andRespond(withStatus(HttpStatus.FORBIDDEN));
        server.expect(requestTo("https://br.jooble.org/api/placeholder"))
                .andRespond(withStatus(HttpStatus.SERVICE_UNAVAILABLE));
        assertThatExceptionOfType(ResponseStatusException.class)
                .isThrownBy(() -> source.buscar("Função de teste", "Cidade de teste", 1))
                .satisfies(erro -> {
                    assertThat(erro.getStatusCode()).isEqualTo(HttpStatus.SERVICE_UNAVAILABLE);
                    assertThat(erro.getReason()).contains("credencial");
                    assertThat(erro.getMessage()).doesNotContain("placeholder");
                });
        assertThatExceptionOfType(ResponseStatusException.class)
                .isThrownBy(() -> source.buscar("Função de teste", "Cidade de teste", 1))
                .satisfies(erro -> {
                    assertThat(erro.getStatusCode()).isEqualTo(HttpStatus.SERVICE_UNAVAILABLE);
                    assertThat(erro.getReason()).contains("indisponível");
                });
        server.verify();
    }

    @Test
    void devolvePaginaVaziaQuandoNaoHaVagas() {
        server.expect(requestTo("https://br.jooble.org/api/placeholder"))
                .andRespond(withSuccess("{\"totalCount\":0,\"jobs\":[]}", MediaType.APPLICATION_JSON));
        assertThat(source.buscar("Função de teste", "Cidade de teste", 1))
                .isEqualTo(new FonteVagas.ResultadosBuscaVagas(0, java.util.List.of(), false));
        server.verify();
    }

    @Test
    void respondeComSucessoDentroDoTimeoutEAbortaForaDoLimiteSemRetriesAutomaticos() throws Exception {
        var chamadas = new AtomicInteger();
        HttpServer http = HttpServer.create(new InetSocketAddress("127.0.0.1", 0), 0);
        http.createContext("/api/chave-lenta", exchange -> {
            int n = chamadas.incrementAndGet();
            try {
                Thread.sleep(n == 1 ? 150L : 450L);
            } catch (InterruptedException ignored) {
                Thread.currentThread().interrupt();
            }
            byte[] corpo = """
                    {"totalCount":1,"jobs":[{"title":"Vaga lenta","link":"https://br.jooble.org/jdp/lenta"}]}
                    """.getBytes(StandardCharsets.UTF_8);
            exchange.getResponseHeaders().add("Content-Type", "application/json");
            exchange.sendResponseHeaders(200, corpo.length);
            try (var out = exchange.getResponseBody()) {
                out.write(corpo);
            }
        });
        http.start();
        try {
            String baseUrl = "http://127.0.0.1:" + http.getAddress().getPort();
            // 1) Resposta lenta (150ms) DENTRO do limite (800ms) -> sucesso
            var fonteDentro = new FonteVagasJooble(ConfiguracaoJooble.criarCliente(baseUrl, 1_000, 800), "chave-lenta");
            var ok = fonteDentro.buscar("Analista", "Recife", 1);
            assertThat(ok.items()).hasSize(1);
            assertThat(ok.items().getFirst().title()).isEqualTo("Vaga lenta");

            // 2) Resposta lenta (450ms) FORA do limite (150ms) -> 503 sem retry automatico
            var fonteFora = new FonteVagasJooble(ConfiguracaoJooble.criarCliente(baseUrl, 1_000, 150), "chave-lenta");
            assertThatExceptionOfType(ResponseStatusException.class)
                    .isThrownBy(() -> fonteFora.buscar("Analista", "Recife", 1))
                    .satisfies(erro -> {
                        assertThat(erro.getStatusCode()).isEqualTo(HttpStatus.SERVICE_UNAVAILABLE);
                        assertThat(erro.getReason()).contains("tempo limite");
                        assertThat(erro.getMessage()).doesNotContain("chave-lenta");
                    });
            // Exatamente 2 chamadas no total (1 + 1, comprovando ausencia de retries automaticos)
            assertThat(chamadas.get()).isEqualTo(2);
        } finally {
            http.stop(0);
        }
    }

    @Test
    void deduplicaVagasRepetidasPorIdUrlOuAssinaturaPreservandoVagasLegitimasEReportedTotal() {
        server.expect(requestTo("https://br.jooble.org/api/placeholder"))
                .andRespond(withSuccess("""
                        {
                          "totalCount": 714,
                          "jobs": [
                            {"id":"101","title":"Analista de Dados","company":"Empresa A","location":"Recife","link":"https://br.jooble.org/jdp/101?utm_source=a","snippet":"SQL e BI","updated":"2026-12-30T10:00:00"},
                            {"id":"101","title":"Analista de Dados","company":"Empresa A","location":"Recife","link":"https://br.jooble.org/jdp/101?utm_source=b","snippet":"SQL e BI","updated":"2026-12-30T10:00:00"},
                            {"id":"102","title":"Analista de Dados","company":"Empresa A","location":"Recife","link":"https://br.jooble.org/jdp/102","snippet":"Vaga distinta para equipe financeira","updated":"2026-12-29T10:00:00"},
                            {"title":"Dev Java","company":"Empresa B","location":"Remoto","link":"https://br.jooble.org/jdp/200?utm_medium=x","snippet":"Spring Boot","updated":"2026-12-28T10:00:00"},
                            {"title":"Dev Java","company":"Empresa B","location":"Remoto","link":"https://br.jooble.org/jdp/200?utm_medium=y","snippet":"Spring Boot","updated":"2026-12-28T10:00:00"},
                            {"title":"Dev Java","company":"Empresa B","location":"Remoto","link":"https://br.jooble.org/jdp/201","snippet":"Spring Boot","updated":"2026-12-28T10:00:00"},
                            {"title":"Dev Java","company":"Empresa B","location":"Remoto","link":"https://br.jooble.org/jdp/202","snippet":"Microsserviços","updated":"2026-12-27T10:00:00"}
                          ]
                        }
                        """, MediaType.APPLICATION_JSON));

        var pagina = source.buscar("Analista", "Recife", 1);
        assertThat(pagina.reportedTotal()).isEqualTo(714);
        // 101 duplicado por ID removido; jdp/200 duplicado por URL canonica removido; jdp/201 duplicado por assinatura completa sem ID removido;
        // 102 (ID e descricao diferentes) e jdp/202 (descricao diferente) PRESERVADOS!
        assertThat(pagina.items()).hasSize(4);
        assertThat(pagina.items()).extracting(v -> v.listingUrl().getPath())
                .containsExactly("/jdp/101", "/jdp/102", "/jdp/200", "/jdp/202");
        server.verify();
    }
}
