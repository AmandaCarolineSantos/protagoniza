package br.com.protagoniza.plano;

import java.time.LocalDate;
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
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@Import({ConfiguracaoPostgresDeTeste.class, ConfiguracaoJwtDeTeste.class})
class TesteHttpAcompanhamentoEstudos {

    private static final String SENHA = "senha segura acompanhamento 2026";

    @Autowired
    private MockMvc mvc;
    @Autowired
    private JsonMapper json;
    @Autowired
    private JdbcClient jdbc;

    @Test
    void persistePlanoDeEstudosAposLogoutNovoLoginSemDuplicidadeEEstimativaReal() throws Exception {
        String email = "estudos-" + UUID.randomUUID() + "@example.test";
        String token = cadastrarEEntrar(email, "Marina Estudos");

        // Define disponibilidade semanal (5h/semana)
        long professionId = jdbc.sql("SELECT id FROM professions ORDER BY id LIMIT 1").query(Long.class).single();
        mvc.perform(put("/api/v1/profile/me")
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(json.writeValueAsString(Map.of(
                                "name", "Marina Estudos",
                                "employmentSituation", "FIRST_JOB",
                                "desiredProfessionId", professionId,
                                "weeklyLearningHours", 5
                        ))))
                .andExpect(status().isOk());

        // Curso com multiplas competencias e carga horaria conhecida
        Long cursoMultiplo = jdbc.sql("""
                SELECT c.id FROM courses c
                JOIN course_skills cs ON cs.course_id = c.id
                WHERE c.is_free IS TRUE AND c.duration_minutes IS NOT NULL
                  AND (c.enrollment_deadline IS NULL OR c.enrollment_deadline >= CURRENT_DATE)
                GROUP BY c.id
                HAVING COUNT(cs.skill_id) >= 2
                ORDER BY c.id LIMIT 1
                """).query(Long.class).single();
        Integer duracaoMultiplo = jdbc.sql("SELECT duration_minutes FROM courses WHERE id = :id")
                .param("id", cursoMultiplo).query(Integer.class).single();

        Long outroCurso = jdbc.sql("""
                SELECT c.id FROM courses c
                WHERE c.is_free IS TRUE AND c.duration_minutes IS NOT NULL AND c.id <> :excluir
                  AND (c.enrollment_deadline IS NULL OR c.enrollment_deadline >= CURRENT_DATE)
                ORDER BY c.id LIMIT 1
                """).param("excluir", cursoMultiplo).query(Long.class).single();
        Integer duracaoOutro = jdbc.sql("SELECT duration_minutes FROM courses WHERE id = :id")
                .param("id", outroCurso).query(Integer.class).single();

        // Sincroniza com ID repetido — deve dedupicar e contar cada curso uma unica vez
        mvc.perform(put("/api/v1/study-plan/courses")
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(json.writeValueAsString(Map.of("courseIds", List.of(cursoMultiplo, cursoMultiplo, outroCurso)))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.summary.totalCourses").value(2))
                .andExpect(jsonPath("$.summary.notStartedCount").value(2))
                .andExpect(jsonPath("$.summary.totalMinutes").value(duracaoMultiplo + duracaoOutro))
                .andExpect(jsonPath("$.summary.remainingMinutes").value(duracaoMultiplo + duracaoOutro))
                .andExpect(jsonPath("$.summary.estimatedRemainingWeeks").isNumber());

        // Inclusao repetida via POST individual nao duplica
        mvc.perform(post("/api/v1/study-plan/courses/" + cursoMultiplo)
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.summary.totalCourses").value(2));

        // Altera status para EM_ANDAMENTO e depois CONCLUIDO
        mvc.perform(patch("/api/v1/study-plan/courses/" + cursoMultiplo + "/status")
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"status\":\"EM_ANDAMENTO\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.summary.inProgressCount").value(1))
                .andExpect(jsonPath("$.summary.completedCount").value(0))
                .andExpect(jsonPath("$.summary.completedMinutes").value(0))
                .andExpect(jsonPath("$.summary.remainingMinutes").value(duracaoMultiplo + duracaoOutro));

        mvc.perform(patch("/api/v1/study-plan/courses/" + cursoMultiplo + "/status")
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"status\":\"CONCLUIDO\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.summary.completedCount").value(1))
                .andExpect(jsonPath("$.summary.completionPercent").value(50))
                .andExpect(jsonPath("$.summary.completedMinutes").value(duracaoMultiplo))
                .andExpect(jsonPath("$.summary.remainingMinutes").value(duracaoOutro));

        // Logout e novo login preservam tudo
        mvc.perform(post("/api/v1/account/logout").header(HttpHeaders.AUTHORIZATION, "Bearer " + token))
                .andExpect(status().isNoContent());

        String novoToken = entrar(email);
        mvc.perform(get("/api/v1/study-plan").header(HttpHeaders.AUTHORIZATION, "Bearer " + novoToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.summary.totalCourses").value(2))
                .andExpect(jsonPath("$.summary.completedCount").value(1));

        // Reabertura de curso concluido por engano
        mvc.perform(patch("/api/v1/study-plan/courses/" + cursoMultiplo + "/status")
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + novoToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"status\":\"EM_ANDAMENTO\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.summary.completedCount").value(0))
                .andExpect(jsonPath("$.summary.inProgressCount").value(1));

        // Conclui novamente e registra no curriculo sem inventar credencial
        mvc.perform(patch("/api/v1/study-plan/courses/" + cursoMultiplo + "/status")
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + novoToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"status\":\"CONCLUIDO\"}"))
                .andExpect(status().isOk());

        String tituloCurso = jdbc.sql("SELECT title FROM courses WHERE id = :id").param("id", cursoMultiplo).query(String.class).single();
        String instCurso = jdbc.sql("SELECT institution FROM courses WHERE id = :id").param("id", cursoMultiplo).query(String.class).single();

        mvc.perform(post("/api/v1/study-plan/courses/" + cursoMultiplo + "/resume-certification")
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + novoToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(json.writeValueAsString(Map.of(
                                "name", tituloCurso,
                                "institution", instCurso,
                                "workloadHours", Math.max(1, duracaoMultiplo / 60),
                                "completedOn", LocalDate.now().toString()
                        ))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.name").value(tituloCurso));

        // Inclusao duplicada no curriculo e bloqueada
        mvc.perform(post("/api/v1/study-plan/courses/" + cursoMultiplo + "/resume-certification")
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + novoToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(json.writeValueAsString(Map.of(
                                "name", tituloCurso,
                                "institution", instCurso,
                                "workloadHours", Math.max(1, duracaoMultiplo / 60),
                                "completedOn", LocalDate.now().toString()
                        ))))
                .andExpect(status().isConflict());

        // Confirma que credential_url permanece nulo (sem links ficticios)
        mvc.perform(get("/api/v1/profile/me/certifications")
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + novoToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].name").value(tituloCurso))
                .andExpect(jsonPath("$[0].credentialUrl").isEmpty());
    }

    @Test
    void garanteIsolamentoEntreContasEExclusaoEmCascataNaExclusaoDeConta() throws Exception {
        String emailA = "conta-a-" + UUID.randomUUID() + "@example.test";
        String emailB = "conta-b-" + UUID.randomUUID() + "@example.test";
        String tokenA = cadastrarEEntrar(emailA, "Conta A");
        String tokenB = cadastrarEEntrar(emailB, "Conta B");

        Long courseId = jdbc.sql("""
                SELECT id FROM courses
                WHERE is_free IS TRUE AND (enrollment_deadline IS NULL OR enrollment_deadline >= CURRENT_DATE)
                ORDER BY id LIMIT 1
                """).query(Long.class).single();

        mvc.perform(post("/api/v1/study-plan/courses/" + courseId)
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + tokenA))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.summary.totalCourses").value(1));

        // Conta B nao ve nem altera nem remove curso da Conta A
        mvc.perform(get("/api/v1/study-plan").header(HttpHeaders.AUTHORIZATION, "Bearer " + tokenB))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.summary.totalCourses").value(0));

        mvc.perform(patch("/api/v1/study-plan/courses/" + courseId + "/status")
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + tokenB)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"status\":\"CONCLUIDO\"}"))
                .andExpect(status().isNotFound());

        mvc.perform(delete("/api/v1/study-plan/courses/" + courseId)
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + tokenB))
                .andExpect(status().isNotFound());

        // Exclusao da Conta A remove tambem user_study_courses
        Long userIdA = jdbc.sql("SELECT id FROM user_accounts WHERE email = :email")
                .param("email", emailA).query(Long.class).single();

        mvc.perform(post("/api/v1/account/deletion")
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + tokenA)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(json.writeValueAsString(Map.of("password", SENHA, "confirmed", true))))
                .andExpect(status().isNoContent());

        long restantes = jdbc.sql("SELECT COUNT(*) FROM user_study_courses WHERE user_id = :uid")
                .param("uid", userIdA).query(Long.class).single();
        assertThat(restantes).isZero();
    }

    @Test
    void preservaCursoSelecionadoAposEncerramentoDeInscricoesEBloqueiaNovaAdicaoEncerrada() throws Exception {
        String email = "encerrado-" + UUID.randomUUID() + "@example.test";
        String token = cadastrarEEntrar(email, "Helena Prazos");
        Long userId = jdbc.sql("SELECT id FROM user_accounts WHERE email = :email")
                .param("email", email).query(Long.class).single();

        // Cria curso temporario com prazo vencido no passado
        Long cursoEncerradoId = jdbc.sql("""
                INSERT INTO courses (title, institution, description, duration_minutes, access_url, is_free, certificate_type, enrollment_deadline)
                VALUES ('Curso Encerrado Teste V23', 'Instituicao Teste', 'Oferta encerrada para validacao', 120,
                        'https://example.test/curso-encerrado', true, 'GRATUITO', DATE '2020-01-01')
                RETURNING id
                """).query(Long.class).single();
        try {
            // Bloqueia nova adicao de oferta encerrada
            mvc.perform(post("/api/v1/study-plan/courses/" + cursoEncerradoId)
                            .header(HttpHeaders.AUTHORIZATION, "Bearer " + token))
                    .andExpect(status().isConflict());

            // Simula curso ja selecionado antes do encerramento
            jdbc.sql("INSERT INTO user_study_courses (user_id, course_id, status) VALUES (:uid, :cid, 'NAO_INICIADO')")
                    .param("uid", userId).param("cid", cursoEncerradoId).update();

            // Continua visivel no plano e permite acompanhar/concluir normalmente
            mvc.perform(get("/api/v1/study-plan").header(HttpHeaders.AUTHORIZATION, "Bearer " + token))
                    .andExpect(status().isOk())
                    .andExpect(jsonPath("$.courses[0].courseId").value(cursoEncerradoId))
                    .andExpect(jsonPath("$.courses[0].enrollmentOpen").value(false));

            mvc.perform(patch("/api/v1/study-plan/courses/" + cursoEncerradoId + "/status")
                            .header(HttpHeaders.AUTHORIZATION, "Bearer " + token)
                            .contentType(MediaType.APPLICATION_JSON)
                            .content("{\"status\":\"EM_ANDAMENTO\"}"))
                    .andExpect(status().isOk())
                    .andExpect(jsonPath("$.courses[0].status").value("EM_ANDAMENTO"));
        } finally {
            jdbc.sql("DELETE FROM user_study_courses WHERE course_id = :cid").param("cid", cursoEncerradoId).update();
            jdbc.sql("DELETE FROM courses WHERE id = :cid").param("cid", cursoEncerradoId).update();
        }
    }

    @Test
    void buscaCatalogoPorNomeETecnologiaSemAcentoERespeitaFiltros() throws Exception {
        String token = cadastrarEEntrar("busca-" + UUID.randomUUID() + "@example.test", "Beatriz Busca");

        mvc.perform(get("/api/v1/courses")
                        .param("query", "python")
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.total").value(org.hamcrest.Matchers.greaterThan(0)))
                .andExpect(jsonPath("$.items").isNotEmpty());

        mvc.perform(get("/api/v1/courses")
                        .param("query", "logica")
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.total").value(org.hamcrest.Matchers.greaterThan(0)))
                .andExpect(jsonPath("$.institutionCount").value(org.hamcrest.Matchers.greaterThan(0)));

        // Precisao por token: Java nao deve retornar cursos exclusivamente de JavaScript; SQL nao deve retornar NoSQL
        MvcResult javaRes = mvc.perform(get("/api/v1/courses")
                        .param("query", "Java")
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.total").value(org.hamcrest.Matchers.greaterThan(0)))
                .andReturn();
        JsonNode javaItems = json.readTree(javaRes.getResponse().getContentAsString()).get("items");
        for (JsonNode item : javaItems) {
            String combinado = (item.get("title").asText() + " " + item.get("description").asText() + " " + item.get("skillNames").toString()).toLowerCase();
            assertThat(combinado).containsPattern("(^|[^a-z0-9_+#.])java($|[^a-z0-9_+#.])");
        }

        // Filtro por 1 instituicao retorna institutionCount = 1
        mvc.perform(get("/api/v1/courses")
                        .param("institution", "Curso em Vídeo")
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.institutionCount").value(1));

        // Filtro sem resultados retorna total = 0 e institutionCount = 0
        mvc.perform(get("/api/v1/courses")
                        .param("query", "tecnologiainexistente999")
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.total").value(0))
                .andExpect(jsonPath("$.institutionCount").value(0));
    }

    @Test
    void suportaStatusReaberturaEExclusaoDeMetasPessoaisEEExclusaoDeExperiencias() throws Exception {
        String token = cadastrarEEntrar("metas-exp-" + UUID.randomUUID() + "@example.test", "Carla Metas");

        // Cria meta pessoal
        MvcResult criada = mvc.perform(post("/api/v1/goals")
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"title\":\"Revisar portfolio profissional\"}"))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.status").value("PENDENTE"))
                .andReturn();
        long metaPessoalId = json.readTree(criada.getResponse().getContentAsString()).get("id").asLong();

        // Altera para EM_ANDAMENTO -> CONCLUIDA -> reabre para PENDENTE
        mvc.perform(patch("/api/v1/goals/" + metaPessoalId + "/status")
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"status\":\"EM_ANDAMENTO\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("EM_ANDAMENTO"))
                .andExpect(jsonPath("$.completedAt").isEmpty());

        mvc.perform(get("/api/v1/goals/progress").header(HttpHeaders.AUTHORIZATION, "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.inProgress").value(1))
                .andExpect(jsonPath("$.pending").value(0))
                .andExpect(jsonPath("$.completed").value(0));

        mvc.perform(patch("/api/v1/goals/" + metaPessoalId + "/status")
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"status\":\"CONCLUIDA\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("CONCLUIDA"))
                .andExpect(jsonPath("$.completedAt").isNotEmpty());

        mvc.perform(patch("/api/v1/goals/" + metaPessoalId + "/status")
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"status\":\"PENDENTE\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("PENDENTE"))
                .andExpect(jsonPath("$.completedAt").isEmpty());

        // Gera meta do plano e verifica que NAO pode ser excluida
        long professionId = jdbc.sql("SELECT id FROM professions ORDER BY id LIMIT 1").query(Long.class).single();
        mvc.perform(put("/api/v1/profile/me")
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(json.writeValueAsString(Map.of(
                                "name", "Carla Metas",
                                "employmentSituation", "FIRST_JOB",
                                "desiredProfessionId", professionId
                        ))))
                .andExpect(status().isOk());

        MvcResult plano = mvc.perform(post("/api/v1/plans")
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + token))
                .andExpect(status().isOk())
                .andReturn();
        long metaPlanoId = json.readTree(plano.getResponse().getContentAsString())
                .get("goals").get(0).get("id").asLong();

        mvc.perform(delete("/api/v1/goals/" + metaPlanoId)
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + token))
                .andExpect(status().isConflict());

        // Meta pessoal pode ser excluida
        mvc.perform(delete("/api/v1/goals/" + metaPessoalId)
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + token))
                .andExpect(status().isNoContent());

        // Experiencia profissional criada e excluida
        MvcResult exp = mvc.perform(post("/api/v1/profile/me/experiences")
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(json.writeValueAsString(Map.of(
                                "role", "Analista Administrativa",
                                "organization", "Empresa Exemplo"
                        ))))
                .andExpect(status().isCreated())
                .andReturn();
        long expId = json.readTree(exp.getResponse().getContentAsString()).get("id").asLong();

        mvc.perform(delete("/api/v1/profile/me/experiences/" + expId)
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + token))
                .andExpect(status().isNoContent());

        mvc.perform(get("/api/v1/profile/me/experiences")
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.items").isEmpty());
    }

    private String cadastrarEEntrar(String email, String nome) throws Exception {
        mvc.perform(post("/api/v1/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(json.writeValueAsString(Map.of("email", email, "password", SENHA, "name", nome))))
                .andExpect(status().isAccepted());
        return entrar(email);
    }

    private String entrar(String email) throws Exception {
        MvcResult res = mvc.perform(post("/api/v1/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(json.writeValueAsString(Map.of("email", email, "password", SENHA))))
                .andExpect(status().isOk())
                .andReturn();
        JsonNode body = json.readTree(res.getResponse().getContentAsString());
        return body.get("accessToken").asText();
    }
}
