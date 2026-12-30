package br.com.protagoniza;

import java.io.ByteArrayOutputStream;
import java.nio.charset.StandardCharsets;
import java.time.Clock;
import java.time.Instant;
import java.time.ZoneId;
import java.util.List;
import java.util.Map;

import jakarta.servlet.http.Cookie;
import org.apache.pdfbox.pdmodel.PDDocument;
import org.apache.pdfbox.pdmodel.PDPage;
import org.apache.pdfbox.pdmodel.PDPageContentStream;
import org.apache.pdfbox.pdmodel.font.PDType1Font;
import org.apache.pdfbox.pdmodel.font.Standard14Fonts;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.BeforeEach;
import org.mockito.ArgumentCaptor;
import org.postgresql.util.PSQLException;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.boot.webmvc.test.autoconfigure.MockMvcPrint;
import org.springframework.context.annotation.Import;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.transaction.annotation.Transactional;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.json.JsonMapper;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.Mockito.timeout;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.multipart;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.options;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest(properties = {"springdoc.api-docs.enabled=true", "protagoniza.recuperacao.ativa=true",
        "protagoniza.recuperacao.remetente=teste@example.test", "protagoniza.recuperacao.origem=http://localhost:4200"})
@AutoConfigureMockMvc(print = MockMvcPrint.NONE)
@Import(ConfiguracaoPostgresDeTeste.class)
class TesteHttpContaEMetas {

    private static final String PASSWORD = "uma senha para teste local";

    @Autowired
    private MockMvc mvc;

    @Autowired
    private JsonMapper json;

    @Autowired
    private JdbcTemplate jdbc;

    @MockitoBean
    private JavaMailSender correio;

    @MockitoBean(name = "relogioInscricoes")
    private Clock relogioInscricoes;

    @BeforeEach
    void configurarRelogioDeInscricoes() {
        when(relogioInscricoes.getZone()).thenReturn(ZoneId.of("America/Sao_Paulo"));
        when(relogioInscricoes.instant()).thenReturn(Instant.parse("2027-01-01T02:59:59Z"));
    }

    @Test
    void respondeIgualmenteAoCadastroNovoERepetidoSemAlterarAConta() throws Exception {
        String email = "cadastro-uniforme@example.test";
        String primeiro = mvc.perform(post("/api/v1/auth/register").contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"name":"Nome original","email":"%s","password":"%s"}
                                """.formatted(email, PASSWORD)))
                .andExpect(status().isAccepted()).andReturn().getResponse().getContentAsString();
        mvc.perform(post("/api/v1/auth/register").contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"name":"Outro nome","email":"CADASTRO-UNIFORME@example.test","password":"outra senha de teste"}
                                """))
                .andExpect(status().isAccepted()).andExpect(content().string(primeiro));
        assertThat(jdbc.queryForObject("SELECT count(*) FROM user_accounts WHERE email = ?", Long.class, email))
                .isEqualTo(1);
        mvc.perform(get("/api/v1/profile/me").header(HttpHeaders.AUTHORIZATION, autenticar(email)))
                .andExpect(status().isOk()).andExpect(jsonPath("$.name").value("Nome original"));
    }

    @Test
    void revogaSomenteOTokenUsadoNoLogout() throws Exception {
        String email = "revogar-jwt@example.test";
        cadastrar(email, "Pessoa fictícia");
        String token = autenticar(email);
        String outraSessao = autenticar(email);
        assertThat(token).isNotEqualTo(outraSessao);

        mvc.perform(post("/api/v1/account/logout").header(HttpHeaders.AUTHORIZATION, token))
                .andExpect(status().isNoContent());
        mvc.perform(get("/api/v1/profile/me").header(HttpHeaders.AUTHORIZATION, token))
                .andExpect(status().isUnauthorized());
        mvc.perform(get("/api/v1/profile/me").header(HttpHeaders.AUTHORIZATION, outraSessao))
                .andExpect(status().isOk());
        assertThat(jdbc.queryForObject("""
                SELECT r.token_digest FROM revoked_access_tokens r JOIN user_accounts u ON u.id = r.user_id
                WHERE u.email = ?
                """, String.class, email)).matches("[a-f0-9]{64}");
    }

    @Test
    void excluiSomenteAPropriaContaESeusDadosAposConfirmarSenha() throws Exception {
        String email = "exclusao-propria@example.test";
        String outroEmail = "exclusao-outra@example.test";
        cadastrar(email, "Conta a excluir");
        cadastrar(outroEmail, "Conta a manter");
        String token = autenticar(email);
        String outraSessao = autenticar(email);
        String outroToken = autenticar(outroEmail);
        long id = jdbc.queryForObject("SELECT id FROM user_accounts WHERE email = ?", Long.class, email);
        long outroId = jdbc.queryForObject("SELECT id FROM user_accounts WHERE email = ?", Long.class, outroEmail);
        long perfil = jdbc.queryForObject("SELECT id FROM professional_profiles WHERE user_id = ?", Long.class, id);
        var catalogo = jdbc.queryForMap("""
                SELECT (SELECT count(*) FROM professions) AS profissoes, (SELECT count(*) FROM skills) AS competencias,
                       (SELECT count(*) FROM courses) AS cursos, (SELECT count(*) FROM guidance_questions) AS perguntas
                """);
        jdbc.update("INSERT INTO professional_experiences (profile_id, role) VALUES (?, 'Experiência fictícia')", perfil);
        jdbc.update("INSERT INTO user_skills (user_id, skill_id) SELECT ?, min(id) FROM skills", id);
        long plano = jdbc.queryForObject("""
                INSERT INTO development_plans (user_id, profession_id, created_at)
                SELECT ?, min(id), CURRENT_TIMESTAMP FROM professions RETURNING id
                """, Long.class, id);
        jdbc.update("INSERT INTO goals (user_id, development_plan_id, title, completed_at) VALUES (?, ?, 'Meta fictícia', CURRENT_TIMESTAMP)", id, plano);
        jdbc.update("""
                INSERT INTO password_resets (user_id, token_hash, issued_at, expires_at)
                VALUES (?, repeat('b', 64), CURRENT_TIMESTAMP, CURRENT_TIMESTAMP + interval '30 minutes')
                """, id);
        jdbc.update("INSERT INTO resume_upload_limits VALUES (?, CURRENT_TIMESTAMP + interval '1 minute', 1)", id);
        mvc.perform(post("/api/v1/account/logout").header(HttpHeaders.AUTHORIZATION, outraSessao))
                .andExpect(status().isNoContent());
        mvc.perform(post("/api/v1/account/deletion/{id}", outroId).header(HttpHeaders.AUTHORIZATION, token)
                        .contentType(MediaType.APPLICATION_JSON).content("{}"))
                .andExpect(status().isNotFound());
        mvc.perform(post("/api/v1/account/deletion").contentType(MediaType.APPLICATION_JSON).content("{}"))
                .andExpect(status().isUnauthorized());
        for (boolean confirmado : new boolean[]{false, true}) {
            mvc.perform(post("/api/v1/account/deletion").header(HttpHeaders.AUTHORIZATION, token)
                            .contentType(MediaType.APPLICATION_JSON)
                            .content("""
                                    {"confirmed":%s,"password":"senha incorreta"}
                                    """.formatted(confirmado)))
                    .andExpect(confirmado ? status().isForbidden() : status().isBadRequest());
        }
        mvc.perform(post("/api/v1/account/deletion").header(HttpHeaders.AUTHORIZATION, token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"confirmed":true,"password":"%s","userId":%d}
                                """.formatted(PASSWORD, outroId)))
                .andExpect(status().isNoContent());
        for (String tabela : List.of("professional_profiles", "user_skills", "development_plans", "goals",
                "password_resets", "resume_upload_limits", "revoked_access_tokens")) {
            assertThat(jdbc.queryForObject("SELECT count(*) FROM " + tabela + " WHERE user_id = ?", Long.class, id))
                    .as(tabela).isZero();
        }
        assertThat(jdbc.queryForObject("SELECT count(*) FROM professional_experiences WHERE profile_id = ?", Long.class, perfil))
                .isZero();
        assertThat(jdbc.queryForObject("SELECT count(*) FROM user_accounts WHERE id = ?", Long.class, id)).isZero();
        assertThat(jdbc.queryForMap("""
                SELECT (SELECT count(*) FROM professions) AS profissoes, (SELECT count(*) FROM skills) AS competencias,
                       (SELECT count(*) FROM courses) AS cursos, (SELECT count(*) FROM guidance_questions) AS perguntas
                """)).isEqualTo(catalogo);
        mvc.perform(get("/api/v1/profile/me").header(HttpHeaders.AUTHORIZATION, token)).andExpect(status().isUnauthorized());
        mvc.perform(get("/api/v1/profile/me").header(HttpHeaders.AUTHORIZATION, outroToken))
                .andExpect(status().isOk()).andExpect(jsonPath("$.name").value("Conta a manter"));
    }

    @Test
    void distingueZeroDeAfastamentoOmitidoENaoRetornaIdade() throws Exception {
        cadastrar("afastamento@example.test", "Perfil fictício");
        String token = autenticar("afastamento@example.test");
        String retorno = "{\"name\":\"Perfil fictício\",\"employmentSituation\":\"RETURNING_TO_WORK\"";
        for (String campo : List.of("", ",\"monthsAway\":0", ",\"monthsAway\":null")) {
            mvc.perform(put("/api/v1/profile/me").header(HttpHeaders.AUTHORIZATION, token)
                            .contentType(MediaType.APPLICATION_JSON).content(retorno + campo + "}"))
                    .andExpect(status().isOk()).andExpect(jsonPath("$.age").doesNotHaveJsonPath())
                    .andExpect(campo.endsWith("0") ? jsonPath("$.monthsAway").value(0) : jsonPath("$.monthsAway").doesNotExist());
        }
    }

    @Test
    void usaPrazoInclusivoFiltraEstimativaEPreservaProgressoSemCursosDisponiveis() throws Exception {
        String email = "controle-de-oferta@example.test";
        cadastrar(email, "Perfil de prazo");
        String token = autenticar(email);
        Long area = jdbc.queryForObject("SELECT id FROM career_areas WHERE name = 'Logística e Operações'", Long.class);
        Long profissao = jdbc.queryForObject("INSERT INTO professions (career_area_id, name) VALUES (?, 'Profissão de teste de prazo') RETURNING id", Long.class, area);
        Long habilidade = jdbc.queryForObject("INSERT INTO skills (name) VALUES ('Competência de teste de prazo') RETURNING id", Long.class);
        Long lacuna = jdbc.queryForObject("INSERT INTO skills (name) VALUES ('Competência de oferta encerrada') RETURNING id", Long.class);
        jdbc.update("INSERT INTO profession_skills (profession_id, skill_id) VALUES (?, ?), (?, ?)", profissao, habilidade, profissao, lacuna);
        long semPrazo = inserirCursoComPrazo("A: sem prazo", habilidade, null);
        long aberto = inserirCursoComPrazo("B: prazo futuro", habilidade, "2027-01-02");
        long ultimoDia = inserirCursoComPrazo("C: último dia", habilidade, "2026-12-31");
        long encerrado = inserirCursoComPrazo("D: prazo encerrado", habilidade, "2026-12-30");
        inserirCursoComPrazo("E: única oferta encerrada", lacuna, "2026-12-30");

        mvc.perform(get("/api/v1/courses").param("skillId", habilidade.toString()).header(HttpHeaders.AUTHORIZATION, token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.items.length()").value(3))
                .andExpect(jsonPath("$.items[0].id").value(semPrazo))
                .andExpect(jsonPath("$.items[0].enrollmentDeadline").doesNotExist())
                .andExpect(jsonPath("$.items[1].id").value(aberto))
                .andExpect(jsonPath("$.items[2].id").value(ultimoDia))
                .andExpect(jsonPath("$.items[2].enrollmentDeadline").value("2026-12-31"))
                .andExpect(jsonPath("$.items[2].enrollmentOpen").value(true));

        mvc.perform(put("/api/v1/profile/me").header(HttpHeaders.AUTHORIZATION, token)
                        .contentType(MediaType.APPLICATION_JSON).content("""
                                {"name":"Perfil de prazo","desiredCareerAreaId":%d,"desiredProfessionId":%d,"weeklyLearningHours":1}
                                """.formatted(area, profissao)))
                .andExpect(status().isOk());
        mvc.perform(get("/api/v1/plans/preview").header(HttpHeaders.AUTHORIZATION, token))
                .andExpect(status().isOk()).andExpect(jsonPath("$.courses.length()").value(3))
                .andExpect(jsonPath("$.courses[2].enrollmentDeadline").value("2026-12-31"));
        mvc.perform(post("/api/v1/plans/preview/estimate").header(HttpHeaders.AUTHORIZATION, token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"courseIds\":[%d,%d]}".formatted(aberto, ultimoDia)))
                .andExpect(status().isOk()).andExpect(jsonPath("$.totalMinutes").value(240))
                .andExpect(jsonPath("$.estimatedWeeks").value(4));
        mvc.perform(post("/api/v1/plans/preview/estimate").header(HttpHeaders.AUTHORIZATION, token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"courseIds\":[%d,%d]}".formatted(aberto, encerrado)))
                .andExpect(status().isBadRequest());

        when(relogioInscricoes.instant()).thenReturn(Instant.parse("2027-01-01T03:00:00Z"));
        mvc.perform(post("/api/v1/plans/preview/estimate").header(HttpHeaders.AUTHORIZATION, token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"courseIds\":[%d]}".formatted(ultimoDia)))
                .andExpect(status().isBadRequest());
        mvc.perform(put("/api/v1/profile/me/skills").header(HttpHeaders.AUTHORIZATION, token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"skillIds\":[%d]}".formatted(habilidade)))
                .andExpect(status().isOk());

        var geracao = mvc.perform(post("/api/v1/plans").header(HttpHeaders.AUTHORIZATION, token))
                .andExpect(status().isOk()).andExpect(jsonPath("$.courses").isEmpty())
                .andExpect(jsonPath("$.goals.length()").value(1)).andReturn();
        long meta = json.readTree(geracao.getResponse().getContentAsByteArray()).path("goals").get(0).path("id").asLong();
        mvc.perform(post("/api/v1/goals/{id}/completion", meta).header(HttpHeaders.AUTHORIZATION, token))
                .andExpect(status().isOk());
        mvc.perform(post("/api/v1/plans").header(HttpHeaders.AUTHORIZATION, token))
                .andExpect(status().isOk()).andExpect(jsonPath("$.goals[0].completedAt").exists());
        mvc.perform(get("/api/v1/goals/progress").header(HttpHeaders.AUTHORIZATION, token))
                .andExpect(status().isOk()).andExpect(jsonPath("$.percent").value(100));
        assertThat(jdbc.queryForObject("SELECT count(*) FROM course_skills WHERE course_id = ?", Long.class, ultimoDia))
                .isEqualTo(1L);
    }

    private long inserirCursoComPrazo(String titulo, long habilidade, String prazo) {
        long curso = jdbc.queryForObject("""
                INSERT INTO courses (title, institution, description, duration_minutes, access_url, is_free, enrollment_deadline)
                VALUES (?, 'Ofertas de teste', 'Descrição de teste', 120, 'https://example.test/curso', true, CAST(? AS date))
                RETURNING id
                """, Long.class, titulo, prazo);
        jdbc.update("INSERT INTO course_skills (course_id, skill_id) VALUES (?, ?)", curso, habilidade);
        return curso;
    }

    @Test
    void redefineSenhaUmaVezERevogaSessaoAnterior() throws Exception {
        String email = "redefinicao@example.test";
        cadastrar(email, "Perfil de recuperação");
        String sessaoAnterior = autenticar(email);

        for (String endereco : List.of("inexistente@example.test", email)) {
            mvc.perform(post("/api/v1/auth/password-reset/request").contentType(MediaType.APPLICATION_JSON)
                            .content("{\"email\":\"%s\"}".formatted(endereco)))
                    .andExpect(status().isAccepted()).andExpect(header().string(HttpHeaders.CACHE_CONTROL, "no-store"));
        }
        var mensagem = ArgumentCaptor.forClass(SimpleMailMessage.class);
        verify(correio, timeout(5000)).send(mensagem.capture());
        assertThat(mensagem.getValue().getTo()).containsExactly(email);
        String token = mensagem.getValue().getText().split("#token=")[1].lines().findFirst().orElseThrow();
        assertThat(token).hasSize(43);
        assertThat(jdbc.queryForObject("SELECT token_hash FROM password_resets WHERE user_id = (SELECT id FROM user_accounts WHERE email = ?)",
                String.class, email)).hasSize(64).isNotEqualTo(token);

        String novaSenha = "senha nova para validacao";
        String corpo = "{\"token\":\"%s\",\"password\":\"%s\"}".formatted(token, novaSenha);
        mvc.perform(post("/api/v1/auth/password-reset/confirm").contentType(MediaType.APPLICATION_JSON).content(corpo))
                .andExpect(status().isNoContent());
        mvc.perform(post("/api/v1/auth/password-reset/confirm").contentType(MediaType.APPLICATION_JSON).content(corpo))
                .andExpect(status().isBadRequest());
        mvc.perform(get("/api/v1/profile/me").header(HttpHeaders.AUTHORIZATION, sessaoAnterior))
                .andExpect(status().isUnauthorized());
        mvc.perform(post("/api/v1/auth/login").contentType(MediaType.APPLICATION_JSON)
                        .content("{\"email\":\"%s\",\"password\":\"%s\"}".formatted(email, PASSWORD)))
                .andExpect(status().isUnauthorized());
        mvc.perform(post("/api/v1/auth/login").contentType(MediaType.APPLICATION_JSON)
                        .content("{\"email\":\"%s\",\"password\":\"%s\"}".formatted(email, novaSenha)))
                .andExpect(status().isOk());
        verify(correio, timeout(5000).times(2)).send(mensagem.capture());
        assertThat(mensagem.getValue().getSubject()).contains("foi alterada");
    }

    @Test
    void rejeitaLinkExpiradoEPreservaSenhaExistente() throws Exception {
        String email = "redefinicao-expirada@example.test";
        cadastrar(email, "Perfil de recuperação");
        mvc.perform(post("/api/v1/auth/password-reset/request").contentType(MediaType.APPLICATION_JSON)
                        .content("{\"email\":\"%s\"}".formatted(email)))
                .andExpect(status().isAccepted());
        var mensagem = ArgumentCaptor.forClass(SimpleMailMessage.class);
        verify(correio, timeout(5000)).send(mensagem.capture());
        String token = mensagem.getValue().getText().split("#token=")[1].lines().findFirst().orElseThrow();
        jdbc.update("UPDATE password_resets SET expires_at = CURRENT_TIMESTAMP - interval '1 minute' "
                + "WHERE user_id = (SELECT id FROM user_accounts WHERE email = ?)", email);
        mvc.perform(post("/api/v1/auth/password-reset/confirm").contentType(MediaType.APPLICATION_JSON)
                        .content("{\"token\":\"%s\",\"password\":\"senha nova para validacao\"}".formatted(token)))
                .andExpect(status().isBadRequest());
        autenticar(email);
    }

    @Test
    @Transactional
    void retornaQuestionarioVazioQuandoAindaNaoHaConteudoAprovado() throws Exception {
        jdbc.update("UPDATE guidance_questions SET active = false");
        cadastrar("orientacao-vazia@example.test", "Perfil de teste");
        String token = autenticar("orientacao-vazia@example.test");
        mvc.perform(get("/api/v1/orientacao/questionario")).andExpect(status().isUnauthorized());
        mvc.perform(get("/api/v1/orientacao/questionario").header(HttpHeaders.AUTHORIZATION, token))
                .andExpect(status().isOk()).andExpect(jsonPath("$.perguntas").isEmpty());
        mvc.perform(post("/api/v1/orientacao/afinidades").header(HttpHeaders.AUTHORIZATION, token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"respostas\":[{\"perguntaId\":1,\"alternativaId\":1}]}"))
                .andExpect(status().isConflict());
    }

    @Test
    @Transactional
    void normalizaAfinidadesPeloIntervaloAlcancavelDeCadaArea() throws Exception {
        jdbc.update("UPDATE guidance_questions SET active = false");
        cadastrar("orientacao-indice@example.test", "Perfil de teste");
        String token = autenticar("orientacao-indice@example.test");
        Long areaA = jdbc.queryForObject("SELECT id FROM career_areas WHERE name = 'Educação'", Long.class);
        Long areaB = jdbc.queryForObject("SELECT id FROM career_areas WHERE name = 'Recursos Humanos'", Long.class);
        // 24 perguntas fictícias, cada uma com 4 alternativas: "a" soma 2 à área A; "b" soma 1 à área B; "c" e "d" = 0.
        jdbc.update("""
                WITH perguntas AS (
                    INSERT INTO guidance_questions (code, prompt, display_order, active)
                    SELECT 'indice-' || n, 'Pergunta fictícia ' || n, n, true FROM generate_series(1, 24) AS numeros(n) RETURNING id
                ), opcoes AS (
                    INSERT INTO guidance_options (question_id, code, label, display_order)
                    SELECT id, c.codigo, 'Alternativa ' || c.codigo, c.ordem FROM perguntas,
                        (VALUES ('a', 1), ('b', 2), ('c', 3), ('d', 4)) AS c(codigo, ordem) RETURNING id, code
                )
                INSERT INTO guidance_option_weights SELECT id, CASE code WHEN 'a' THEN ? ELSE ? END,
                    CASE code WHEN 'a' THEN 2 ELSE 1 END FROM opcoes WHERE code IN ('a', 'b')
                """, areaA, areaB);
        var perguntas = jdbc.query("""
                SELECT q.id AS pergunta, o.id AS opcao FROM guidance_questions q
                JOIN guidance_options o ON o.question_id = q.id AND o.code = 'a' WHERE q.active
                """, (resultado, linha) -> Map.of("perguntaId", resultado.getLong("pergunta"),
                "alternativaId", resultado.getLong("opcao")));
        mvc.perform(post("/api/v1/orientacao/afinidades").header(HttpHeaders.AUTHORIZATION, token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(json.writeValueAsString(Map.of("respostas", perguntas))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.areas.length()").value(8))
                .andExpect(jsonPath("$.areas[0].nome").value("Educação"))
                .andExpect(jsonPath("$.areas[0].pontos").value(48))
                .andExpect(jsonPath("$.areas[0].indice").value(100))
                .andExpect(jsonPath("$.areas[1].pontos").value(0))
                .andExpect(jsonPath("$.areas[1].indice").value(0))
                .andExpect(jsonPath("$.areas[7].indice").value(0));
    }

    @Test
    @Transactional
    void somaPesosConfiguradosERejeitaAlternativaDeOutraPergunta() throws Exception {
        jdbc.update("UPDATE guidance_questions SET active = false");
        cadastrar("orientacao-ativa@example.test", "Perfil de teste");
        String token = autenticar("orientacao-ativa@example.test");
        Long areaA = jdbc.queryForObject("SELECT id FROM career_areas WHERE name = 'Educação'", Long.class);
        Long areaB = jdbc.queryForObject("SELECT id FROM career_areas WHERE name = 'Recursos Humanos'", Long.class);
        Long perguntaA = jdbc.queryForObject("""
                INSERT INTO guidance_questions (code, prompt, display_order, active)
                VALUES ('fixture-a', 'Pergunta fictícia A', 2, true) RETURNING id
                """, Long.class);
        Long perguntaB = jdbc.queryForObject("""
                INSERT INTO guidance_questions (code, prompt, display_order, active)
                VALUES ('fixture-b', 'Pergunta fictícia B', 1, true) RETURNING id
                """, Long.class);
        jdbc.update("INSERT INTO guidance_questions (code, prompt, display_order) VALUES ('inativa', 'Pergunta inativa', 0)");
        Long opcaoA = jdbc.queryForObject("""
                INSERT INTO guidance_options (question_id, code, label, display_order)
                VALUES (?, 'a', 'Alternativa fictícia A', 1) RETURNING id
                """, Long.class, perguntaA);
        Long opcaoB = jdbc.queryForObject("""
                INSERT INTO guidance_options (question_id, code, label, display_order)
                VALUES (?, 'a', 'Alternativa fictícia B', 1) RETURNING id
                """, Long.class, perguntaB);
        jdbc.update("INSERT INTO guidance_option_weights VALUES (?, ?, 3), (?, ?, 1), (?, ?, 2)",
                opcaoA, areaA, opcaoB, areaA, opcaoB, areaB);
        mvc.perform(get("/api/v1/orientacao/questionario").header(HttpHeaders.AUTHORIZATION, token))
                .andExpect(status().isConflict());
        jdbc.update("""
                WITH perguntas AS (
                    INSERT INTO guidance_questions (code, prompt, display_order, active)
                    SELECT 'fixture-extra-' || n, 'Pergunta complementar ' || n, n + 2, true
                    FROM generate_series(1, 22) AS numeros(n) RETURNING id
                )
                INSERT INTO guidance_options (question_id, code, label, display_order)
                SELECT id, c.codigo, 'Alternativa ' || c.codigo, c.ordem FROM perguntas,
                    (VALUES ('a', 1), ('b', 2), ('c', 3), ('d', 4)) AS c(codigo, ordem)
                """);
        // Perguntas A e B ainda têm apenas 1 alternativa cada: deve rejeitar com 409.
        mvc.perform(get("/api/v1/orientacao/questionario").header(HttpHeaders.AUTHORIZATION, token))
                .andExpect(status().isConflict());
        jdbc.update("""
                INSERT INTO guidance_options (question_id, code, label, display_order)
                SELECT q.id, c.codigo, 'Alternativa ' || c.codigo, c.ordem
                FROM guidance_questions q, (VALUES ('b', 2), ('c', 3), ('d', 4)) AS c(codigo, ordem)
                WHERE q.id IN (?, ?)
                """, perguntaA, perguntaB);

        mvc.perform(get("/api/v1/orientacao/questionario").header(HttpHeaders.AUTHORIZATION, token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.perguntas.length()").value(24))
                .andExpect(jsonPath("$.perguntas[0].texto").value("Pergunta fictícia B"))
                .andExpect(jsonPath("$.perguntas[0].alternativas.length()").value(4))
                .andExpect(jsonPath("$.perguntas[0].alternativas[0].pontos").doesNotExist());
        var respostas = jdbc.query("""
                SELECT p.id, o.id AS opcao FROM guidance_questions p
                JOIN guidance_options o ON o.question_id = p.id AND o.code = 'a' WHERE p.active ORDER BY p.display_order
                """, (resultado, linha) -> Map.of("perguntaId", resultado.getLong("id"),
                        "alternativaId", resultado.getLong("opcao")));
        String corpo = json.writeValueAsString(Map.of("respostas", respostas));
        mvc.perform(post("/api/v1/orientacao/afinidades").header(HttpHeaders.AUTHORIZATION, token)
                        .contentType(MediaType.APPLICATION_JSON).content(corpo))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.areas.length()").value(8))
                .andExpect(jsonPath("$.areas[0].nome").value("Educação"))
                .andExpect(jsonPath("$.areas[0].pontos").value(4))
                .andExpect(jsonPath("$.areas[0].indice").value(100))
                .andExpect(jsonPath("$.areas[1].nome").value("Recursos Humanos"))
                .andExpect(jsonPath("$.areas[1].pontos").value(2))
                .andExpect(jsonPath("$.areas[1].indice").value(100))
                .andExpect(jsonPath("$.areas[7].pontos").value(0));
        var invalidas = new java.util.ArrayList<>(respostas);
        invalidas.set(0, Map.of("perguntaId", perguntaB, "alternativaId", opcaoA));
        mvc.perform(post("/api/v1/orientacao/afinidades").header(HttpHeaders.AUTHORIZATION, token)
                        .contentType(MediaType.APPLICATION_JSON).content(json.writeValueAsString(Map.of("respostas", invalidas))))
                .andExpect(status().isBadRequest());
        mvc.perform(post("/api/v1/orientacao/afinidades").header(HttpHeaders.AUTHORIZATION, token)
                        .contentType(MediaType.APPLICATION_JSON).content("""
                                {"respostas":[{"perguntaId":%d,"alternativaId":%d}]}
                                """.formatted(perguntaA, opcaoA)))
                .andExpect(status().isBadRequest());

        jdbc.update("INSERT INTO guidance_option_weights (option_id, career_area_id, points) VALUES (?, ?, 2)", opcaoA, areaB);
        mvc.perform(post("/api/v1/orientacao/afinidades").header(HttpHeaders.AUTHORIZATION, token)
                        .contentType(MediaType.APPLICATION_JSON).content(corpo))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.areas[0].nome").value("Educação"))
                .andExpect(jsonPath("$.areas[1].nome").value("Recursos Humanos"))
                .andExpect(jsonPath("$.areas[0].pontos").value(4))
                .andExpect(jsonPath("$.areas[1].pontos").value(4));
    }

    @Test
    void cadastraAutenticaEAtualizaProprioPerfilComSenhaProtegida() throws Exception {
        String email = "professional@example.test";
        cadastrar(email, "Nome Inicial");
        String hash = jdbc.queryForObject("SELECT password_hash FROM user_accounts WHERE email = ?", String.class, email);
        assertThat(hash).startsWith("{pbkdf2-v1}").doesNotContain(PASSWORD);
        String bearer = autenticar("PROFESSIONAL@example.test");

        mvc.perform(get("/api/v1/profile/me").header(HttpHeaders.AUTHORIZATION, bearer))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.name").value("Nome Inicial"))
                .andExpect(jsonPath("$.passwordHash").doesNotExist());

        mvc.perform(put("/api/v1/profile/me").header(HttpHeaders.AUTHORIZATION, bearer)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"name":"Nome Atualizado","employmentSituation":"FIRST_JOB","weeklyLearningHours":3}
                                """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.name").value("Nome Atualizado"))
                .andExpect(jsonPath("$.employmentSituation").value("FIRST_JOB"));
    }

    @Test
    void retornaMesmoErroParaCredenciaisInvalidas() throws Exception {
        cadastrar("known@example.test", "Conta Conhecida");

        for (String email : new String[]{"known@example.test", "unknown@example.test"}) {
            mvc.perform(post("/api/v1/auth/login").contentType(MediaType.APPLICATION_JSON)
                            .content("""
                                    {"email":"%s","password":"senha diferente para teste"}
                                    """.formatted(email)))
                    .andExpect(status().isUnauthorized())
                    .andExpect(jsonPath("$.detail").value("Credenciais inválidas"));
        }
    }

    @Test
    void rejeitaSenhaCurtaEExigeAutenticacaoParaPerfil() throws Exception {
        mvc.perform(post("/api/v1/auth/register").contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"name":"Nome","email":"short@example.test","password":"curta"}
                                """))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.status").value(400))
                .andExpect(jsonPath("$.detail").value("Use entre 12 e 128 caracteres."));
        mvc.perform(get("/api/v1/profile/me"))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.status").value(401));
    }

    @Test
    void validaLimitesDeSenhaNoCadastroERedefinicao() throws Exception {
        String senha11 = "a".repeat(11);
        String senha12 = "b".repeat(12);
        String senha128 = "c".repeat(128);
        String senha129 = "d".repeat(129);

        // Cadastro rejeita 11 e 129 caracteres
        for (String invalida : List.of(senha11, senha129)) {
            mvc.perform(post("/api/v1/auth/register").contentType(MediaType.APPLICATION_JSON)
                            .content("{\"name\":\"Teste Limite\",\"email\":\"invalida@example.test\",\"password\":\"%s\"}".formatted(invalida)))
                    .andExpect(status().isBadRequest())
                    .andExpect(jsonPath("$.detail").value("Use entre 12 e 128 caracteres."));
        }

        // Cadastro aceita exatamente 12 e 128 caracteres e permite login
        String email12 = "limite12@example.test";
        mvc.perform(post("/api/v1/auth/register").contentType(MediaType.APPLICATION_JSON)
                        .content("{\"name\":\"Limite 12\",\"email\":\"%s\",\"password\":\"%s\"}".formatted(email12, senha12)))
                .andExpect(status().isAccepted());
        mvc.perform(post("/api/v1/auth/login").contentType(MediaType.APPLICATION_JSON)
                        .content("{\"email\":\"%s\",\"password\":\"%s\"}".formatted(email12, senha12)))
                .andExpect(status().isOk());

        String email128 = "limite128@example.test";
        mvc.perform(post("/api/v1/auth/register").contentType(MediaType.APPLICATION_JSON)
                        .content("{\"name\":\"Limite 128\",\"email\":\"%s\",\"password\":\"%s\"}".formatted(email128, senha128)))
                .andExpect(status().isAccepted());
        mvc.perform(post("/api/v1/auth/login").contentType(MediaType.APPLICATION_JSON)
                        .content("{\"email\":\"%s\",\"password\":\"%s\"}".formatted(email128, senha128)))
                .andExpect(status().isOk());

        // Redefinicao rejeita 11 e 129 caracteres sem consumir o token, e aceita 12 e 128
        mvc.perform(post("/api/v1/auth/password-reset/request").contentType(MediaType.APPLICATION_JSON)
                        .content("{\"email\":\"%s\"}".formatted(email12)))
                .andExpect(status().isAccepted());
        var mensagem1 = ArgumentCaptor.forClass(SimpleMailMessage.class);
        verify(correio, timeout(5000)).send(mensagem1.capture());
        String token1 = mensagem1.getValue().getText().split("#token=")[1].lines().findFirst().orElseThrow();

        for (String invalida : List.of(senha11, senha129)) {
            mvc.perform(post("/api/v1/auth/password-reset/confirm").contentType(MediaType.APPLICATION_JSON)
                            .content("{\"token\":\"%s\",\"password\":\"%s\"}".formatted(token1, invalida)))
                    .andExpect(status().isBadRequest())
                    .andExpect(jsonPath("$.detail").value("Use entre 12 e 128 caracteres."));
        }

        // Token continua valido apos rejeicoes de tamanho e aceita 128 caracteres
        mvc.perform(post("/api/v1/auth/password-reset/confirm").contentType(MediaType.APPLICATION_JSON)
                        .content("{\"token\":\"%s\",\"password\":\"%s\"}".formatted(token1, senha128)))
                .andExpect(status().isNoContent());
        mvc.perform(post("/api/v1/auth/login").contentType(MediaType.APPLICATION_JSON)
                        .content("{\"email\":\"%s\",\"password\":\"%s\"}".formatted(email12, senha128)))
                .andExpect(status().isOk());

        // Nova redefinicao aceita exatamente 12 caracteres
        mvc.perform(post("/api/v1/auth/password-reset/request").contentType(MediaType.APPLICATION_JSON)
                        .content("{\"email\":\"%s\"}".formatted(email128)))
                .andExpect(status().isAccepted());
        var mensagem2 = ArgumentCaptor.forClass(SimpleMailMessage.class);
        verify(correio, timeout(5000).times(3)).send(mensagem2.capture());
        String token2 = mensagem2.getAllValues().stream()
                .map(SimpleMailMessage::getText)
                .filter(t -> t != null && t.contains("#token="))
                .map(t -> t.split("#token=")[1].lines().findFirst().orElseThrow())
                .filter(t -> !t.equals(token1))
                .findFirst()
                .orElseThrow();
        mvc.perform(post("/api/v1/auth/password-reset/confirm").contentType(MediaType.APPLICATION_JSON)
                        .content("{\"token\":\"%s\",\"password\":\"%s\"}".formatted(token2, senha12)))
                .andExpect(status().isNoContent());
        mvc.perform(post("/api/v1/auth/login").contentType(MediaType.APPLICATION_JSON)
                        .content("{\"email\":\"%s\",\"password\":\"%s\"}".formatted(email128, senha12)))
                .andExpect(status().isOk());
    }

    @Test
    void rejeitaValoresFracionariosEmCamposInteirosDoPerfilSemAlterarDados() throws Exception {
        cadastrar("validacao-inteiros@example.test", "Perfil inteiro");
        String token = autenticar("validacao-inteiros@example.test");

        for (String campo : new String[]{"monthsAway", "weeklyLearningHours"}) {
            mvc.perform(put("/api/v1/profile/me").header(HttpHeaders.AUTHORIZATION, token)
                            .contentType(MediaType.APPLICATION_JSON)
                            .content("""
                                    {"name":"Alteração inválida","%s":2.5}
                                    """.formatted(campo)))
                    .andExpect(status().isBadRequest())
                    .andExpect(jsonPath("$.status").value(400));
        }
        mvc.perform(get("/api/v1/profile/me").header(HttpHeaders.AUTHORIZATION, token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.name").value("Perfil inteiro"));
    }

    @Test
    void isolaPerfisExperienciasECompetenciasEntreDuasContas() throws Exception {
        cadastrar("isolamento-dona@example.test", "Titular teste");
        cadastrar("isolamento-outra@example.test", "Outra conta teste");
        String titular = autenticar("isolamento-dona@example.test");
        String outra = autenticar("isolamento-outra@example.test");
        Long competencia = jdbc.queryForObject("INSERT INTO skills (name) VALUES ('Fixture de isolamento') RETURNING id", Long.class);
        String dadosExperiencia = """
                {"role":"Experiência da titular","startedOn":"2024-01-01"}
                """;

        var cadastrada = mvc.perform(post("/api/v1/profile/me/experiences").header(HttpHeaders.AUTHORIZATION, titular)
                        .contentType(MediaType.APPLICATION_JSON).content(dadosExperiencia))
                .andExpect(status().isCreated()).andReturn();
        long experiencia = json.readTree(cadastrada.getResponse().getContentAsByteArray()).get("id").asLong();
        mvc.perform(put("/api/v1/profile/me/skills").header(HttpHeaders.AUTHORIZATION, titular)
                        .contentType(MediaType.APPLICATION_JSON).content("{\"skillIds\":[" + competencia + "]}"))
                .andExpect(status().isOk());

        mvc.perform(put("/api/v1/profile/me").header(HttpHeaders.AUTHORIZATION, outra)
                        .contentType(MediaType.APPLICATION_JSON).content("{\"name\":\"Outra conta atualizada\"}"))
                .andExpect(status().isOk());
        mvc.perform(put("/api/v1/profile/me/experiences/{id}", experiencia).header(HttpHeaders.AUTHORIZATION, outra)
                        .contentType(MediaType.APPLICATION_JSON).content("{\"role\":\"Alteração de outra conta\"}"))
                .andExpect(status().isNotFound());
        mvc.perform(get("/api/v1/profile/me/experiences").header(HttpHeaders.AUTHORIZATION, outra))
                .andExpect(status().isOk()).andExpect(jsonPath("$.items").isEmpty());
        mvc.perform(get("/api/v1/profile/me/skills").header(HttpHeaders.AUTHORIZATION, outra))
                .andExpect(status().isOk()).andExpect(jsonPath("$.items").isEmpty());

        mvc.perform(get("/api/v1/profile/me").header(HttpHeaders.AUTHORIZATION, titular))
                .andExpect(status().isOk()).andExpect(jsonPath("$.name").value("Titular teste"));
        mvc.perform(get("/api/v1/profile/me/experiences").header(HttpHeaders.AUTHORIZATION, titular))
                .andExpect(status().isOk()).andExpect(jsonPath("$.items[0].role").value("Experiência da titular"));
        mvc.perform(get("/api/v1/profile/me/skills").header(HttpHeaders.AUTHORIZATION, titular))
                .andExpect(status().isOk()).andExpect(jsonPath("$.items[0].id").value(competencia.intValue()));
    }

    @Test
    void isolaMetasPorUsuariaEAtualizaProgresso() throws Exception {
        cadastrar("goal-owner@example.test", "Pessoa da Meta");
        cadastrar("goal-other@example.test", "Outra Pessoa");
        String owner = autenticar("goal-owner@example.test");
        String other = autenticar("goal-other@example.test");

        var created = mvc.perform(post("/api/v1/goals").header(HttpHeaders.AUTHORIZATION, owner)
                        .contentType(MediaType.APPLICATION_JSON).content("""
                                {"title":"Aprender uma competência"}
                                """))
                .andExpect(status().isCreated())
                .andReturn();
        long goalId = json.readTree(created.getResponse().getContentAsByteArray()).get("id").asLong();

        mvc.perform(get("/api/v1/goals/{id}", goalId).header(HttpHeaders.AUTHORIZATION, other))
                .andExpect(status().isNotFound());
        mvc.perform(patch("/api/v1/goals/{id}", goalId).header(HttpHeaders.AUTHORIZATION, other)
                        .contentType(MediaType.APPLICATION_JSON).content("{\"title\":\"Alteração\"}"))
                .andExpect(status().isNotFound());
        mvc.perform(patch("/api/v1/goals/{id}", goalId).header(HttpHeaders.AUTHORIZATION, owner)
                        .contentType(MediaType.APPLICATION_JSON).content("{\"title\":\"Meta atualizada\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.title").value("Meta atualizada"));

        var completion = post("/api/v1/goals/{id}/completion", goalId).header(HttpHeaders.AUTHORIZATION, owner);
        JsonNode first = json.readTree(mvc.perform(completion).andExpect(status().isOk())
                .andReturn().getResponse().getContentAsByteArray()).get("completedAt");
        JsonNode second = json.readTree(mvc.perform(completion).andExpect(status().isOk())
                .andReturn().getResponse().getContentAsByteArray()).get("completedAt");
        assertThat(first.isNull()).isFalse();
        assertThat(second).isEqualTo(first);

        mvc.perform(get("/api/v1/goals/progress").header(HttpHeaders.AUTHORIZATION, owner))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.percent").value(100));
        mvc.perform(get("/api/v1/goals/progress").header(HttpHeaders.AUTHORIZATION, other))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.total").value(0));
    }

    @Test
    void expoeSomenteEstadoDeSaudeESemDetalhes() throws Exception {
        mvc.perform(get("/actuator/health"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("UP"))
                .andExpect(jsonPath("$.components").doesNotExist())
                .andExpect(jsonPath("$.details").doesNotExist());
        cadastrar("actuator@example.test", "Auditoria local");
        mvc.perform(get("/actuator/env").header(HttpHeaders.AUTHORIZATION, autenticar("actuator@example.test")))
                .andExpect(status().isNotFound());
    }

    @Test
    void naoAutorizaOrigemExternaNemCredencialViaCookie() throws Exception {
        mvc.perform(options("/api/v1/profile/me")
                        .header(HttpHeaders.ORIGIN, "https://externo.example.test")
                        .header(HttpHeaders.ACCESS_CONTROL_REQUEST_METHOD, "PUT")
                        .header(HttpHeaders.ACCESS_CONTROL_REQUEST_HEADERS, "authorization"))
                .andExpect(status().is4xxClientError())
                .andExpect(header().doesNotExist(HttpHeaders.ACCESS_CONTROL_ALLOW_ORIGIN));

        cadastrar("cookie@example.test", "Auditoria local");
        String token = autenticar("cookie@example.test").substring("Bearer ".length());
        mvc.perform(get("/api/v1/profile/me").cookie(new Cookie("accessToken", token)))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void omiteValoresPessoaisDosDetalhesDoErroNoDriverJdbc() throws Exception {
        String email = "registro-privado@example.test";
        cadastrar(email, "Auditoria local");
        assertThatThrownBy(() -> jdbc.update("""
                INSERT INTO user_accounts (email, password_hash)
                SELECT email, password_hash FROM user_accounts WHERE email = ?
                """, email))
                .hasRootCauseInstanceOf(PSQLException.class)
                .satisfies(erro -> assertThat(erro.getCause().getMessage()).doesNotContain(email));
    }

    @Test
    void sugereCompetenciasDoPdfESalvaApenasAsConfirmadas() throws Exception {
        cadastrar("resume@example.test", "Perfil Currículo");
        String owner = autenticar("resume@example.test");
        Long skill = jdbc.queryForObject("INSERT INTO skills (name) VALUES ('Planilhas Fictícias') RETURNING id", Long.class);
        jdbc.update("INSERT INTO skill_synonyms (skill_id, name) VALUES (?, 'FolhaCalculoFicticia')", skill);
        byte[] pdf;
        try (var document = new PDDocument(); var output = new ByteArrayOutputStream()) {
            var page = new PDPage();
            document.addPage(page);
            try (var stream = new PDPageContentStream(document, page)) {
                stream.beginText();
                stream.setFont(new PDType1Font(Standard14Fonts.FontName.HELVETICA), 12);
                stream.newLineAtOffset(72, 720);
                stream.showText("Experiencia com FolhaCalculoFicticia");
                stream.endText();
            }
            document.save(output);
            pdf = output.toByteArray();
        }

        mvc.perform(multipart("/api/v1/resumes/analyze")
                        .file(new MockMultipartFile("file", "curriculo.PDF", "application/octet-stream", pdf))
                        .header(HttpHeaders.AUTHORIZATION, owner))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.skills[0].name").value("Planilhas Fictícias"))
                .andExpect(jsonPath("$.text").doesNotExist());
        mvc.perform(multipart("/api/v1/resumes/analyze")
                        .file(new MockMultipartFile("file", "curriculo.txt", "application/pdf", pdf))
                        .header(HttpHeaders.AUTHORIZATION, owner))
                .andExpect(status().isUnprocessableContent());
        mvc.perform(multipart("/api/v1/resumes/analyze")
                        .file(new MockMultipartFile("file", "curriculo.pdf", "application/pdf",
                                "%PDF-1.7".getBytes(StandardCharsets.US_ASCII)))
                        .header(HttpHeaders.AUTHORIZATION, owner))
                .andExpect(status().isUnprocessableContent())
                .andExpect(jsonPath("$.trace").doesNotExist());
        mvc.perform(multipart("/api/v1/resumes/analyze")
                        .file(new MockMultipartFile("file", "curriculo.pdf", "application/pdf", new byte[2 * 1024 * 1024 + 1]))
                        .header(HttpHeaders.AUTHORIZATION, owner))
                .andExpect(status().isContentTooLarge());
        mvc.perform(get("/api/v1/profile/me/skills").header(HttpHeaders.AUTHORIZATION, owner))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.skillIds").isEmpty());
        mvc.perform(put("/api/v1/profile/me/skills").header(HttpHeaders.AUTHORIZATION, owner)
                        .contentType(MediaType.APPLICATION_JSON).content("{\"skillIds\":[" + skill + "]}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.skillIds[0]").value(skill.intValue()))
                .andExpect(jsonPath("$.items[0].name").value("Planilhas Fictícias"));
        mvc.perform(get("/api/v1/profile/me/skills").header(HttpHeaders.AUTHORIZATION, owner))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.items[0].name").value("Planilhas Fictícias"));
        mvc.perform(get("/api/v1/catalog/skills").param("q", "  FOLHACALCULOFICTICIA  ").header(HttpHeaders.AUTHORIZATION, owner))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.items[0].name").value("Planilhas Fictícias"))
                .andExpect(jsonPath("$.items.length()").value(1));
        mvc.perform(get("/api/v1/catalog/skills").param("q", "%").header(HttpHeaders.AUTHORIZATION, owner))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.items").isEmpty());
    }

    @Test
    void limitaEnviosPorContaMesmoComArquivosInvalidosEReabreAJanela() throws Exception {
        cadastrar("limite-curriculo@example.test", "Conta com limite");
        cadastrar("limite-outra@example.test", "Outra conta");
        String token = autenticar("limite-curriculo@example.test");
        var arquivo = new MockMultipartFile("file", "invalido.pdf", "application/pdf", new byte[1]);
        for (int tentativa = 0; tentativa < 5; tentativa++) {
            mvc.perform(multipart("/api/v1/resumes/analyze").file(arquivo).header(HttpHeaders.AUTHORIZATION, token))
                    .andExpect(status().isUnprocessableContent());
        }
        mvc.perform(multipart("/api/v1/resumes/analyze").file(arquivo).header(HttpHeaders.AUTHORIZATION, token))
                .andExpect(status().isTooManyRequests()).andExpect(header().string(HttpHeaders.RETRY_AFTER, "60"));
        mvc.perform(multipart("/api/v1/resumes/analyze").file(arquivo)
                        .header(HttpHeaders.AUTHORIZATION, autenticar("limite-outra@example.test")))
                .andExpect(status().isUnprocessableContent());
        jdbc.update("""
                UPDATE resume_upload_limits SET window_end = CURRENT_TIMESTAMP - interval '1 second'
                WHERE user_id = (SELECT id FROM user_accounts WHERE email = 'limite-curriculo@example.test')
                """);
        mvc.perform(multipart("/api/v1/resumes/analyze").file(arquivo).header(HttpHeaders.AUTHORIZATION, token))
                .andExpect(status().isUnprocessableContent());
    }

    @Test
    void cadastraExperienciaManualEInformaFonteVagasIndisponivel() throws Exception {
        cadastrar("manual@example.test", "Experiências");
        String owner = autenticar("manual@example.test");

        mvc.perform(post("/api/v1/profile/me/experiences").header(HttpHeaders.AUTHORIZATION, owner)
                        .contentType(MediaType.APPLICATION_JSON).content("""
                                {"role":"Trabalho voluntário","startedOn":"2025-01-01"}
                                """))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.role").value("Trabalho voluntário"));
        mvc.perform(get("/api/v1/profile/me/experiences").header(HttpHeaders.AUTHORIZATION, owner))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.items[0].role").value("Trabalho voluntário"));
        mvc.perform(get("/api/v1/opportunities").param("location", "São Paulo").header(HttpHeaders.AUTHORIZATION, owner))
                .andExpect(status().isServiceUnavailable());
    }

    @Test
    void exibePreviaComLacunasECursosAssociados() throws Exception {
        cadastrar("plan-preview@example.test", "Conta Plano");
        String owner = autenticar("plan-preview@example.test");
        Long area = jdbc.queryForObject("SELECT id FROM career_areas WHERE name = 'Educação'", Long.class);
        Long profession = jdbc.queryForObject("""
                SELECT id FROM professions WHERE career_area_id = ? AND name = 'Revisora de Textos'
                """, Long.class, area);
        List<Long> skillsDaProfissao = jdbc.queryForList("""
                SELECT skill_id FROM profession_skills WHERE profession_id = ? ORDER BY skill_id
                """, Long.class, profession);
        Long existing = skillsDaProfissao.get(0);
        Long missing = skillsDaProfissao.get(1);
        Long course = jdbc.queryForObject("""
                INSERT INTO courses (title, institution, description, access_url, duration_minutes, is_free, certificate_type)
                VALUES ('Curso de teste', 'Instituição de teste', 'Dados de teste', 'https://example.test/course', 125, true, 'PAGO')
                RETURNING id
                """, Long.class);
        jdbc.update("INSERT INTO course_skills (course_id, skill_id) VALUES (?, ?)", course, missing);
        Long unknown = jdbc.queryForObject("""
                INSERT INTO courses (title, institution, description, access_url)
                VALUES ('Gratuidade pendente', 'Instituição de teste', 'Dados de teste', 'https://example.test/unknown')
                RETURNING id
                """, Long.class);
        jdbc.update("INSERT INTO course_skills (course_id, skill_id) VALUES (?, ?)", unknown, missing);

        mvc.perform(put("/api/v1/profile/me").header(HttpHeaders.AUTHORIZATION, owner)
                        .contentType(MediaType.APPLICATION_JSON).content("""
                                {"name":"Conta Plano","desiredCareerAreaId":%s,"desiredProfessionId":%s,"weeklyLearningHours":2}
                                """.formatted(area, profession)))
                .andExpect(status().isOk());
        mvc.perform(put("/api/v1/profile/me/skills").header(HttpHeaders.AUTHORIZATION, owner)
                        .contentType(MediaType.APPLICATION_JSON).content("{\"skillIds\":[" + existing + "]}"))
                .andExpect(status().isOk());

        mvc.perform(get("/api/v1/plans/preview").header(HttpHeaders.AUTHORIZATION, owner))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.existingSkills.length()").value(1))
                .andExpect(jsonPath("$.missingSkills.length()").value(4))
                .andExpect(jsonPath("$.courses[?(@.title=='Curso de teste')].certificateType").value("PAGO"))
                .andExpect(jsonPath("$.courses[?(@.title=='Gratuidade pendente')]").isEmpty());
        mvc.perform(get("/api/v1/courses").param("skillId", missing.toString()).header(HttpHeaders.AUTHORIZATION, owner))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.items[?(@.title=='Curso de teste')].free").value(true))
                .andExpect(jsonPath("$.items[?(@.title=='Curso de teste')].certificateType").value("PAGO"));

        mvc.perform(post("/api/v1/plans/preview/estimate").header(HttpHeaders.AUTHORIZATION, owner)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"courseIds\":[%s,%s]}".formatted(course, course)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalMinutes").value(125))
                .andExpect(jsonPath("$.estimatedWeeks").value(2));
        mvc.perform(post("/api/v1/plans/preview/estimate").header(HttpHeaders.AUTHORIZATION, owner)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"courseIds\":[%s]}".formatted(unknown)))
                .andExpect(status().isBadRequest());
    }

    @Test
    void consultaCatalogoAprovadoEConcluiApenasMetaDoProprioPlano() throws Exception {
        String email = "plan-goal@example.test";
        cadastrar(email, "Conta Meta de Plano");
        cadastrar("plan-goal-other@example.test", "Outra Conta");
        String owner = autenticar(email);
        String other = autenticar("plan-goal-other@example.test");
        Long area = jdbc.queryForObject("SELECT id FROM career_areas WHERE name = 'Educação'", Long.class);
        Long profession = jdbc.queryForObject("SELECT id FROM professions WHERE name = 'Professora'", Long.class);
        Long user = jdbc.queryForObject("SELECT id FROM user_accounts WHERE email = ?", Long.class, email);
        Long plan = jdbc.queryForObject("""
                INSERT INTO development_plans (user_id, profession_id, created_at) VALUES (?, ?, now()) RETURNING id
                """, Long.class, user, profession);
        Long goal = jdbc.queryForObject("""
                INSERT INTO goals (user_id, development_plan_id, title) VALUES (?, ?, 'Meta fictícia') RETURNING id
                """, Long.class, user, plan);
        Long skill = jdbc.queryForObject("INSERT INTO skills (name) VALUES ('Competência fictícia de plano') RETURNING id", Long.class);
        jdbc.update("INSERT INTO profession_skills (profession_id, skill_id) VALUES (?, ?)", profession, skill);

        mvc.perform(get("/api/v1/catalog/areas/{id}/professions", area).header(HttpHeaders.AUTHORIZATION, owner))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.items.length()").value(10));
        mvc.perform(post("/api/v1/goals/{id}/completion", goal).header(HttpHeaders.AUTHORIZATION, other))
                .andExpect(status().isNotFound());
        mvc.perform(post("/api/v1/goals/{id}/completion", goal).header(HttpHeaders.AUTHORIZATION, owner))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.developmentPlanId").value(plan))
                .andExpect(jsonPath("$.completedAt").exists());
        mvc.perform(get("/api/v1/goals/progress").header(HttpHeaders.AUTHORIZATION, owner))
                .andExpect(status().isOk()).andExpect(jsonPath("$.percent").value(100));
        mvc.perform(get("/api/v1/goals/progress").header(HttpHeaders.AUTHORIZATION, other))
                .andExpect(status().isOk()).andExpect(jsonPath("$.percent").value(0));
        String perfil = """
                {"name":"Perfil fictício","desiredCareerAreaId":%s,"desiredProfessionId":%s}
                """.formatted(area, profession);
        for (String token : List.of(owner, other)) {
            mvc.perform(put("/api/v1/profile/me").header(HttpHeaders.AUTHORIZATION, token)
                            .contentType(MediaType.APPLICATION_JSON).content(perfil))
                    .andExpect(status().isOk());
        }
        mvc.perform(get("/api/v1/plans/preview").header(HttpHeaders.AUTHORIZATION, owner))
                .andExpect(status().isOk()).andExpect(jsonPath("$.goals[0].id").value(goal))
                .andExpect(jsonPath("$.goals[0].completedAt").exists());
        mvc.perform(get("/api/v1/plans/preview").header(HttpHeaders.AUTHORIZATION, other))
                .andExpect(status().isOk()).andExpect(jsonPath("$.goals.length()").value(0));
    }

    @Test
    void geraPlanoComMetasIdempotentesParaQualquerProfissaoEAtualizaProgresso() throws Exception {
        cadastrar("plan-generate@example.test", "Conta Geração");
        cadastrar("plan-generate-other@example.test", "Outra Conta Geração");
        String owner = autenticar("plan-generate@example.test");
        String other = autenticar("plan-generate-other@example.test");
        Long profissao = jdbc.queryForObject("SELECT id FROM professions WHERE name = 'Professora'", Long.class);
        Long areaDaPrimeira = jdbc.queryForObject("SELECT career_area_id FROM professions WHERE id = ?", Long.class, profissao);
        Long confirmada = jdbc.queryForObject("""
                SELECT skill_id FROM profession_skills WHERE profession_id = ? ORDER BY skill_id LIMIT 1
                """, Long.class, profissao);
        mvc.perform(put("/api/v1/profile/me").header(HttpHeaders.AUTHORIZATION, owner)
                        .contentType(MediaType.APPLICATION_JSON).content("""
                                {"name":"Conta Geração","desiredCareerAreaId":%s,"desiredProfessionId":%s,"weeklyLearningHours":3}
                                """.formatted(areaDaPrimeira, profissao)))
                .andExpect(status().isOk());
        mvc.perform(put("/api/v1/profile/me/skills").header(HttpHeaders.AUTHORIZATION, owner)
                        .contentType(MediaType.APPLICATION_JSON).content("{\"skillIds\":[" + confirmada + "]}"))
                .andExpect(status().isOk());
        mvc.perform(post("/api/v1/plans")).andExpect(status().isUnauthorized());

        for (int tentativa = 0; tentativa < 2; tentativa++) {
            mvc.perform(post("/api/v1/plans").header(HttpHeaders.AUTHORIZATION, owner))
                    .andExpect(status().isOk())
                    .andExpect(jsonPath("$.existingSkills.length()").value(1))
                    .andExpect(jsonPath("$.missingSkills.length()").value(4))
                    .andExpect(jsonPath("$.goals.length()").value(4));
        }
        assertThat(jdbc.queryForObject("SELECT count(*) FROM development_plans WHERE user_id = (SELECT id FROM user_accounts WHERE email = 'plan-generate@example.test')", Long.class)).isEqualTo(1L);
        mvc.perform(post("/api/v1/plans").header(HttpHeaders.AUTHORIZATION, other))
                .andExpect(status().isConflict());

        var corpo = mvc.perform(post("/api/v1/goals").header(HttpHeaders.AUTHORIZATION, owner)
                        .contentType(MediaType.APPLICATION_JSON).content("{\"title\":\"Meta personalizada fictícia\"}"))
                .andExpect(status().isCreated()).andReturn().getResponse().getContentAsByteArray();
        mvc.perform(get("/api/v1/goals/progress").header(HttpHeaders.AUTHORIZATION, owner))
                .andExpect(jsonPath("$.total").value(5)).andExpect(jsonPath("$.completed").value(0));
        var metas = json.readTree(mvc.perform(get("/api/v1/plans/preview").header(HttpHeaders.AUTHORIZATION, owner))
                .andReturn().getResponse().getContentAsByteArray()).get("goals");
        long metaDoPlano = metas.get(0).get("id").asLong();
        mvc.perform(post("/api/v1/goals/{id}/completion", metaDoPlano).header(HttpHeaders.AUTHORIZATION, owner))
                .andExpect(status().isOk());
        mvc.perform(get("/api/v1/goals/progress").header(HttpHeaders.AUTHORIZATION, owner))
                .andExpect(jsonPath("$.completed").value(1)).andExpect(jsonPath("$.percent").value(20));
        mvc.perform(get("/api/v1/goals/progress").header(HttpHeaders.AUTHORIZATION, other))
                .andExpect(jsonPath("$.total").value(0));
        assertThat(json.readTree(corpo).get("title").asString()).isEqualTo("Meta personalizada fictícia");
    }

    @Test
    void filtraCursosCombinadosEOrdenaRecomendacoesComDiversidadeECertificado() throws Exception {
        cadastrar("filtros-cursos@example.test", "Conta Filtros");
        String token = autenticar("filtros-cursos@example.test");
        Long area = jdbc.queryForObject("SELECT id FROM career_areas WHERE name = 'Tecnologia da Informação'", Long.class);
        Long profissao = jdbc.queryForObject("SELECT id FROM professions WHERE name = 'Desenvolvedora Full Stack'", Long.class);
        Long gitId = jdbc.queryForObject("SELECT id FROM skills WHERE name = 'Git'", Long.class);
        // Insere uma oferta encerrada fictícia vinculada a Git para validar availableOnly e exclusão nas recomendações.
        jdbc.update("""
                INSERT INTO courses (title, institution, description, access_url, duration_minutes, is_free, certificate_type, enrollment_deadline)
                VALUES ('Curso Encerrado Teste', 'Udemy', 'Oferta encerrada fictícia', 'https://example.test/encerrado-git', 60, true, 'NAO_OFERECE', DATE '2025-01-01')
                """);
        Long encerradoId = jdbc.queryForObject("SELECT id FROM courses WHERE access_url = 'https://example.test/encerrado-git'", Long.class);
        jdbc.update("INSERT INTO course_skills (course_id, skill_id) VALUES (?, ?)", encerradoId, gitId);

        var instJson = json.readTree(mvc.perform(get("/api/v1/courses/institutions").header(HttpHeaders.AUTHORIZATION, token))
                .andExpect(status().isOk()).andReturn().getResponse().getContentAsByteArray()).get("items");
        var instituicoes = new java.util.ArrayList<String>();
        instJson.forEach(item -> instituicoes.add(item.asString()));
        assertThat(instituicoes).contains("EV.G", "Fundação Bradesco", "IFRS", "Santander Open Academy", "Sebrae", "Udemy");
        mvc.perform(get("/api/v1/courses")
                        .param("skillId", gitId.toString())
                        .param("institution", "Fundação Bradesco")
                        .param("freeCertificate", "true")
                        .header(HttpHeaders.AUTHORIZATION, token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.items.length()").value(1))
                .andExpect(jsonPath("$.items[0].institution").value("Fundação Bradesco"))
                .andExpect(jsonPath("$.items[0].certificateType").value("GRATUITO"))
                .andExpect(jsonPath("$.items[0].language").value("pt-BR"))
                .andExpect(jsonPath("$.items[0].lastVerifiedAt").value("2026-12-22"));
        mvc.perform(get("/api/v1/courses")
                        .param("skillId", gitId.toString())
                        .param("institution", "Udemy")
                        .param("availableOnly", "false")
                        .header(HttpHeaders.AUTHORIZATION, token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.items[?(@.title=='Curso Encerrado Teste')].enrollmentOpen").value(false))
                .andExpect(jsonPath("$.items[?(@.title=='Git para iniciantes')].certificateType").value("NAO_OFERECE"));

        mvc.perform(put("/api/v1/profile/me").header(HttpHeaders.AUTHORIZATION, token)
                        .contentType(MediaType.APPLICATION_JSON).content("""
                                {"name":"Conta Filtros","desiredCareerAreaId":%s,"desiredProfessionId":%s}
                                """.formatted(area, profissao)))
                .andExpect(status().isOk());
        var previa = json.readTree(mvc.perform(get("/api/v1/plans/preview").header(HttpHeaders.AUTHORIZATION, token))
                .andExpect(status().isOk()).andReturn().getResponse().getContentAsByteArray());
        var cursosGit = new java.util.ArrayList<JsonNode>();
        previa.get("courses").forEach(c -> {
            if (c.get("skillId").asLong() == gitId) {
                cursosGit.add(c);
            }
        });
        // Oferta encerrada não é recomendada; certificado gratuito (Fundação Bradesco) vem antes de NAO_OFERECE (Udemy), sem excluir Udemy.
        assertThat(cursosGit).extracting(c -> c.get("title").asString()).doesNotContain("Curso Encerrado Teste");
        assertThat(cursosGit.get(0).get("certificateType").asString()).isEqualTo("GRATUITO");
        assertThat(cursosGit).anyMatch(c -> "Udemy".equals(c.get("institution").asString())
                && "NAO_OFERECE".equals(c.get("certificateType").asString()));
        jdbc.update("DELETE FROM course_skills WHERE course_id = ?", encerradoId);
        jdbc.update("DELETE FROM courses WHERE id = ?", encerradoId);
    }

    @Test
    void geraOpenApiApenasComAutenticacao() throws Exception {
        cadastrar("openapi@example.test", "Perfil documentação");
        mvc.perform(get("/v3/api-docs")).andExpect(status().isUnauthorized());
        mvc.perform(get("/v3/api-docs").header(HttpHeaders.AUTHORIZATION, autenticar("openapi@example.test")))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.paths['/api/v1/status'].get").exists())
                .andExpect(jsonPath("$.paths['/api/v1/auth/register'].post").exists())
                .andExpect(jsonPath("$.paths['/actuator/health']").doesNotExist());
    }

    private void cadastrar(String email, String name) throws Exception {
        mvc.perform(post("/api/v1/auth/register").contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"name":"%s","email":"%s","password":"%s"}
                                """.formatted(name, email, PASSWORD)))
                .andExpect(status().isAccepted())
                .andExpect(jsonPath("$.password").doesNotExist());
    }

    private String autenticar(String email) throws Exception {
        var response = mvc.perform(post("/api/v1/auth/login").contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"email":"%s","password":"%s"}
                                """.formatted(email, PASSWORD)))
                .andExpect(status().isOk())
                .andExpect(header().string(HttpHeaders.CACHE_CONTROL, "no-store"))
                .andReturn().getResponse();
        return "Bearer " + json.readTree(response.getContentAsByteArray()).get("accessToken").asString();
    }
}
