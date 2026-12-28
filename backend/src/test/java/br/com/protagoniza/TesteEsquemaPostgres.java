package br.com.protagoniza;

import javax.sql.DataSource;

import org.flywaydb.core.Flyway;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.context.annotation.Import;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.transaction.annotation.Propagation;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

@SpringBootTest
@Import(ConfiguracaoPostgresDeTeste.class)
@Transactional
class TesteEsquemaPostgres {

    @Autowired
    private JdbcTemplate jdbc;

    @Autowired
    private DataSource fonteDados;

    @Test
    @Transactional(propagation = Propagation.NOT_SUPPORTED)
    void atualizaBancoDaV10EliminandoSomenteAIdadeDoPerfil() {
        String esquema = "privacidade_v10_teste";
        Flyway.configure().dataSource(fonteDados).schemas(esquema).target("10").load().migrate();
        jdbc.update("INSERT INTO privacidade_v10_teste.user_accounts (email, password_hash) VALUES ('migracao@example.test', 'hash-de-teste')");
        jdbc.update("""
                INSERT INTO privacidade_v10_teste.professional_profiles (user_id, name, age, months_away)
                SELECT id, 'Pessoa fictícia', 45, 0 FROM privacidade_v10_teste.user_accounts
                """);

        Flyway.configure().dataSource(fonteDados).schemas(esquema).load().migrate();

        assertThat(jdbc.queryForMap("SELECT name, months_away FROM privacidade_v10_teste.professional_profiles"))
                .containsEntry("name", "Pessoa fictícia").containsEntry("months_away", 0);
        assertThat(jdbc.queryForObject("""
                SELECT count(*) FROM information_schema.columns
                WHERE table_schema = ? AND table_name = 'professional_profiles' AND column_name = 'age'
                """, Long.class, esquema)).isZero();
        assertThat(jdbc.queryForMap("""
                SELECT (SELECT count(*) FROM privacidade_v10_teste.professions) AS profissoes,
                       (SELECT count(*) FROM privacidade_v10_teste.skills) AS competencias,
                       (SELECT count(*) FROM privacidade_v10_teste.guidance_questions) AS perguntas,
                       (SELECT count(*) FROM privacidade_v10_teste.courses) AS cursos
                """)).containsEntry("profissoes", 80L).containsEntry("competencias", 200L)
                .containsEntry("perguntas", 24L).containsEntry("cursos", 220L);
    }

    @Test
    void aplicaMigracaoInicialComFlyway() {
        Integer appliedMigrations = jdbc.queryForObject("""
                SELECT count(*) FROM flyway_schema_history WHERE version = '1' AND success
                """, Integer.class);

        assertThat(appliedMigrations).isEqualTo(1);
    }

    @Test
    void definePrazoNasOfertasIfrs2026BESantanderPreservandoCursosContinuos() {
        assertThat(jdbc.queryForObject("""
                SELECT count(*) FROM courses WHERE institution = 'IFRS' AND description LIKE '%Turma 2026B%'
                    AND enrollment_deadline = DATE '2026-12-31'
                """, Long.class)).isEqualTo(28L);
        assertThat(jdbc.queryForObject("""
                SELECT count(*) FROM courses WHERE institution = 'Santander Open Academy'
                    AND enrollment_deadline IS NOT NULL
                """, Long.class)).isEqualTo(20L);
        assertThat(jdbc.queryForObject("SELECT count(*) FROM courses WHERE enrollment_deadline IS NOT NULL", Long.class))
                .isEqualTo(48L);
        assertThat(jdbc.queryForObject("SELECT count(*) FROM courses WHERE enrollment_deadline IS NULL", Long.class))
                .isEqualTo(172L);
    }

    @Test
    void carregaOitoAreasAprovadasComDezProfissoesCada() {
        var contagem = jdbc.queryForList("""
                SELECT count(p.id) FROM career_areas a
                LEFT JOIN professions p ON p.career_area_id = a.id GROUP BY a.id
                """, Long.class);
        assertThat(contagem).hasSize(8).allMatch(total -> total == 10);
        assertThat(jdbc.queryForList("SELECT name FROM career_areas", String.class)).containsExactlyInAnyOrder(
                "Tecnologia da Informação", "Administração e Gestão", "Financeiro e Contabilidade",
                "Recursos Humanos", "Comercial e Atendimento", "Marketing e Comunicação",
                "Logística e Operações", "Educação");
    }

    @Test
    void carregaCatalogoDefinitivoV9ComQuantitativosIntegros() {
        assertThat(jdbc.queryForObject("SELECT count(*) FROM skills", Long.class)).isEqualTo(200L);
        assertThat(jdbc.queryForObject("SELECT count(*) FROM profession_skills", Long.class)).isEqualTo(400L);
        var porProfissao = jdbc.queryForList("""
                SELECT count(ps.skill_id) FROM professions p
                LEFT JOIN profession_skills ps ON ps.profession_id = p.id GROUP BY p.id
                """, Long.class);
        assertThat(porProfissao).hasSize(80).allMatch(total -> total == 5L);
        assertThat(jdbc.queryForObject("SELECT count(*) FROM guidance_questions WHERE active", Long.class)).isEqualTo(24L);
        assertThat(jdbc.queryForObject("""
                SELECT count(*) FROM guidance_options o
                JOIN guidance_questions q ON q.id = o.question_id WHERE q.active
                """, Long.class)).isEqualTo(96L);
        assertThat(jdbc.queryForObject("SELECT count(*) FROM guidance_option_weights", Long.class)).isEqualTo(192L);
        assertThat(jdbc.queryForObject("SELECT count(DISTINCT institution) FROM courses WHERE is_free IS TRUE", Long.class)).isEqualTo(7L);
        assertThat(jdbc.queryForObject("SELECT count(*) FROM courses WHERE is_free IS TRUE", Long.class)).isEqualTo(220L);
        assertThat(jdbc.queryForObject("SELECT count(*) FROM course_skills", Long.class)).isEqualTo(593L);
        assertThat(jdbc.queryForObject("SELECT count(DISTINCT skill_id) FROM course_skills", Long.class)).isEqualTo(182L);
        assertThat(jdbc.queryForObject("""
                SELECT count(*) FROM skills s
                WHERE NOT EXISTS (SELECT 1 FROM course_skills cs WHERE cs.skill_id = s.id)
                """, Long.class)).isEqualTo(18L);
        // Metadados V13/V14/V20: 71 cursos anteriores mantêm language/last_verified_at nulos; 79 da V14 têm 2026-12-22; 70 da V20 têm 2026-12-28.
        assertThat(jdbc.queryForObject("SELECT count(*) FROM courses WHERE language IS NULL AND last_verified_at IS NULL", Long.class)).isEqualTo(71L);
        assertThat(jdbc.queryForObject("SELECT count(*) FROM courses WHERE language = 'pt-BR' AND last_verified_at = DATE '2026-12-22'", Long.class)).isEqualTo(79L);
        assertThat(jdbc.queryForObject("SELECT count(*) FROM courses WHERE language = 'pt-BR' AND last_verified_at = DATE '2026-12-28'", Long.class)).isEqualTo(70L);
        // Cobertura após o encerramento das 28 ofertas IFRS 2026B em 31/12/2026:
        assertThat(jdbc.queryForObject("""
                SELECT count(DISTINCT cs.skill_id) FROM course_skills cs
                JOIN courses c ON c.id = cs.course_id
                WHERE c.is_free IS TRUE AND (c.enrollment_deadline IS NULL OR c.enrollment_deadline >= DATE '2027-01-01')
                """, Long.class)).isEqualTo(167L);
    }

    @Test
    void aceitaPerfilDePrimeiroEmpregoSemExperienciaOuProfissaoDesejada() {
        Long userId = inserirUsuaria("first-job@example.test");

        jdbc.update("""
                INSERT INTO professional_profiles (user_id, name, employment_situation)
                VALUES (?, 'Perfil de teste', 'FIRST_JOB')
                """, userId);

        Integer profiles = jdbc.queryForObject("""
                SELECT count(*) FROM professional_profiles
                WHERE user_id = ? AND desired_profession_id IS NULL
                """, Integer.class, userId);

        assertThat(profiles).isEqualTo(1);
    }

    @Test
    void impedeAssociarMesmaCompetenciaDuasVezes() {
        Long professionId = inserirProfissao();
        Long skillId = jdbc.queryForObject("""
                INSERT INTO skills (name) VALUES ('Competência de teste') RETURNING id
                """, Long.class);
        String link = "INSERT INTO profession_skills (profession_id, skill_id) VALUES (?, ?)";
        jdbc.update(link, professionId, skillId);

        assertThatThrownBy(() -> jdbc.update(link, professionId, skillId))
                .isInstanceOf(DataIntegrityViolationException.class);
    }

    @Test
    void impedeMetaDeReferenciarPlanoDeOutraUsuaria() {
        Long planOwner = inserirUsuaria("owner@example.test");
        Long otherUser = inserirUsuaria("other@example.test");
        Long planId = jdbc.queryForObject("""
                INSERT INTO development_plans (user_id, profession_id, created_at)
                VALUES (?, ?, CURRENT_TIMESTAMP) RETURNING id
                """, Long.class, planOwner, inserirProfissao());

        assertThatThrownBy(() -> jdbc.update("""
                INSERT INTO goals (user_id, development_plan_id, title) VALUES (?, ?, 'Meta de teste')
                """, otherUser, planId))
                .isInstanceOf(DataIntegrityViolationException.class)
                .hasMessageContaining("goals_plan_owner_fk");
    }

    @Test
    void rejeitaPesoNegativoNoBanco() {
        Long areaId = jdbc.queryForObject("SELECT id FROM career_areas ORDER BY id LIMIT 1", Long.class);
        Long opcaoId = inserirOpcaoDeTeste("teste-peso-neg");
        jdbc.update("INSERT INTO guidance_option_weights (option_id, career_area_id, points) VALUES (?, ?, 3)",
                opcaoId, areaId);
        assertThatThrownBy(() -> jdbc.update(
                "UPDATE guidance_option_weights SET points = -1 WHERE option_id = ? AND career_area_id = ?",
                opcaoId, areaId))
                .isInstanceOf(DataIntegrityViolationException.class);
    }

    @Test
    void rejeitaPesoSuperiorATresNoBanco() {
        Long areaId = jdbc.queryForObject("SELECT id FROM career_areas ORDER BY id LIMIT 1", Long.class);
        Long opcaoId = inserirOpcaoDeTeste("teste-peso-sup");
        assertThatThrownBy(() -> jdbc.update(
                "INSERT INTO guidance_option_weights (option_id, career_area_id, points) VALUES (?, ?, 4)",
                opcaoId, areaId))
                .isInstanceOf(DataIntegrityViolationException.class);
    }

    private Long inserirOpcaoDeTeste(String codigo) {
        Long perguntaId = jdbc.queryForObject("""
                INSERT INTO guidance_questions (code, prompt, display_order, active)
                VALUES (?, 'Pergunta fictícia', 1, false) RETURNING id
                """, Long.class, codigo);
        return jdbc.queryForObject("""
                INSERT INTO guidance_options (question_id, code, label, display_order)
                VALUES (?, 'a', 'Alternativa fictícia', 1) RETURNING id
                """, Long.class, perguntaId);
    }

    @Test
    void validaClassificacoesDeCertificadoEPreservaPadraoNaoInformado() {
        for (String tipo : new String[]{"GRATUITO", "PAGO", "NAO_OFERECE", "NAO_INFORMADO"}) {
            Long id = jdbc.queryForObject("""
                    INSERT INTO courses (title, institution, description, access_url, duration_minutes, is_free, certificate_type)
                    VALUES (?, 'Instituição teste', 'Descrição', ?, 60, true, ?) RETURNING id
                    """, Long.class, "Curso " + tipo, "https://example.test/" + tipo.toLowerCase(), tipo);
            assertThat(id).isPositive();
        }
        String padrao = jdbc.queryForObject("""
                INSERT INTO courses (title, institution, description, access_url, is_free)
                VALUES ('Curso legado', 'Instituição teste', 'Descrição', 'https://example.test/legado', true)
                RETURNING certificate_type
                """, String.class);
        assertThat(padrao).isEqualTo("NAO_INFORMADO");
        assertThatThrownBy(() -> jdbc.update("""
                INSERT INTO courses (title, institution, description, access_url, duration_minutes, is_free, certificate_type)
                VALUES ('Inválido', 'Instituição teste', 'Descrição', 'https://example.test/inv', 60, true, 'OUTRO')
                """))
                .isInstanceOf(DataIntegrityViolationException.class);
    }

    private Long inserirUsuaria(String email) {
        return jdbc.queryForObject("""
                INSERT INTO user_accounts (email, password_hash) VALUES (?, 'test-fixture') RETURNING id
                """, Long.class, email);
    }

    private Long inserirProfissao() {
        Long areaId = jdbc.queryForObject("""
                INSERT INTO career_areas (name) VALUES ('Área de teste') RETURNING id
                """, Long.class);
        return jdbc.queryForObject("""
                INSERT INTO professions (career_area_id, name) VALUES (?, 'Profissão de teste') RETURNING id
                """, Long.class, areaId);
    }
}
