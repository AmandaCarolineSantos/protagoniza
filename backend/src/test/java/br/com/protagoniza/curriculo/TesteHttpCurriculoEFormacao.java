package br.com.protagoniza.curriculo;

import java.io.ByteArrayOutputStream;
import java.time.LocalDate;
import java.util.List;
import java.util.Map;
import java.util.UUID;

import br.com.protagoniza.ConfiguracaoJwtDeTeste;
import br.com.protagoniza.ConfiguracaoPostgresDeTeste;
import org.apache.pdfbox.Loader;
import org.apache.pdfbox.pdmodel.PDDocument;
import org.apache.pdfbox.pdmodel.PDPage;
import org.apache.pdfbox.pdmodel.PDPageContentStream;
import org.apache.pdfbox.pdmodel.font.PDType1Font;
import org.apache.pdfbox.pdmodel.font.Standard14Fonts;
import org.apache.pdfbox.text.PDFTextStripper;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.context.annotation.Import;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.json.JsonMapper;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.multipart;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@Import({ConfiguracaoPostgresDeTeste.class, ConfiguracaoJwtDeTeste.class})
class TesteHttpCurriculoEFormacao {

    private static final String SENHA = "senha segura de curriculo 2026";

    @Autowired
    private MockMvc mvc;
    @Autowired
    private JsonMapper json;
    @Autowired
    private JdbcClient jdbc;

    @Test
    void migrationsV17EV19Consolidam574SinonimosEPreservamCatalogoAprovado() throws Exception {
        long areas = jdbc.sql("SELECT COUNT(*) FROM career_areas").query(Long.class).single();
        long professions = jdbc.sql("SELECT COUNT(*) FROM professions").query(Long.class).single();
        long skills = jdbc.sql("SELECT COUNT(*) FROM skills").query(Long.class).single();
        long synonyms = jdbc.sql("SELECT COUNT(*) FROM skill_synonyms").query(Long.class).single();
        long covered = jdbc.sql("SELECT COUNT(DISTINCT skill_id) FROM skill_synonyms").query(Long.class).single();
        long cursos = jdbc.sql("SELECT COUNT(*) FROM courses").query(Long.class).single();
        long links = jdbc.sql("SELECT COUNT(*) FROM profession_skills").query(Long.class).single();
        long ambiguosV17 = jdbc.sql("SELECT COUNT(*) FROM skill_synonyms WHERE lower(name) IN ('clt', 'linkedin', 'compras', 'vendas')")
                .query(Long.class).single();
        long removidosV19 = jdbc.sql("""
                SELECT COUNT(*) FROM skill_synonyms ss JOIN skills s ON s.id = ss.skill_id
                WHERE (s.name, ss.name) IN (
                    ('Gestão Administrativa', 'Apoio Administrativo'),
                    ('Git', 'GitHub'),
                    ('Redes Sociais', 'Instagram'),
                    ('Redes Sociais', 'TikTok'),
                    ('Técnicas de Vendas', 'Sales'),
                    ('Informática Básica', 'Informática'),
                    ('Gestão Logística', 'Logística'),
                    ('Segurança da Informação', 'LGPD'),
                    ('Análise de Dados', 'Analista de Dados'),
                    ('Gestão de Agendas', 'Secretariado'),
                    ('Rotinas Comerciais', 'Assistente Comercial')
                )
                """).query(Long.class).single();
        long apoioRotinas = jdbc.sql("""
                SELECT COUNT(*) FROM skill_synonyms ss JOIN skills s ON s.id = ss.skill_id
                WHERE s.name = 'Rotinas Administrativas' AND ss.name = 'Apoio Administrativo'
                """).query(Long.class).single();

        assertThat(areas).isEqualTo(8);
        assertThat(professions).isEqualTo(80);
        assertThat(skills).isEqualTo(165);
        assertThat(synonyms).isEqualTo(574);
        assertThat(covered).isEqualTo(165);
        assertThat(cursos).isEqualTo(150);
        assertThat(links).isEqualTo(400);
        assertThat(ambiguosV17).isZero();
        assertThat(removidosV19).isZero();
        assertThat(apoioRotinas).isEqualTo(1);

        // Regressao: termos removidos na V19 nao devem disparar falsos positivos na analise de curriculo
        String token = cadastrarEEntrar("regressao-v19-" + UUID.randomUUID() + "@example.test", "Marina Teste");
        byte[] pdf = criarPdfSintetico(List.of(
                "Marina Teste",
                "marina@example.test | github.com/marinateste | instagram.com/marina",
                "Resumo profissional",
                "Formada em Informatica e Logistica, com curso sobre LGPD, Sales e TikTok.",
                "Experiencia profissional",
                "Analista de Dados | Secretariado | Assistente Comercial",
                "03/2023 - Atual",
                "Atividades gerais de apoio administrativo."
        ));
        MvcResult res = mvc.perform(multipart("/api/v1/resumes/analyze")
                        .file(new MockMultipartFile("file", "regressao-v19.pdf", MediaType.APPLICATION_PDF_VALUE, pdf))
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + token))
                .andExpect(status().isOk())
                .andReturn();
        List<String> detectadas = json.readTree(res.getResponse().getContentAsString())
                .get("skills").valueStream().map(n -> n.get("name").asString()).toList();

        assertThat(detectadas).contains("Rotinas Administrativas");
        assertThat(detectadas).doesNotContain(
                "Gestão Administrativa", "Git", "Redes Sociais", "Técnicas de Vendas",
                "Informática Básica", "Gestão Logística", "Segurança da Informação",
                "Análise de Dados", "Gestão de Agendas", "Rotinas Comerciais");
    }

    @Test
    void analisaCurriculoImportaSemDuplicarGerenciaFormacaoExportaPdfEExcluiConta() throws Exception {
        String emailA = "curriculo-a-" + UUID.randomUUID() + "@example.test";
        String emailB = "curriculo-b-" + UUID.randomUUID() + "@example.test";
        String tokenA = cadastrarEEntrar(emailA, "Patrícia Alves");
        String tokenB = cadastrarEEntrar(emailB, "Beatriz Lima");

        byte[] pdfSintetico = criarPdfSintetico(List.of(
                "Patricia Alves",
                "patricia.alves@example.test | (11) 98888-7777 | Campinas - SP",
                "Resumo profissional",
                "Profissional com vivencia em Microsoft Excel e Customer Service.",
                "Experiencia profissional",
                "Assistente Administrativo | Empresa Alpha",
                "03/2022 - 12/2024",
                "Atendimento ao publico, planilhas e relatorios.",
                "Formacao academica",
                "Graduacao em Administracao - Faculdade Exemplo",
                "02/2018 - 12/2021",
                "Idiomas",
                "Ingles - Intermediario"
        ));

        MockMultipartFile arquivo = new MockMultipartFile("file", "curriculo.pdf", MediaType.APPLICATION_PDF_VALUE, pdfSintetico);
        MvcResult analiseRes = mvc.perform(multipart("/api/v1/resumes/analyze")
                        .file(arquivo)
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + tokenA))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.skills").isArray())
                .andExpect(jsonPath("$.experiencias.length()").value(1))
                .andExpect(jsonPath("$.experiencias[0].role").value("Assistente Administrativo"))
                .andExpect(jsonPath("$.experiencias[0].organization").value("Empresa Alpha"))
                .andExpect(jsonPath("$.experiencias[0].possivelDuplicidade").value(false))
                .andReturn();

        JsonNode analiseJson = json.readTree(analiseRes.getResponse().getContentAsString());
        List<String> competencias = analiseJson.get("skills").valueStream().map(n -> n.get("name").asString()).toList();
        // Reconhecidas via sinonimos aprovados da V17 (Microsoft Excel -> Excel, Customer Service -> Atendimento ao Cliente)
        assertThat(competencias).contains("Excel", "Atendimento ao Cliente");

        // Analise isolada nao deve persistir experiencias automaticamente
        mvc.perform(get("/api/v1/profile/me/experiences").header(HttpHeaders.AUTHORIZATION, "Bearer " + tokenA))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.items.length()").value(0));

        // Importacao das experiencias revisadas
        String payloadImport = json.writeValueAsString(Map.of("items", List.of(Map.of(
                "role", "Assistente Administrativo",
                "organization", "Empresa Alpha",
                "startedOn", "2022-03-01",
                "endedOn", "2024-12-01",
                "description", "Atendimento ao público e relatórios."
        ))));
        mvc.perform(post("/api/v1/profile/me/experiences/import")
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + tokenA)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(payloadImport))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.importadas.length()").value(1))
                .andExpect(jsonPath("$.ignoradasPorDuplicidade").value(0));

        // Reimportar o mesmo curriculo nao duplica
        mvc.perform(post("/api/v1/profile/me/experiences/import")
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + tokenA)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(payloadImport))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.importadas.length()").value(0))
                .andExpect(jsonPath("$.ignoradasPorDuplicidade").value(1));

        // Nova analise sinaliza possivel duplicidade para A, mas nao para B
        mvc.perform(multipart("/api/v1/resumes/analyze")
                        .file(new MockMultipartFile("file", "curriculo.pdf", MediaType.APPLICATION_PDF_VALUE, pdfSintetico))
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + tokenA))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.experiencias[0].possivelDuplicidade").value(true));

        mvc.perform(multipart("/api/v1/resumes/analyze")
                        .file(new MockMultipartFile("file", "curriculo.pdf", MediaType.APPLICATION_PDF_VALUE, pdfSintetico))
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + tokenB))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.experiencias[0].possivelDuplicidade").value(false));

        // CRUD de formacao, certificacoes e idiomas + isolamento entre contas
        MvcResult formRes = mvc.perform(post("/api/v1/profile/me/educations")
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + tokenA)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(json.writeValueAsString(Map.of(
                                "institution", "Faculdade Exemplo",
                                "course", "Administração",
                                "level", "GRADUACAO",
                                "status", "CONCLUIDO",
                                "startedOn", "2018-02-01",
                                "endedOn", "2021-12-01"
                        ))))
                .andExpect(status().isCreated())
                .andReturn();
        long formId = json.readTree(formRes.getResponse().getContentAsString()).get("id").asLong();

        mvc.perform(delete("/api/v1/profile/me/educations/" + formId).header(HttpHeaders.AUTHORIZATION, "Bearer " + tokenB))
                .andExpect(status().isNotFound());

        mvc.perform(post("/api/v1/profile/me/certifications")
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + tokenA)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(json.writeValueAsString(Map.of(
                                "name", "Excel Intermediário",
                                "institution", "Fundação Bradesco",
                                "workloadHours", 20,
                                "completedOn", "2024-06-01"
                        ))))
                .andExpect(status().isCreated());

        mvc.perform(post("/api/v1/profile/me/languages")
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + tokenA)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(json.writeValueAsString(Map.of("language", "Inglês", "proficiency", "INTERMEDIARIO"))))
                .andExpect(status().isCreated());

        // Salvar configuracao de Meu Curriculo e exportar PDF
        String configPayload = json.writeValueAsString(Map.ofEntries(
                Map.entry("template", "MODERNO"),
                Map.entry("phone", "(11) 98888-7777"),
                Map.entry("cityState", "Campinas - SP"),
                Map.entry("objective", "Atuar como Assistente Administrativa"),
                Map.entry("summary", "Profissional organizada com experiência em rotinas administrativas."),
                Map.entry("linkedinUrl", "https://linkedin.com/in/patricia"),
                Map.entry("includeEmail", true),
                Map.entry("includePhone", true),
                Map.entry("includeLocation", true),
                Map.entry("includeObjective", true),
                Map.entry("includeSummary", true),
                Map.entry("includeExperiences", true),
                Map.entry("includeEducations", true),
                Map.entry("includeSkills", true),
                Map.entry("includeCertifications", true),
                Map.entry("includeLanguages", true),
                Map.entry("includeLinks", true),
                Map.entry("includeProjects", false)
        ));

        mvc.perform(put("/api/v1/resumes/me/config")
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + tokenA)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(configPayload))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.template").value("MODERNO"));

        MvcResult pdfRes = mvc.perform(post("/api/v1/resumes/export")
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + tokenA)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(configPayload))
                .andExpect(status().isOk())
                .andExpect(content().contentType(MediaType.APPLICATION_PDF))
                .andReturn();

        byte[] pdfExportado = pdfRes.getResponse().getContentAsByteArray();
        try (var doc = Loader.loadPDF(pdfExportado)) {
            String textoPdf = new PDFTextStripper().getText(doc);
            assertThat(textoPdf).contains("Patrícia Alves");
            assertThat(textoPdf).contains("Assistente Administrativo");
            assertThat(textoPdf).contains("Faculdade Exemplo");
            assertThat(textoPdf).contains("Inglês (Intermediário)");
        }

        // Exclusao transacional da conta A remove todos os novos dados pessoais e preserva catalogo
        long profileIdA = jdbc.sql("SELECT p.id FROM professional_profiles p JOIN user_accounts u ON u.id = p.user_id WHERE u.email = :email")
                .param("email", emailA).query(Long.class).single();

        mvc.perform(post("/api/v1/account/deletion")
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + tokenA)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(json.writeValueAsString(Map.of("password", SENHA, "confirmed", true))))
                .andExpect(status().isNoContent());

        assertThat(jdbc.sql("SELECT COUNT(*) FROM academic_educations WHERE profile_id = :id").param("id", profileIdA).query(Long.class).single()).isZero();
        assertThat(jdbc.sql("SELECT COUNT(*) FROM personal_certifications WHERE profile_id = :id").param("id", profileIdA).query(Long.class).single()).isZero();
        assertThat(jdbc.sql("SELECT COUNT(*) FROM user_languages WHERE profile_id = :id").param("id", profileIdA).query(Long.class).single()).isZero();
        assertThat(jdbc.sql("SELECT COUNT(*) FROM resume_configs WHERE profile_id = :id").param("id", profileIdA).query(Long.class).single()).isZero();
        assertThat(jdbc.sql("SELECT COUNT(*) FROM skills").query(Long.class).single()).isEqualTo(165);
    }

    private String cadastrarEEntrar(String email, String nome) throws Exception {
        mvc.perform(post("/api/v1/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(json.writeValueAsString(Map.of("name", nome, "email", email, "password", SENHA))))
                .andExpect(status().isAccepted());
        MvcResult login = mvc.perform(post("/api/v1/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(json.writeValueAsString(Map.of("email", email, "password", SENHA))))
                .andExpect(status().isOk())
                .andReturn();
        return json.readTree(login.getResponse().getContentAsString()).get("accessToken").asString();
    }

    private static byte[] criarPdfSintetico(List<String> linhas) throws Exception {
        try (var doc = new PDDocument(); var out = new ByteArrayOutputStream()) {
            var page = new PDPage();
            doc.addPage(page);
            var font = new PDType1Font(Standard14Fonts.FontName.HELVETICA);
            try (var cs = new PDPageContentStream(doc, page)) {
                cs.beginText();
                cs.setFont(font, 11);
                cs.setLeading(15f);
                cs.newLineAtOffset(50, 750);
                for (String linha : linhas) {
                    cs.showText(linha);
                    cs.newLine();
                }
                cs.endText();
            }
            doc.save(out);
            return out.toByteArray();
        }
    }
}
