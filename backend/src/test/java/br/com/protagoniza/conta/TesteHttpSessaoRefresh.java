package br.com.protagoniza.conta;

import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.time.ZoneId;
import java.time.ZoneOffset;
import java.util.List;
import java.util.UUID;
import java.util.concurrent.atomic.AtomicReference;

import br.com.protagoniza.ConfiguracaoJwtDeTeste;
import br.com.protagoniza.ConfiguracaoPostgresDeTeste;
import jakarta.servlet.http.Cookie;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.context.TestConfiguration;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Import;
import org.springframework.context.annotation.Primary;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.test.context.DynamicPropertyRegistry;
import org.springframework.test.context.DynamicPropertySource;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;
import tools.jackson.databind.json.JsonMapper;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@Import({ConfiguracaoPostgresDeTeste.class, ConfiguracaoJwtDeTeste.class, TesteHttpSessaoRefresh.RelogioDeTeste.class})
class TesteHttpSessaoRefresh {

    private static final String SENHA = "senha segura de teste refresh";

    @Autowired
    private MockMvc mvc;
    @Autowired
    private JsonMapper json;
    @Autowired
    private JdbcClient jdbc;
    @Autowired
    private RelogioMutavel relogio;

    @DynamicPropertySource
    static void configurarLimites(DynamicPropertyRegistry registry) {
        registry.add("protagoniza.sessao.limite-renovacoes", () -> "25");
        registry.add("protagoniza.sessao.janela-renovacoes-segundos", () -> "60");
    }

    @BeforeEach
    void reiniciarRelogio() {
        relogio.definir(Instant.parse("2026-12-24T12:00:00Z"));
    }

    @Test
    void renovaAposExpiracaoDoJwtRotacionaRefreshEDetectaReutilizacao() throws Exception {
        String email = "sessao-" + UUID.randomUUID() + "@example.test";
        cadastrar(email);

        SessaoLogin login = entrar(email);
        assertThat(login.setCookie()).contains("HttpOnly", "SameSite=Strict", "Path=/api/v1", "Secure");
        assertThat(login.cookie().getValue()).isNotBlank();

        // Garante que o refresh token em texto puro nunca é gravado no banco (apenas hash SHA-256).
        List<String> hashes = jdbc.sql("""
                SELECT s.refresh_token_hash FROM auth_sessions s
                JOIN user_accounts u ON u.id = s.user_id WHERE u.email = :email
                """).param("email", email).query(String.class).list();
        assertThat(hashes).hasSize(1);
        assertThat(hashes.getFirst()).hasSize(64).isNotEqualTo(login.cookie().getValue());

        // Avança 17 minutos: JWT de 15 min (+ 60 s tolerância) expira.
        relogio.avancar(Duration.ofMinutes(17));
        mvc.perform(get("/api/v1/profile/me")
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + login.accessToken()))
                .andExpect(status().isUnauthorized());

        // Renova com refresh cookie válido + cabeçalho CSRF + mesma origem.
        MvcResult renovacao = mvc.perform(post("/api/v1/auth/refresh")
                        .cookie(login.cookie())
                        .header(ProtecaoCsrfSessao.CABECALHO_SESSAO, ProtecaoCsrfSessao.VALOR_CABECALHO_SESSAO)
                        .header("Sec-Fetch-Site", "same-origin"))
                .andExpect(status().isOk())
                .andExpect(header().string(HttpHeaders.CACHE_CONTROL, "no-store"))
                .andReturn();
        String novoAccess = json.readTree(renovacao.getResponse().getContentAsString()).get("accessToken").asString();
        Cookie novoCookie = extrairCookie(renovacao);
        assertThat(novoCookie.getValue()).isNotEqualTo(login.cookie().getValue());

        // Novo access token volta a acessar endpoints protegidos.
        mvc.perform(get("/api/v1/profile/me")
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + novoAccess))
                .andExpect(status().isOk());

        // Reutilização do refresh token antigo falha (401) e revoga toda a família.
        mvc.perform(post("/api/v1/auth/refresh")
                        .cookie(login.cookie())
                        .header(ProtecaoCsrfSessao.CABECALHO_SESSAO, ProtecaoCsrfSessao.VALOR_CABECALHO_SESSAO))
                .andExpect(status().isUnauthorized());

        // Mesmo o refresh token mais recente da família agora está revogado.
        mvc.perform(post("/api/v1/auth/refresh")
                        .cookie(novoCookie)
                        .header(ProtecaoCsrfSessao.CABECALHO_SESSAO, ProtecaoCsrfSessao.VALOR_CABECALHO_SESSAO))
                .andExpect(status().isUnauthorized());

        // E o access token associado à família revogada também é invalidado imediatamente.
        mvc.perform(get("/api/v1/profile/me")
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + novoAccess))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void limitaValidadeDoJwtAoFimAbsolutoDeVinteEQuatroHorasDaSessao() throws Exception {
        String email = "limite-jwt-" + UUID.randomUUID() + "@example.test";
        cadastrar(email);
        SessaoLogin login = entrar(email);

        // Renova faltando apenas 5 minutos para o fim absoluto de 24 horas.
        relogio.avancar(Duration.ofHours(23).plusMinutes(55));
        MvcResult renovacao = mvc.perform(post("/api/v1/auth/refresh")
                        .cookie(login.cookie())
                        .header(ProtecaoCsrfSessao.CABECALHO_SESSAO, ProtecaoCsrfSessao.VALOR_CABECALHO_SESSAO))
                .andExpect(status().isOk())
                .andReturn();
        String jwtFinal = json.readTree(renovacao.getResponse().getContentAsString()).get("accessToken").asString();

        // Após 7 minutos (24h02m), o JWT não pode continuar válido mesmo tendo sido emitido há menos de 15 min.
        relogio.avancar(Duration.ofMinutes(7));
        mvc.perform(get("/api/v1/profile/me")
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + jwtFinal))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void logoutSimultaneoARenovacaoNuncaMantemSessaoAtiva() throws Exception {
        String email = "concorrente-logout-" + UUID.randomUUID() + "@example.test";
        cadastrar(email);
        SessaoLogin login = entrar(email);

        var executor = java.util.concurrent.Executors.newFixedThreadPool(2);
        try {
            var inicio = new java.util.concurrent.CountDownLatch(1);
            var tarefaLogout = executor.submit(() -> {
                inicio.await();
                mvc.perform(post("/api/v1/account/logout")
                                .header(HttpHeaders.AUTHORIZATION, "Bearer " + login.accessToken())
                                .cookie(login.cookie()))
                        .andExpect(status().isNoContent());
                return null;
            });
            var tarefaRefresh = executor.submit(() -> {
                inicio.await();
                return mvc.perform(post("/api/v1/auth/refresh")
                                .cookie(login.cookie())
                                .header(ProtecaoCsrfSessao.CABECALHO_SESSAO, ProtecaoCsrfSessao.VALOR_CABECALHO_SESSAO))
                        .andReturn();
            });
            inicio.countDown();
            tarefaLogout.get();
            MvcResult resRefresh = tarefaRefresh.get();

            if (resRefresh.getResponse().getStatus() == 200) {
                // Se o refresh venceu antes do logout, o logout já revogou a família inteira (incluindo o novo token).
                String novoToken = json.readTree(resRefresh.getResponse().getContentAsString()).get("accessToken").asString();
                Cookie novoCookie = extrairCookie(resRefresh);
                mvc.perform(get("/api/v1/profile/me")
                                .header(HttpHeaders.AUTHORIZATION, "Bearer " + novoToken))
                        .andExpect(status().isUnauthorized());
                mvc.perform(post("/api/v1/auth/refresh")
                                .cookie(novoCookie)
                                .header(ProtecaoCsrfSessao.CABECALHO_SESSAO, ProtecaoCsrfSessao.VALOR_CABECALHO_SESSAO))
                        .andExpect(status().isUnauthorized());
            } else {
                assertThat(resRefresh.getResponse().getStatus()).isEqualTo(401);
            }
        } finally {
            executor.shutdownNow();
        }
    }

    @Test
    void respeitaExpiracaoAbsolutaDeVinteEQuatroHorasSemRenovacaoIndefinida() throws Exception {
        String email = "absoluta-" + UUID.randomUUID() + "@example.test";
        cadastrar(email);
        SessaoLogin login = entrar(email);

        // Renova após 20 horas (ainda dentro do limite absoluto de 24h).
        relogio.avancar(Duration.ofHours(20));
        MvcResult renovacao = mvc.perform(post("/api/v1/auth/refresh")
                        .cookie(login.cookie())
                        .header(ProtecaoCsrfSessao.CABECALHO_SESSAO, ProtecaoCsrfSessao.VALOR_CABECALHO_SESSAO))
                .andExpect(status().isOk())
                .andReturn();
        Cookie rotacionado = extrairCookie(renovacao);

        // Avança mais 5 horas (25h totais desde o login): deve expirar mesmo tendo renovado há 5h.
        relogio.avancar(Duration.ofHours(5));
        mvc.perform(post("/api/v1/auth/refresh")
                        .cookie(rotacionado)
                        .header(ProtecaoCsrfSessao.CABECALHO_SESSAO, ProtecaoCsrfSessao.VALOR_CABECALHO_SESSAO))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void bloqueiaCsrfEOrigemExternaNaRenovacao() throws Exception {
        String email = "csrf-" + UUID.randomUUID() + "@example.test";
        cadastrar(email);
        SessaoLogin login = entrar(email);

        // Sem cabeçalho de sessão -> 403.
        mvc.perform(post("/api/v1/auth/refresh").cookie(login.cookie()))
                .andExpect(status().isForbidden());

        // Sec-Fetch-Site cross-site -> 403.
        mvc.perform(post("/api/v1/auth/refresh")
                        .cookie(login.cookie())
                        .header(ProtecaoCsrfSessao.CABECALHO_SESSAO, ProtecaoCsrfSessao.VALOR_CABECALHO_SESSAO)
                        .header("Sec-Fetch-Site", "cross-site"))
                .andExpect(status().isForbidden());

        // Origin externa -> 403.
        mvc.perform(post("/api/v1/auth/refresh")
                        .cookie(login.cookie())
                        .header(ProtecaoCsrfSessao.CABECALHO_SESSAO, ProtecaoCsrfSessao.VALOR_CABECALHO_SESSAO)
                        .header(HttpHeaders.ORIGIN, "https://atacante.example"))
                .andExpect(status().isForbidden());
    }

    @Test
    void logoutEExclusaoDeContaRevogamERemovemSessoes() throws Exception {
        String email = "logout-sessao-" + UUID.randomUUID() + "@example.test";
        cadastrar(email);
        SessaoLogin primeira = entrar(email);

        // Logout revoga JWT e refresh token.
        mvc.perform(post("/api/v1/account/logout")
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + primeira.accessToken())
                        .cookie(primeira.cookie()))
                .andExpect(status().isNoContent());

        mvc.perform(get("/api/v1/profile/me")
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + primeira.accessToken()))
                .andExpect(status().isUnauthorized());

        mvc.perform(post("/api/v1/auth/refresh")
                        .cookie(primeira.cookie())
                        .header(ProtecaoCsrfSessao.CABECALHO_SESSAO, ProtecaoCsrfSessao.VALOR_CABECALHO_SESSAO))
                .andExpect(status().isUnauthorized());

        // Novo login seguido de exclusão de conta remove sessões em cascata.
        SessaoLogin segunda = entrar(email);
        Long contaId = jdbc.sql("SELECT id FROM user_accounts WHERE email = :email")
                .param("email", email).query(Long.class).single();
        mvc.perform(post("/api/v1/account/deletion")
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + segunda.accessToken())
                        .cookie(segunda.cookie())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(json.writeValueAsString(java.util.Map.of("confirmed", true, "password", SENHA))))
                .andExpect(status().isNoContent());

        int sessoesRestantes = jdbc.sql("SELECT COUNT(*) FROM auth_sessions WHERE user_id = :conta")
                .param("conta", contaId).query(Integer.class).single();
        assertThat(sessoesRestantes).isZero();
    }

    @Test
    void limitaTentativasExcessivasDeRenovacaoComHttp429() throws Exception {
        String ip = "198.51.100.77";
        for (int i = 0; i < 25; i++) {
            mvc.perform(post("/api/v1/auth/refresh")
                            .header("X-Forwarded-For", ip)
                            .header(ProtecaoCsrfSessao.CABECALHO_SESSAO, ProtecaoCsrfSessao.VALOR_CABECALHO_SESSAO))
                    .andExpect(status().isUnauthorized());
        }
        mvc.perform(post("/api/v1/auth/refresh")
                        .header("X-Forwarded-For", ip)
                        .header(ProtecaoCsrfSessao.CABECALHO_SESSAO, ProtecaoCsrfSessao.VALOR_CABECALHO_SESSAO))
                .andExpect(status().isTooManyRequests());
    }

    private void cadastrar(String email) throws Exception {
        mvc.perform(post("/api/v1/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(json.writeValueAsString(java.util.Map.of(
                                "name", "Usuária Sessão",
                                "email", email,
                                "password", SENHA))))
                .andExpect(status().isAccepted());
    }

    private SessaoLogin entrar(String email) throws Exception {
        MvcResult result = mvc.perform(post("/api/v1/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(json.writeValueAsString(java.util.Map.of(
                                "email", email,
                                "password", SENHA))))
                .andExpect(status().isOk())
                .andReturn();
        String token = json.readTree(result.getResponse().getContentAsString()).get("accessToken").asString();
        String setCookie = result.getResponse().getHeader(HttpHeaders.SET_COOKIE);
        return new SessaoLogin(token, extrairCookie(result), setCookie);
    }

    private static Cookie extrairCookie(MvcResult result) {
        String header = result.getResponse().getHeader(HttpHeaders.SET_COOKIE);
        assertThat(header).isNotNull().startsWith(ServicoSessao.NOME_COOKIE_REFRESH + "=");
        String valor = header.substring((ServicoSessao.NOME_COOKIE_REFRESH + "=").length()).split(";", 2)[0];
        return new Cookie(ServicoSessao.NOME_COOKIE_REFRESH, valor);
    }

    private record SessaoLogin(String accessToken, Cookie cookie, String setCookie) {}

    @TestConfiguration(proxyBeanMethods = false)
    static class RelogioDeTeste {
        @Bean
        @Primary
        RelogioMutavel relogioMutavel() {
            return new RelogioMutavel(Instant.parse("2026-12-24T12:00:00Z"));
        }
    }

    static class RelogioMutavel extends Clock {
        private final AtomicReference<Instant> atual;

        RelogioMutavel(Instant inicial) {
            this.atual = new AtomicReference<>(inicial);
        }

        void definir(Instant instante) {
            atual.set(instante);
        }

        void avancar(Duration duracao) {
            atual.updateAndGet(valor -> valor.plus(duracao));
        }

        @Override
        public ZoneId getZone() {
            return ZoneOffset.UTC;
        }

        @Override
        public Clock withZone(ZoneId zone) {
            return this;
        }

        @Override
        public Instant instant() {
            return atual.get();
        }
    }
}
