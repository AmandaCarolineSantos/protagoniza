package br.com.protagoniza.perfil;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;

import jakarta.validation.Valid;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/profile/me")
public class ControladorFormacaoIdiomas {

    private final ServicoFormacaoIdiomas servico;

    ControladorFormacaoIdiomas(ServicoFormacaoIdiomas servico) {
        this.servico = servico;
    }

    @GetMapping("/educations")
    List<ResumoFormacao> listarFormacoes(@AuthenticationPrincipal Jwt jwt) {
        return servico.listarFormacoes(Long.parseLong(jwt.getSubject()));
    }

    @PostMapping("/educations")
    @ResponseStatus(HttpStatus.CREATED)
    ResumoFormacao criarFormacao(@AuthenticationPrincipal Jwt jwt, @Valid @RequestBody DadosFormacao input) {
        return servico.criarFormacao(Long.parseLong(jwt.getSubject()), input);
    }

    @PutMapping("/educations/{id}")
    ResumoFormacao atualizarFormacao(@AuthenticationPrincipal Jwt jwt, @PathVariable long id, @Valid @RequestBody DadosFormacao input) {
        return servico.atualizarFormacao(Long.parseLong(jwt.getSubject()), id, input);
    }

    @DeleteMapping("/educations/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void removerFormacao(@AuthenticationPrincipal Jwt jwt, @PathVariable long id) {
        servico.removerFormacao(Long.parseLong(jwt.getSubject()), id);
    }

    @GetMapping("/certifications")
    List<ResumoCertificacao> listarCertificacoes(@AuthenticationPrincipal Jwt jwt) {
        return servico.listarCertificacoes(Long.parseLong(jwt.getSubject()));
    }

    @PostMapping("/certifications")
    @ResponseStatus(HttpStatus.CREATED)
    ResumoCertificacao criarCertificacao(@AuthenticationPrincipal Jwt jwt, @Valid @RequestBody DadosCertificacao input) {
        return servico.criarCertificacao(Long.parseLong(jwt.getSubject()), input);
    }

    @PutMapping("/certifications/{id}")
    ResumoCertificacao atualizarCertificacao(@AuthenticationPrincipal Jwt jwt, @PathVariable long id,
                                             @Valid @RequestBody DadosCertificacao input) {
        return servico.atualizarCertificacao(Long.parseLong(jwt.getSubject()), id, input);
    }

    @DeleteMapping("/certifications/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void removerCertificacao(@AuthenticationPrincipal Jwt jwt, @PathVariable long id) {
        servico.removerCertificacao(Long.parseLong(jwt.getSubject()), id);
    }

    @GetMapping("/languages")
    List<ResumoIdioma> listarIdiomas(@AuthenticationPrincipal Jwt jwt) {
        return servico.listarIdiomas(Long.parseLong(jwt.getSubject()));
    }

    @PostMapping("/languages")
    @ResponseStatus(HttpStatus.CREATED)
    ResumoIdioma criarIdioma(@AuthenticationPrincipal Jwt jwt, @Valid @RequestBody DadosIdioma input) {
        return servico.criarIdioma(Long.parseLong(jwt.getSubject()), input);
    }

    @PutMapping("/languages/{id}")
    ResumoIdioma atualizarIdioma(@AuthenticationPrincipal Jwt jwt, @PathVariable long id, @Valid @RequestBody DadosIdioma input) {
        return servico.atualizarIdioma(Long.parseLong(jwt.getSubject()), id, input);
    }

    @DeleteMapping("/languages/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void removerIdioma(@AuthenticationPrincipal Jwt jwt, @PathVariable long id) {
        servico.removerIdioma(Long.parseLong(jwt.getSubject()), id);
    }

    public enum NivelFormacao {
        ENSINO_MEDIO, TECNICO, GRADUACAO, POS_GRADUACAO, MESTRADO, DOUTORADO, OUTRO
    }

    public enum SituacaoFormacao {
        CONCLUIDO, EM_ANDAMENTO, INTERROMPIDO
    }

    public enum NivelIdioma {
        BASICO, INTERMEDIARIO, AVANCADO, FLUENTE, NATIVO
    }

    public record DadosFormacao(
            @NotBlank @Size(max = 150) String institution,
            @NotBlank @Size(max = 150) String course,
            @NotNull NivelFormacao level,
            @NotNull SituacaoFormacao status,
            LocalDate startedOn,
            LocalDate endedOn
    ) {
    }

    public record ResumoFormacao(
            long id,
            String institution,
            String course,
            NivelFormacao level,
            SituacaoFormacao status,
            LocalDate startedOn,
            LocalDate endedOn
    ) {
    }

    public record DadosCertificacao(
            @NotBlank @Size(max = 180) String name,
            @Size(max = 150) String institution,
            @Min(1) @Max(10_000) Integer workloadHours,
            LocalDate completedOn,
            @Size(max = 500) String credentialUrl
    ) {
    }

    public record ResumoCertificacao(
            long id,
            String name,
            String institution,
            Integer workloadHours,
            LocalDate completedOn,
            String credentialUrl
    ) {
    }

    public record DadosIdioma(
            @NotBlank @Size(max = 80) String language,
            @NotNull NivelIdioma proficiency
    ) {
    }

    public record ResumoIdioma(
            long id,
            String language,
            NivelIdioma proficiency
    ) {
    }
}
