package br.com.protagoniza.curriculo;

import java.io.IOException;
import java.net.URI;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Locale;
import java.util.Set;
import java.util.stream.Collectors;

import br.com.protagoniza.catalogo.ConsultasCatalogo.ItemCatalogo;
import br.com.protagoniza.curriculo.GeradorPdfCurriculo.ConteudoCurriculoPdf;
import br.com.protagoniza.curriculo.GeradorPdfCurriculo.ItemCertificacaoPdf;
import br.com.protagoniza.curriculo.GeradorPdfCurriculo.ItemExperienciaPdf;
import br.com.protagoniza.curriculo.GeradorPdfCurriculo.ItemFormacaoPdf;
import br.com.protagoniza.curriculo.GeradorPdfCurriculo.ItemIdiomaPdf;
import br.com.protagoniza.perfil.ControladorFormacaoIdiomas.ResumoCertificacao;
import br.com.protagoniza.perfil.ControladorFormacaoIdiomas.ResumoFormacao;
import br.com.protagoniza.perfil.ControladorFormacaoIdiomas.ResumoIdioma;
import br.com.protagoniza.perfil.ServicoFormacaoIdiomas;
import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
@Transactional(readOnly = true)
public class ServicoMeuCurriculo {

    public enum ModeloCurriculo {
        PROFISSIONAL_ATS,
        MODERNO,
        PRIMEIRO_EMPREGO
    }

    private final JdbcClient jdbc;
    private final ServicoFormacaoIdiomas formacaoIdiomas;

    ServicoMeuCurriculo(JdbcClient jdbc, ServicoFormacaoIdiomas formacaoIdiomas) {
        this.jdbc = jdbc;
        this.formacaoIdiomas = formacaoIdiomas;
    }

    DadosMeuCurriculo consultar(long userId) {
        PerfilBase perfil = carregarPerfilBase(userId);
        ConfiguracaoCurriculo config = carregarConfiguracao(perfil.profileId())
                .orElseGet(() -> ConfiguracaoCurriculo.padrao(perfil.desiredProfessionName()));
        List<ItemExperienciaResumo> experiencias = carregarExperiencias(perfil.profileId());
        List<ItemCatalogo> competencias = carregarCompetencias(userId);
        List<ResumoFormacao> formacoes = formacaoIdiomas.listarFormacoes(userId);
        List<ResumoCertificacao> certificacoes = formacaoIdiomas.listarCertificacoes(userId);
        List<ResumoIdioma> idiomas = formacaoIdiomas.listarIdiomas(userId);

        return new DadosMeuCurriculo(
                perfil.name(),
                perfil.email(),
                perfil.desiredProfessionName(),
                config,
                experiencias,
                competencias,
                formacoes,
                certificacoes,
                idiomas
        );
    }

    @Transactional
    ConfiguracaoCurriculo salvarConfiguracao(long userId, ConfiguracaoCurriculo input) {
        PerfilBase perfil = carregarPerfilBase(userId);
        String linkedin = validarUrlOpcional(input.linkedinUrl());
        String github = validarUrlOpcional(input.githubUrl());
        String portfolio = validarUrlOpcional(input.portfolioUrl());

        jdbc.sql("""
                INSERT INTO resume_configs (
                    profile_id, template, phone, city_state, objective, summary,
                    linkedin_url, github_url, portfolio_url, projects_text,
                    include_email, include_phone, include_location, include_objective, include_summary,
                    include_experiences, include_educations, include_skills, include_certifications,
                    include_languages, include_links, include_projects,
                    selected_experience_ids, selected_skill_ids, updated_at
                ) VALUES (
                    :profileId, :template, :phone, :cityState, :objective, :summary,
                    :linkedinUrl, :githubUrl, :portfolioUrl, :projectsText,
                    :includeEmail, :includePhone, :includeLocation, :includeObjective, :includeSummary,
                    :includeExperiences, :includeEducations, :includeSkills, :includeCertifications,
                    :includeLanguages, :includeLinks, :includeProjects,
                    :selectedExperienceIds, :selectedSkillIds, CURRENT_TIMESTAMP
                )
                ON CONFLICT (profile_id) DO UPDATE SET
                    template = EXCLUDED.template,
                    phone = EXCLUDED.phone,
                    city_state = EXCLUDED.city_state,
                    objective = EXCLUDED.objective,
                    summary = EXCLUDED.summary,
                    linkedin_url = EXCLUDED.linkedin_url,
                    github_url = EXCLUDED.github_url,
                    portfolio_url = EXCLUDED.portfolio_url,
                    projects_text = EXCLUDED.projects_text,
                    include_email = EXCLUDED.include_email,
                    include_phone = EXCLUDED.include_phone,
                    include_location = EXCLUDED.include_location,
                    include_objective = EXCLUDED.include_objective,
                    include_summary = EXCLUDED.include_summary,
                    include_experiences = EXCLUDED.include_experiences,
                    include_educations = EXCLUDED.include_educations,
                    include_skills = EXCLUDED.include_skills,
                    include_certifications = EXCLUDED.include_certifications,
                    include_languages = EXCLUDED.include_languages,
                    include_links = EXCLUDED.include_links,
                    include_projects = EXCLUDED.include_projects,
                    selected_experience_ids = EXCLUDED.selected_experience_ids,
                    selected_skill_ids = EXCLUDED.selected_skill_ids,
                    updated_at = CURRENT_TIMESTAMP
                """)
                .param("profileId", perfil.profileId())
                .param("template", input.template().name())
                .param("phone", limpar(input.phone()))
                .param("cityState", limpar(input.cityState()))
                .param("objective", limpar(input.objective()))
                .param("summary", limpar(input.summary()))
                .param("linkedinUrl", linkedin)
                .param("githubUrl", github)
                .param("portfolioUrl", portfolio)
                .param("projectsText", limpar(input.projectsText()))
                .param("includeEmail", input.includeEmail())
                .param("includePhone", input.includePhone())
                .param("includeLocation", input.includeLocation())
                .param("includeObjective", input.includeObjective())
                .param("includeSummary", input.includeSummary())
                .param("includeExperiences", input.includeExperiences())
                .param("includeEducations", input.includeEducations())
                .param("includeSkills", input.includeSkills())
                .param("includeCertifications", input.includeCertifications())
                .param("includeLanguages", input.includeLanguages())
                .param("includeLinks", input.includeLinks())
                .param("includeProjects", input.includeProjects())
                .param("selectedExperienceIds", serializarIds(input.selectedExperienceIds()))
                .param("selectedSkillIds", serializarIds(input.selectedSkillIds()))
                .update();

        return carregarConfiguracao(perfil.profileId()).orElseThrow();
    }

    byte[] exportarPdf(long userId, ConfiguracaoCurriculo override) {
        DadosMeuCurriculo dados = consultar(userId);
        ConfiguracaoCurriculo cfg = override != null ? override : dados.config();

        List<String> links = new ArrayList<>();
        if (cfg.includeLinks()) {
            adicionarSePreenchido(links, validarUrlOpcional(cfg.linkedinUrl()));
            adicionarSePreenchido(links, validarUrlOpcional(cfg.githubUrl()));
            adicionarSePreenchido(links, validarUrlOpcional(cfg.portfolioUrl()));
        }

        List<ItemExperienciaPdf> experiencias = List.of();
        if (cfg.includeExperiences()) {
            Set<Long> filtroExp = cfg.selectedExperienceIds() == null ? null : new LinkedHashSet<>(cfg.selectedExperienceIds());
            experiencias = dados.experiences().stream()
                    .filter(e -> filtroExp == null || filtroExp.contains(e.id()))
                    .map(e -> new ItemExperienciaPdf(e.role(), e.organization(), e.startedOn(), e.endedOn(), e.description()))
                    .toList();
        }

        List<String> competencias = List.of();
        if (cfg.includeSkills()) {
            Set<Long> filtroSkills = cfg.selectedSkillIds() == null ? null : new LinkedHashSet<>(cfg.selectedSkillIds());
            competencias = dados.skills().stream()
                    .filter(s -> filtroSkills == null || filtroSkills.contains(s.id()))
                    .map(ItemCatalogo::name)
                    .toList();
        }

        List<ItemFormacaoPdf> formacoes = cfg.includeEducations()
                ? dados.educations().stream()
                .map(f -> new ItemFormacaoPdf(f.institution(), f.course(), f.level().name(), f.status().name(), f.startedOn(), f.endedOn()))
                .toList()
                : List.of();

        List<ItemCertificacaoPdf> certificacoes = cfg.includeCertifications()
                ? dados.certifications().stream()
                .map(c -> new ItemCertificacaoPdf(c.name(), c.institution(), c.workloadHours(), c.completedOn(), c.credentialUrl()))
                .toList()
                : List.of();

        List<ItemIdiomaPdf> idiomas = cfg.includeLanguages()
                ? dados.languages().stream()
                .map(l -> new ItemIdiomaPdf(l.language(), l.proficiency().name()))
                .toList()
                : List.of();

        var conteudo = new ConteudoCurriculoPdf(
                cfg.template(),
                dados.name(),
                cfg.includeEmail() ? dados.email() : null,
                cfg.includePhone() ? limpar(cfg.phone()) : null,
                cfg.includeLocation() ? limpar(cfg.cityState()) : null,
                links,
                cfg.includeObjective() ? limpar(cfg.objective()) : null,
                cfg.includeSummary() ? limpar(cfg.summary()) : null,
                experiencias,
                formacoes,
                competencias,
                certificacoes,
                idiomas,
                cfg.includeProjects() ? limpar(cfg.projectsText()) : null
        );
        try {
            return GeradorPdfCurriculo.gerar(conteudo);
        } catch (IOException ex) {
            throw new ResponseStatusException(HttpStatus.INTERNAL_SERVER_ERROR, "Não foi possível gerar o PDF do currículo");
        }
    }

    private PerfilBase carregarPerfilBase(long userId) {
        return jdbc.sql("""
                SELECT p.id AS profile_id, p.name, u.email, prof.name AS profession_name
                FROM professional_profiles p
                JOIN user_accounts u ON u.id = p.user_id
                LEFT JOIN professions prof ON prof.id = p.desired_profession_id
                WHERE p.user_id = :userId
                """).param("userId", userId)
                .query((rs, row) -> new PerfilBase(
                        rs.getLong("profile_id"),
                        rs.getString("name"),
                        rs.getString("email"),
                        rs.getString("profession_name")))
                .optional()
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Perfil não encontrado"));
    }

    private java.util.Optional<ConfiguracaoCurriculo> carregarConfiguracao(long profileId) {
        return jdbc.sql("SELECT * FROM resume_configs WHERE profile_id = :profileId")
                .param("profileId", profileId)
                .query((rs, row) -> new ConfiguracaoCurriculo(
                        ModeloCurriculo.valueOf(rs.getString("template")),
                        rs.getString("phone"),
                        rs.getString("city_state"),
                        rs.getString("objective"),
                        rs.getString("summary"),
                        rs.getString("linkedin_url"),
                        rs.getString("github_url"),
                        rs.getString("portfolio_url"),
                        rs.getString("projects_text"),
                        rs.getBoolean("include_email"),
                        rs.getBoolean("include_phone"),
                        rs.getBoolean("include_location"),
                        rs.getBoolean("include_objective"),
                        rs.getBoolean("include_summary"),
                        rs.getBoolean("include_experiences"),
                        rs.getBoolean("include_educations"),
                        rs.getBoolean("include_skills"),
                        rs.getBoolean("include_certifications"),
                        rs.getBoolean("include_languages"),
                        rs.getBoolean("include_links"),
                        rs.getBoolean("include_projects"),
                        desserializarIds(rs.getString("selected_experience_ids")),
                        desserializarIds(rs.getString("selected_skill_ids"))
                )).optional();
    }

    private List<ItemExperienciaResumo> carregarExperiencias(long profileId) {
        return jdbc.sql("""
                SELECT id, role, organization, started_on, ended_on, description
                FROM professional_experiences
                WHERE profile_id = :profileId
                ORDER BY started_on DESC NULLS LAST, id DESC
                """).param("profileId", profileId)
                .query((rs, row) -> new ItemExperienciaResumo(
                        rs.getLong("id"),
                        rs.getString("role"),
                        rs.getString("organization"),
                        rs.getObject("started_on", LocalDate.class),
                        rs.getObject("ended_on", LocalDate.class),
                        rs.getString("description")))
                .list();
    }

    private List<ItemCatalogo> carregarCompetencias(long userId) {
        return jdbc.sql("""
                SELECT s.id, s.name
                FROM user_skills us
                JOIN skills s ON s.id = us.skill_id
                WHERE us.user_id = :userId
                ORDER BY s.name, s.id
                """).param("userId", userId)
                .query((rs, row) -> new ItemCatalogo(rs.getLong("id"), rs.getString("name")))
                .list();
    }

    private static String limpar(String valor) {
        if (valor == null) {
            return null;
        }
        String limpo = valor.strip();
        return limpo.isEmpty() ? null : limpo;
    }

    private static void adicionarSePreenchido(List<String> lista, String valor) {
        if (valor != null && !valor.isBlank()) {
            lista.add(valor);
        }
    }

    private static String validarUrlOpcional(String valor) {
        String limpo = limpar(valor);
        if (limpo == null) {
            return null;
        }
        String lower = limpo.toLowerCase(Locale.ROOT);
        if (!lower.startsWith("http://") && !lower.startsWith("https://")) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Links profissionais devem iniciar com http:// ou https://");
        }
        try {
            URI uri = URI.create(limpo);
            if (uri.getHost() == null || uri.getHost().isBlank()) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Link profissional inválido");
            }
            return limpo;
        } catch (IllegalArgumentException ex) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Link profissional inválido");
        }
    }

    private static String serializarIds(List<Long> ids) {
        if (ids == null) {
            return null;
        }
        return ids.stream().distinct().map(String::valueOf).collect(Collectors.joining(","));
    }

    private static List<Long> desserializarIds(String valor) {
        if (valor == null) {
            return null;
        }
        if (valor.isBlank()) {
            return List.of();
        }
        return Arrays.stream(valor.split(","))
                .map(String::strip)
                .filter(s -> !s.isEmpty())
                .map(Long::valueOf)
                .toList();
    }

    private record PerfilBase(long profileId, String name, String email, String desiredProfessionName) {
    }

    public record ItemExperienciaResumo(long id, String role, String organization, LocalDate startedOn,
                                        LocalDate endedOn, String description) {
    }

    public record ConfiguracaoCurriculo(
            ModeloCurriculo template,
            String phone,
            String cityState,
            String objective,
            String summary,
            String linkedinUrl,
            String githubUrl,
            String portfolioUrl,
            String projectsText,
            boolean includeEmail,
            boolean includePhone,
            boolean includeLocation,
            boolean includeObjective,
            boolean includeSummary,
            boolean includeExperiences,
            boolean includeEducations,
            boolean includeSkills,
            boolean includeCertifications,
            boolean includeLanguages,
            boolean includeLinks,
            boolean includeProjects,
            List<Long> selectedExperienceIds,
            List<Long> selectedSkillIds
    ) {
        static ConfiguracaoCurriculo padrao(String profissaoDesejada) {
            String objetivo = profissaoDesejada == null ? null : "Atuar como " + profissaoDesejada;
            return new ConfiguracaoCurriculo(
                    ModeloCurriculo.PROFISSIONAL_ATS,
                    null, null, objetivo, null,
                    null, null, null, null,
                    true, true, true, true, true,
                    true, true, true, true, true, true, false,
                    null, null
            );
        }
    }

    public record DadosMeuCurriculo(
            String name,
            String email,
            String desiredProfessionName,
            ConfiguracaoCurriculo config,
            List<ItemExperienciaResumo> experiences,
            List<ItemCatalogo> skills,
            List<ResumoFormacao> educations,
            List<ResumoCertificacao> certifications,
            List<ResumoIdioma> languages
    ) {
    }
}
