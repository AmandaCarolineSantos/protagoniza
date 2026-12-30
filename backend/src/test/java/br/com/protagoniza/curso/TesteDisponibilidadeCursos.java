package br.com.protagoniza.curso;

import java.time.Clock;
import java.time.Instant;
import java.time.LocalDate;
import java.time.ZoneId;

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
import org.springframework.transaction.annotation.Transactional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@Import(ConfiguracaoPostgresDeTeste.class)
class TesteDisponibilidadeCursos {

    private static final ZoneId FUSO_SP = ZoneId.of("America/Sao_Paulo");

    @Autowired
    private RepositorioCatalogoCursos repositorio;

    @Autowired
    private JdbcClient jdbc;

    @Autowired
    private MockMvc mvc;

    @Test
    void respeitaMeiaNoiteNoFusoDeSaoPauloParaUltimoDiaEExpiracao() {
        // 2027-01-01T02:59:59Z equivale a 2026-12-31 23:59:59 em America/Sao_Paulo (ultimo dia ainda aberto)
        var ultimoSegundoDoDia = new DisponibilidadeCursos(
                Clock.fixed(Instant.parse("2027-01-01T02:59:59Z"), FUSO_SP));
        assertThat(ultimoSegundoDoDia.hoje()).isEqualTo(LocalDate.of(2026, 12, 31));

        // 2027-01-01T03:00:00Z equivale a 2027-01-01 00:00:00 em America/Sao_Paulo (prazo 31/12/2026 encerrado)
        var viradaMeiaNoiteSp = new DisponibilidadeCursos(
                Clock.fixed(Instant.parse("2027-01-01T03:00:00Z"), FUSO_SP));
        assertThat(viradaMeiaNoiteSp.hoje()).isEqualTo(LocalDate.of(2027, 1, 1));
    }

    @Test
    @Transactional
    void filtraOfertasPorPrazoFusoSpContagensDinamicasEInstituicoesAbertas() {
        Long skillId = jdbc.sql("INSERT INTO skills (name) VALUES ('Competencia Disponibilidade Teste') RETURNING id")
                .query(Long.class).single();

        Long semPrazoId = inserirCurso("Curso Continuo Teste", "Instituicao Continua", null, "GRATUITO", skillId);
        Long prazoFuturoId = inserirCurso("Curso Futuro Teste", "Instituicao Futura", LocalDate.of(2027, 6, 30), "PAGO", skillId);
        Long ultimoDiaId = inserirCurso("Curso Ultimo Dia Teste", "Instituicao Temporaria", LocalDate.of(2026, 12, 31), "GRATUITO", skillId);

        LocalDate dia31 = LocalDate.of(2026, 12, 31);
        LocalDate dia01 = LocalDate.of(2027, 1, 1);

        // No ultimo dia (31/12/2026): todas as 3 ofertas aparecem abertas
        var abertosDia31 = repositorio.listar(skillId, null, false, true, 0, dia31);
        assertThat(abertosDia31).extracting(ControladorCatalogoCursos.ResumoCurso::id)
                .containsExactlyInAnyOrder(semPrazoId, prazoFuturoId, ultimoDiaId);
        assertThat(abertosDia31).allMatch(ControladorCatalogoCursos.ResumoCurso::enrollmentOpen);
        assertThat(repositorio.contar(skillId, null, false, true, dia31)).isEqualTo(3);
        assertThat(repositorio.listarInstituicoes(true, dia31))
                .contains("Instituicao Continua", "Instituicao Futura", "Instituicao Temporaria");

        // Em 01/01/2027: oferta de 31/12/2026 e sua instituicao exclusiva saem de availableOnly=true
        var abertosDia01 = repositorio.listar(skillId, null, false, true, 0, dia01);
        assertThat(abertosDia01).extracting(ControladorCatalogoCursos.ResumoCurso::id)
                .containsExactlyInAnyOrder(semPrazoId, prazoFuturoId);
        assertThat(repositorio.contar(skillId, null, false, true, dia01)).isEqualTo(2);
        assertThat(repositorio.listarInstituicoes(true, dia01))
                .contains("Instituicao Continua", "Instituicao Futura")
                .doesNotContain("Instituicao Temporaria");

        // Filtros combinados (skillId + freeCertificate=true + availableOnly=true) em 01/01/2027: apenas o continuo gratuito
        assertThat(repositorio.contar(skillId, null, true, true, dia01)).isEqualTo(1);
        var combinado = repositorio.listar(skillId, "Instituicao Continua", true, true, 0, dia01);
        assertThat(combinado).hasSize(1);
        assertThat(combinado.getFirst().id()).isEqualTo(semPrazoId);

        // Com availableOnly=false: curso encerrado continua preservado no banco e visivel com enrollmentOpen=false
        assertThat(repositorio.contar(skillId, null, false, false, dia01)).isEqualTo(3);
        var todosDia01 = repositorio.listar(skillId, null, false, false, 0, dia01);
        assertThat(todosDia01).filteredOn(c -> c.id() == ultimoDiaId)
                .singleElement()
                .extracting(ControladorCatalogoCursos.ResumoCurso::enrollmentOpen)
                .isEqualTo(false);
        assertThat(repositorio.listarInstituicoes(false, dia01)).contains("Instituicao Temporaria");
    }

    @Test
    void preservaMetasSinalizaOfertaEncerradaERecomendaAlternativaDisponivelNoPlano() throws Exception {
        Long areaId = jdbc.sql("SELECT id FROM career_areas ORDER BY id LIMIT 1").query(Long.class).single();
        String sufixo = String.valueOf(System.nanoTime());
        Long profId = jdbc.sql("INSERT INTO professions (career_area_id, name) VALUES (:area, :nome) RETURNING id")
                .param("area", areaId).param("nome", "Profissao Teste Expiracao " + sufixo).query(Long.class).single();
        Long skillComAlternativa = jdbc.sql("INSERT INTO skills (name) VALUES (:nome) RETURNING id")
                .param("nome", "Skill Com Alternativa Aberta " + sufixo).query(Long.class).single();
        Long skillSoEncerrada = jdbc.sql("INSERT INTO skills (name) VALUES (:nome) RETURNING id")
                .param("nome", "Skill So Oferta Encerrada " + sufixo).query(Long.class).single();
        jdbc.sql("INSERT INTO profession_skills (profession_id, skill_id) VALUES (:p, :s)")
                .param("p", profId).param("s", skillComAlternativa).update();
        jdbc.sql("INSERT INTO profession_skills (profession_id, skill_id) VALUES (:p, :s)")
                .param("p", profId).param("s", skillSoEncerrada).update();

        LocalDate ontem = LocalDate.now(FUSO_SP).minusDays(1);
        Long encerradaA = inserirCurso("Oferta Antiga Encerrada A " + sufixo, "Inst Encerrada", ontem, "GRATUITO", skillComAlternativa);
        Long alternativaId = inserirCurso("Oferta Alternativa Aberta A " + sufixo, "Inst Aberta", null, "GRATUITO", skillComAlternativa);
        Long encerradaB = inserirCurso("Unica Oferta Encerrada B " + sufixo, "Inst Encerrada", ontem, "GRATUITO", skillSoEncerrada);

        String email = "plano-expiracao-" + sufixo + "@example.test";
        String senha = "SenhaTestePlano12!";
        try {
            mvc.perform(post("/api/v1/auth/register").contentType(MediaType.APPLICATION_JSON)
                            .content("{\"name\":\"Usuaria Plano\",\"email\":\"%s\",\"password\":\"%s\"}".formatted(email, senha)))
                    .andExpect(status().isAccepted());
            String loginBody = mvc.perform(post("/api/v1/auth/login").contentType(MediaType.APPLICATION_JSON)
                            .content("{\"email\":\"%s\",\"password\":\"%s\"}".formatted(email, senha)))
                    .andExpect(status().isOk())
                    .andReturn().getResponse().getContentAsString();
            String token = "Bearer " + loginBody.split("\"accessToken\":\"")[1].split("\"")[0];

            mvc.perform(put("/api/v1/profile/me").header(HttpHeaders.AUTHORIZATION, token)
                            .contentType(MediaType.APPLICATION_JSON)
                            .content("{\"name\":\"Usuaria Plano\",\"employmentSituation\":\"FIRST_JOB\",\"desiredCareerAreaId\":%d,\"desiredProfessionId\":%d,\"weeklyLearningHours\":4}"
                                    .formatted(areaId, profId)))
                    .andExpect(status().isOk());

            // Gera metas (deve criar para ambas as competencias, mesmo a sem oferta aberta)
            mvc.perform(post("/api/v1/plans").header(HttpHeaders.AUTHORIZATION, token))
                    .andExpect(status().isOk())
                    .andExpect(jsonPath("$.goals.length()").value(2))
                    .andExpect(jsonPath("$.courses.length()").value(1))
                    .andExpect(jsonPath("$.courses[0].id").value(alternativaId))
                    .andExpect(jsonPath("$.skillsWithExpiredOffers.length()").value(2));

            // GET /api/v1/courses retorna total dinamico > 0 e respeita availableOnly=true por padrao
            mvc.perform(get("/api/v1/courses").header(HttpHeaders.AUTHORIZATION, token)
                            .param("skillId", String.valueOf(skillComAlternativa)))
                    .andExpect(status().isOk())
                    .andExpect(jsonPath("$.total").value(1))
                    .andExpect(jsonPath("$.items[0].id").value(alternativaId));
        } finally {
            jdbc.sql("DELETE FROM user_accounts WHERE email = :email").param("email", email).update();
            jdbc.sql("DELETE FROM course_skills WHERE course_id IN (:c1, :c2, :c3)")
                    .param("c1", encerradaA).param("c2", alternativaId).param("c3", encerradaB).update();
            jdbc.sql("DELETE FROM courses WHERE id IN (:c1, :c2, :c3)")
                    .param("c1", encerradaA).param("c2", alternativaId).param("c3", encerradaB).update();
            jdbc.sql("DELETE FROM profession_skills WHERE profession_id = :p").param("p", profId).update();
            jdbc.sql("DELETE FROM professions WHERE id = :p").param("p", profId).update();
            jdbc.sql("DELETE FROM skills WHERE id IN (:s1, :s2)")
                    .param("s1", skillComAlternativa).param("s2", skillSoEncerrada).update();
        }
    }

    private Long inserirCurso(String titulo, String instituicao, LocalDate prazo, String certificado, Long skillId) {
        Long courseId = jdbc.sql("""
                INSERT INTO courses (title, institution, description, duration_minutes, access_url, is_free, certificate_type, enrollment_deadline)
                VALUES (:titulo, :inst, 'Descricao teste', 120, 'https://example.org/curso', true, :cert, :prazo)
                RETURNING id
                """)
                .param("titulo", titulo)
                .param("inst", instituicao)
                .param("cert", certificado)
                .param("prazo", prazo)
                .query(Long.class).single();
        jdbc.sql("INSERT INTO course_skills (course_id, skill_id) VALUES (:c, :s)")
                .param("c", courseId).param("s", skillId).update();
        return courseId;
    }
}
