package br.com.protagoniza.curriculo;

import br.com.protagoniza.curriculo.ServicoMeuCurriculo.ConfiguracaoCurriculo;
import br.com.protagoniza.curriculo.ServicoMeuCurriculo.DadosMeuCurriculo;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import org.springframework.http.ContentDisposition;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/v1/resumes")
class ControladorMeuCurriculo {

    private final ServicoMeuCurriculo servico;

    ControladorMeuCurriculo(ServicoMeuCurriculo servico) {
        this.servico = servico;
    }

    @GetMapping("/me")
    DadosMeuCurriculo consultar(@AuthenticationPrincipal Jwt jwt) {
        return servico.consultar(Long.parseLong(jwt.getSubject()));
    }

    @PutMapping("/me/config")
    ConfiguracaoCurriculo salvarConfiguracao(@AuthenticationPrincipal Jwt jwt,
                                             @Valid @RequestBody PedidoConfiguracaoCurriculo input) {
        return servico.salvarConfiguracao(Long.parseLong(jwt.getSubject()), input.paraConfiguracao());
    }

    @PostMapping(path = "/export", produces = MediaType.APPLICATION_PDF_VALUE)
    ResponseEntity<byte[]> exportarPdf(@AuthenticationPrincipal Jwt jwt,
                                       @Valid @RequestBody(required = false) PedidoConfiguracaoCurriculo input) {
        ConfiguracaoCurriculo cfg = input == null ? null : input.paraConfiguracao();
        byte[] pdf = servico.exportarPdf(Long.parseLong(jwt.getSubject()), cfg);
        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_PDF);
        headers.setContentDisposition(ContentDisposition.attachment().filename("curriculo-protagoniza.pdf").build());
        headers.setCacheControl("no-store");
        return ResponseEntity.ok().headers(headers).body(pdf);
    }

    record PedidoConfiguracaoCurriculo(
            @NotNull ServicoMeuCurriculo.ModeloCurriculo template,
            @Size(max = 40) String phone,
            @Size(max = 100) String cityState,
            @Size(max = 400) String objective,
            @Size(max = 1500) String summary,
            @Size(max = 300) String linkedinUrl,
            @Size(max = 300) String githubUrl,
            @Size(max = 300) String portfolioUrl,
            @Size(max = 3000) String projectsText,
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
            @Size(max = 50) List<Long> selectedExperienceIds,
            @Size(max = 100) List<Long> selectedSkillIds
    ) {
        ConfiguracaoCurriculo paraConfiguracao() {
            return new ConfiguracaoCurriculo(
                    template, phone, cityState, objective, summary,
                    linkedinUrl, githubUrl, portfolioUrl, projectsText,
                    includeEmail, includePhone, includeLocation, includeObjective, includeSummary,
                    includeExperiences, includeEducations, includeSkills, includeCertifications,
                    includeLanguages, includeLinks, includeProjects,
                    selectedExperienceIds, selectedSkillIds
            );
        }
    }
}
