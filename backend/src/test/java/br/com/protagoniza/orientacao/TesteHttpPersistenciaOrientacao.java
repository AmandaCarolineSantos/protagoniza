package br.com.protagoniza.orientacao;

import java.util.List;
import java.util.Map;
import java.util.UUID;

import br.com.protagoniza.ConfiguracaoJwtDeTeste;
import br.com.protagoniza.ConfiguracaoPostgresDeTeste;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.context.annotation.Import;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.json.JsonMapper;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@Import({ConfiguracaoPostgresDeTeste.class, ConfiguracaoJwtDeTeste.class})
class TesteHttpPersistenciaOrientacao {

    private static final String SENHA = "senha segura de orientacao";

    @Autowired
    private MockMvc mvc;
    @Autowired
    private JsonMapper json;
    @Autowired
    private JdbcClient jdbc;

    @Test
    void persisteProgressoParcialCalculaRevisaRecalculaReiniciaEIsolaContas() throws Exception {
        String emailA = "orientacao-a-" + UUID.randomUUID() + "@example.test";
        String emailB = "orientacao-b-" + UUID.randomUUID() + "@example.test";
        String tokenA = cadastrarEEntrar(emailA);
        String tokenB = cadastrarEEntrar(emailB);

        // Primeiro acesso sem progresso.
        mvc.perform(get("/api/v1/orientacao/progresso").header(HttpHeaders.AUTHORIZATION, "Bearer " + tokenA))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.estado").value("NOT_STARTED"))
                .andExpect(jsonPath("$.etapaAtual").value(0))
                .andExpect(jsonPath("$.respostas.length()").value(0))
                .andExpect(jsonPath("$.resultado.length()").value(0));

        JsonNode perguntas = consultarPerguntas(tokenA);
        assertThat(perguntas).hasSize(24);
        long primeiraPerguntaId = perguntas.get(0).get("id").asLong();
        long primeiraOpcao = perguntas.get(0).get("alternativas").get(0).get("id").asLong();
        long segundaOpcao = perguntas.get(0).get("alternativas").get(1).get("id").asLong();
        long opcaoOutraPergunta = perguntas.get(1).get("alternativas").get(0).get("id").asLong();

        // Rejeita alternativa incompatível e pergunta inexistente.
        mvc.perform(put("/api/v1/orientacao/respostas/{id}", primeiraPerguntaId)
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + tokenA)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(json.writeValueAsString(Map.of("alternativaId", opcaoOutraPergunta, "etapaAtual", 0))))
                .andExpect(status().isBadRequest());

        mvc.perform(put("/api/v1/orientacao/respostas/{id}", 999999L)
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + tokenA)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(json.writeValueAsString(Map.of("alternativaId", primeiraOpcao, "etapaAtual", 0))))
                .andExpect(status().isBadRequest());

        // Salva, repete (idempotência) e atualiza alternativa sem duplicar.
        mvc.perform(put("/api/v1/orientacao/respostas/{id}", primeiraPerguntaId)
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + tokenA)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(json.writeValueAsString(Map.of("alternativaId", primeiraOpcao, "etapaAtual", 0))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalRespondidas").value(1))
                .andExpect(jsonPath("$.revisaoPendente").value(false));

        mvc.perform(put("/api/v1/orientacao/respostas/{id}", primeiraPerguntaId)
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + tokenA)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(json.writeValueAsString(Map.of("alternativaId", segundaOpcao, "etapaAtual", 1))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalRespondidas").value(1))
                .andExpect(jsonPath("$.alternativaId").value(segundaOpcao));

        // Isolamento: conta B não vê respostas de A.
        mvc.perform(get("/api/v1/orientacao/progresso").header(HttpHeaders.AUTHORIZATION, "Bearer " + tokenB))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.estado").value("NOT_STARTED"))
                .andExpect(jsonPath("$.respostas.length()").value(0));

        // Salva as demais 23 respostas.
        for (int i = 1; i < 24; i++) {
            long pid = perguntas.get(i).get("id").asLong();
            long aid = perguntas.get(i).get("alternativas").get(0).get("id").asLong();
            mvc.perform(put("/api/v1/orientacao/respostas/{id}", pid)
                            .header(HttpHeaders.AUTHORIZATION, "Bearer " + tokenA)
                            .contentType(MediaType.APPLICATION_JSON)
                            .content(json.writeValueAsString(Map.of("alternativaId", aid, "etapaAtual", i))))
                    .andExpect(status().isOk());
        }

        // Calcula afinidades usando as respostas já persistidas no banco.
        mvc.perform(post("/api/v1/orientacao/afinidades")
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + tokenA)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.areas.length()").value(8));

        // Após novo login, o progresso concluído e o resultado permanecem salvos.
        String novoTokenA = entrar(emailA);
        mvc.perform(get("/api/v1/orientacao/progresso").header(HttpHeaders.AUTHORIZATION, "Bearer " + novoTokenA))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.estado").value("COMPLETED"))
                .andExpect(jsonPath("$.revisaoPendente").value(false))
                .andExpect(jsonPath("$.respostas.length()").value(24))
                .andExpect(jsonPath("$.resultado.length()").value(8));

        // Revisão: alterar uma resposta marca revisaoPendente=true e preserva o último resultado salvo.
        mvc.perform(put("/api/v1/orientacao/respostas/{id}", primeiraPerguntaId)
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + novoTokenA)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(json.writeValueAsString(Map.of("alternativaId", primeiraOpcao, "etapaAtual", 0))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.revisaoPendente").value(true));

        mvc.perform(get("/api/v1/orientacao/progresso").header(HttpHeaders.AUTHORIZATION, "Bearer " + novoTokenA))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.estado").value("COMPLETED"))
                .andExpect(jsonPath("$.revisaoPendente").value(true))
                .andExpect(jsonPath("$.resultado.length()").value(8));

        // Recálculo limpa revisaoPendente.
        mvc.perform(post("/api/v1/orientacao/afinidades")
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + novoTokenA)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.areas.length()").value(8));

        mvc.perform(get("/api/v1/orientacao/progresso").header(HttpHeaders.AUTHORIZATION, "Bearer " + novoTokenA))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.revisaoPendente").value(false));

        // Reinício exige confirmação explícita.
        mvc.perform(post("/api/v1/orientacao/reiniciar")
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + novoTokenA)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(json.writeValueAsString(Map.of("confirmado", false))))
                .andExpect(status().isBadRequest());

        mvc.perform(post("/api/v1/orientacao/reiniciar")
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + novoTokenA)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(json.writeValueAsString(Map.of("confirmado", true))))
                .andExpect(status().isNoContent());

        mvc.perform(get("/api/v1/orientacao/progresso").header(HttpHeaders.AUTHORIZATION, "Bearer " + novoTokenA))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.estado").value("NOT_STARTED"))
                .andExpect(jsonPath("$.respostas.length()").value(0))
                .andExpect(jsonPath("$.resultado.length()").value(0));
    }

    @Test
    void exclusaoDeContaRemoveDadosVocacionaisEPreservaCatalogo() throws Exception {
        String email = "excluir-orientacao-" + UUID.randomUUID() + "@example.test";
        String token = cadastrarEEntrar(email);
        Long contaId = jdbc.sql("SELECT id FROM user_accounts WHERE email = :email")
                .param("email", email).query(Long.class).single();

        JsonNode perguntas = consultarPerguntas(token);
        List<Map<String, Long>> respostas = new java.util.ArrayList<>();
        for (int i = 0; i < 24; i++) {
            respostas.add(Map.of(
                    "perguntaId", perguntas.get(i).get("id").asLong(),
                    "alternativaId", perguntas.get(i).get("alternativas").get(0).get("id").asLong()));
        }
        mvc.perform(post("/api/v1/orientacao/afinidades")
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(json.writeValueAsString(Map.of("respostas", respostas))))
                .andExpect(status().isOk());

        assertThat(jdbc.sql("SELECT COUNT(*) FROM guidance_answers WHERE user_id = :id")
                .param("id", contaId).query(Integer.class).single()).isEqualTo(24);
        assertThat(jdbc.sql("SELECT COUNT(*) FROM guidance_results WHERE user_id = :id")
                .param("id", contaId).query(Integer.class).single()).isEqualTo(8);

        mvc.perform(post("/api/v1/account/deletion")
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(json.writeValueAsString(Map.of("confirmed", true, "password", SENHA))))
                .andExpect(status().isNoContent());

        assertThat(jdbc.sql("SELECT COUNT(*) FROM guidance_progress WHERE user_id = :id")
                .param("id", contaId).query(Integer.class).single()).isZero();
        assertThat(jdbc.sql("SELECT COUNT(*) FROM guidance_answers WHERE user_id = :id")
                .param("id", contaId).query(Integer.class).single()).isZero();
        assertThat(jdbc.sql("SELECT COUNT(*) FROM guidance_results WHERE user_id = :id")
                .param("id", contaId).query(Integer.class).single()).isZero();

        // Catálogo preservado integralmente.
        assertThat(jdbc.sql("SELECT COUNT(*) FROM guidance_questions WHERE active").query(Integer.class).single()).isEqualTo(24);
        assertThat(jdbc.sql("SELECT COUNT(*) FROM guidance_options").query(Integer.class).single()).isEqualTo(96);
        assertThat(jdbc.sql("SELECT COUNT(*) FROM professions").query(Integer.class).single()).isEqualTo(80);
        assertThat(jdbc.sql("SELECT COUNT(*) FROM courses").query(Integer.class).single()).isEqualTo(220);
    }

    @Test
    void impedeSobrescritaForaDeOrdemESerializaGravacoesConcorrentesSemErro() throws Exception {
        String email = "concorrencia-orientacao-" + UUID.randomUUID() + "@example.test";
        String token = cadastrarEEntrar(email);
        JsonNode perguntas = consultarPerguntas(token);
        long perguntaId = perguntas.get(0).get("id").asLong();
        long opcaoInicial = perguntas.get(0).get("alternativas").get(0).get("id").asLong();
        long opcaoRecente = perguntas.get(0).get("alternativas").get(2).get("id").asLong();

        // Primeira gravação parte de versaoBase=0 -> servidor promove para versao=1.
        mvc.perform(put("/api/v1/orientacao/respostas/{id}", perguntaId)
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(json.writeValueAsString(Map.of(
                                "alternativaId", opcaoInicial, "etapaAtual", 0, "versaoBase", 0))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.alternativaId").value(opcaoInicial))
                .andExpect(jsonPath("$.versao").value(1));

        // Segunda gravação parte de versaoBase=1 -> servidor promove para versao=2.
        mvc.perform(put("/api/v1/orientacao/respostas/{id}", perguntaId)
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(json.writeValueAsString(Map.of(
                                "alternativaId", opcaoRecente, "etapaAtual", 0, "versaoBase", 1))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.alternativaId").value(opcaoRecente))
                .andExpect(jsonPath("$.versao").value(2));

        // Requisição fora de ordem / outra aba com versaoBase=1 defasada é rejeitada com 409 Conflict!
        mvc.perform(put("/api/v1/orientacao/respostas/{id}", perguntaId)
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(json.writeValueAsString(Map.of(
                                "alternativaId", opcaoInicial, "etapaAtual", 0, "versaoBase", 1))))
                .andExpect(status().isConflict());

        // Gravações concorrentes em múltiplas perguntas + atualização de etapa não devem gerar conflito 40001.
        var executor = java.util.concurrent.Executors.newFixedThreadPool(4);
        try {
            var inicio = new java.util.concurrent.CountDownLatch(1);
            var tarefas = new java.util.ArrayList<java.util.concurrent.Future<Integer>>();
            for (int i = 1; i <= 8; i++) {
                final int idx = i;
                long pid = perguntas.get(idx).get("id").asLong();
                long aid = perguntas.get(idx).get("alternativas").get(0).get("id").asLong();
                tarefas.add(executor.submit(() -> {
                    inicio.await();
                    return mvc.perform(put("/api/v1/orientacao/respostas/{id}", pid)
                                    .header(HttpHeaders.AUTHORIZATION, "Bearer " + token)
                                    .contentType(MediaType.APPLICATION_JSON)
                                    .content(json.writeValueAsString(Map.of(
                                            "alternativaId", aid, "etapaAtual", idx, "versaoBase", 0))))
                            .andReturn().getResponse().getStatus();
                }));
            }
            inicio.countDown();
            for (var tarefa : tarefas) {
                assertThat(tarefa.get()).isEqualTo(200);
            }
        } finally {
            executor.shutdownNow();
        }

        mvc.perform(get("/api/v1/orientacao/progresso").header(HttpHeaders.AUTHORIZATION, "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.respostas.length()").value(9))
                .andExpect(jsonPath("$.respostas[0].alternativaId").value(opcaoRecente))
                .andExpect(jsonPath("$.respostas[0].versao").value(2));
    }

    @Test
    void revisaoAposLogoutENovoLoginComSequenciaElevadaPersisteNoPostgresERecalcula() throws Exception {
        String email = "regressao-versao-" + UUID.randomUUID() + "@example.test";
        String token = cadastrarEEntrar(email);
        Long contaId = jdbc.sql("SELECT id FROM user_accounts WHERE email = :email")
                .param("email", email).query(Long.class).single();
        JsonNode perguntas = consultarPerguntas(token);

        // 1. Responde à pergunta 1 várias vezes para elevar sua versão no PostgreSQL (answer_seq = 5).
        long pergunta1 = perguntas.get(0).get("id").asLong();
        long versaoAtual = 0;
        for (int tentativa = 0; tentativa < 5; tentativa++) {
            long opcao = perguntas.get(0).get("alternativas").get(tentativa % 4).get("id").asLong();
            MvcResult res = mvc.perform(put("/api/v1/orientacao/respostas/{id}", pergunta1)
                            .header(HttpHeaders.AUTHORIZATION, "Bearer " + token)
                            .contentType(MediaType.APPLICATION_JSON)
                            .content(json.writeValueAsString(Map.of(
                                    "alternativaId", opcao, "etapaAtual", 0, "versaoBase", versaoAtual))))
                    .andExpect(status().isOk())
                    .andReturn();
            versaoAtual = json.readTree(res.getResponse().getContentAsString()).get("versao").asLong();
        }
        assertThat(versaoAtual).isEqualTo(5L);

        // Completa as demais 23 perguntas.
        for (int i = 1; i < 24; i++) {
            long pid = perguntas.get(i).get("id").asLong();
            long aid = perguntas.get(i).get("alternativas").get(0).get("id").asLong();
            mvc.perform(put("/api/v1/orientacao/respostas/{id}", pid)
                            .header(HttpHeaders.AUTHORIZATION, "Bearer " + token)
                            .contentType(MediaType.APPLICATION_JSON)
                            .content(json.writeValueAsString(Map.of("alternativaId", aid, "etapaAtual", i, "versaoBase", 0))))
                    .andExpect(status().isOk());
        }

        // 2. Calcula afinidades.
        mvc.perform(post("/api/v1/orientacao/afinidades")
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.areas.length()").value(8));

        // 3. Encerra a sessão e 4. realiza novo login.
        mvc.perform(post("/api/v1/account/logout")
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + token))
                .andExpect(status().isNoContent());
        String novoToken = entrar(email);

        // 5. Recupera progresso com versão elevada e 6. altera a alternativa da pergunta 1.
        MvcResult progAntes = mvc.perform(get("/api/v1/orientacao/progresso")
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + novoToken))
                .andExpect(status().isOk())
                .andReturn();
        JsonNode resposta1 = json.readTree(progAntes.getResponse().getContentAsString()).get("respostas").get(0);
        long versaoRecuperada = resposta1.get("versao").asLong();
        assertThat(versaoRecuperada).isGreaterThanOrEqualTo(5L);

        long novaAlternativa = perguntas.get(0).get("alternativas").get(3).get("id").asLong();
        mvc.perform(put("/api/v1/orientacao/respostas/{id}", pergunta1)
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + novoToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(json.writeValueAsString(Map.of(
                                "alternativaId", novaAlternativa, "etapaAtual", 0, "versaoBase", versaoRecuperada))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.alternativaId").value(novaAlternativa))
                .andExpect(jsonPath("$.versao").value(versaoRecuperada + 1))
                .andExpect(jsonPath("$.revisaoPendente").value(true));

        // 7. Confirma persistência diretamente no PostgreSQL.
        Long opcaoNoBanco = jdbc.sql("""
                SELECT option_id FROM guidance_answers WHERE user_id = :conta AND question_id = :pergunta
                """).param("conta", contaId).param("pergunta", pergunta1).query(Long.class).single();
        assertThat(opcaoNoBanco).isEqualTo(novaAlternativa);

        // 8 e 9. Simula atualização da página (nova leitura de progresso) e confirma recuperação da nova alternativa.
        mvc.perform(get("/api/v1/orientacao/progresso")
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + novoToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.respostas[0].alternativaId").value(novaAlternativa))
                .andExpect(jsonPath("$.respostas[0].versao").value(versaoRecuperada + 1))
                .andExpect(jsonPath("$.revisaoPendente").value(true));

        // 10. Recalcula afinidades e confirma conclusão atualizada.
        mvc.perform(post("/api/v1/orientacao/afinidades")
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + novoToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.areas.length()").value(8));

        mvc.perform(get("/api/v1/orientacao/progresso")
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + novoToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.revisaoPendente").value(false))
                .andExpect(jsonPath("$.respostas[0].alternativaId").value(novaAlternativa));
    }

    private JsonNode consultarPerguntas(String token) throws Exception {
        MvcResult result = mvc.perform(get("/api/v1/orientacao/questionario")
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + token))
                .andExpect(status().isOk())
                .andReturn();
        return json.readTree(result.getResponse().getContentAsString()).get("perguntas");
    }

    private String cadastrarEEntrar(String email) throws Exception {
        mvc.perform(post("/api/v1/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(json.writeValueAsString(Map.of("name", "Usuária Orientação", "email", email, "password", SENHA))))
                .andExpect(status().isAccepted());
        return entrar(email);
    }

    private String entrar(String email) throws Exception {
        MvcResult result = mvc.perform(post("/api/v1/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(json.writeValueAsString(Map.of("email", email, "password", SENHA))))
                .andExpect(status().isOk())
                .andReturn();
        return json.readTree(result.getResponse().getContentAsString()).get("accessToken").asString();
    }
}
