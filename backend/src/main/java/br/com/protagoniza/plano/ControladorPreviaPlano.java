package br.com.protagoniza.plano;

import java.time.Instant;
import java.time.LocalDate;
import java.util.List;

import br.com.protagoniza.curso.ClassificacaoCertificado;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RestController;

@RestController
class ControladorPreviaPlano {

    private final ServicoPreviaPlano planos;

    ControladorPreviaPlano(ServicoPreviaPlano planos) {
        this.planos = planos;
    }

    @GetMapping("/api/v1/plans/preview")
    PreviaPlano consultarPrevia(@AuthenticationPrincipal Jwt jwt) {
        return planos.consultarPrevia(Long.parseLong(jwt.getSubject()));
    }

    @PostMapping("/api/v1/plans")
    PreviaPlano gerarPlano(@AuthenticationPrincipal Jwt jwt) {
        return planos.gerarPlano(Long.parseLong(jwt.getSubject()));
    }

    @PostMapping("/api/v1/plans/preview/estimate")
    EstimativaPlano estimar(@AuthenticationPrincipal Jwt jwt, @Valid @RequestBody SelecaoCursos selecao) {
        return planos.estimar(Long.parseLong(jwt.getSubject()), selecao.courseIds());
    }

    record ObjetivoProfissional(long id, String name, Integer weeklyLearningHours) {
    }

    record CompetenciaNecessaria(long id, String name) {
    }

    record OpcaoCapacitacao(long id, String title, String institution, Integer durationMinutes, String accessUrl,
                            ClassificacaoCertificado certificateType, long skillId, LocalDate enrollmentDeadline,
                            boolean enrollmentOpen, String language, LocalDate lastVerifiedAt) {
    }

    record PreviaPlano(ObjetivoProfissional target, List<CompetenciaNecessaria> existingSkills, List<CompetenciaNecessaria> missingSkills,
                   List<OpcaoCapacitacao> courses, List<MetaRelacionada> goals, List<Long> skillsWithExpiredOffers) {
    }

    record MetaRelacionada(long id, String title, Instant completedAt) {
    }

    record SelecaoCursos(@NotEmpty @Size(max = 200) List<@NotNull @Positive Long> courseIds) {
    }

    record EstimativaPlano(Long totalMinutes, Long estimatedWeeks) {
    }
}
