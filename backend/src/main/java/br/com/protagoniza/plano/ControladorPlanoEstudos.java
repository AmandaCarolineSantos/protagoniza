package br.com.protagoniza.plano;

import java.time.Instant;
import java.time.LocalDate;
import java.util.List;

import br.com.protagoniza.curso.ClassificacaoCertificado;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/study-plan")
class ControladorPlanoEstudos {

    private final ServicoPlanoEstudos servico;

    ControladorPlanoEstudos(ServicoPlanoEstudos servico) {
        this.servico = servico;
    }

    @GetMapping
    ResumoPlanoEstudos consultar(@AuthenticationPrincipal Jwt jwt) {
        return servico.consultar(Long.parseLong(jwt.getSubject()));
    }

    @PutMapping("/courses")
    ResumoPlanoEstudos sincronizarSelecao(@AuthenticationPrincipal Jwt jwt,
                                          @Valid @RequestBody SelecaoPlanoEstudos selecao) {
        return servico.sincronizarSelecao(Long.parseLong(jwt.getSubject()), selecao.courseIds());
    }

    @PostMapping("/courses/{courseId}")
    ResumoPlanoEstudos adicionarCurso(@AuthenticationPrincipal Jwt jwt, @PathVariable @Positive long courseId) {
        return servico.adicionarCurso(Long.parseLong(jwt.getSubject()), courseId);
    }

    @PatchMapping("/courses/{courseId}/status")
    ResumoPlanoEstudos atualizarStatus(@AuthenticationPrincipal Jwt jwt,
                                       @PathVariable @Positive long courseId,
                                       @Valid @RequestBody AtualizacaoStatusCurso entrada) {
        return servico.atualizarStatus(Long.parseLong(jwt.getSubject()), courseId, entrada.status());
    }

    @DeleteMapping("/courses/{courseId}")
    ResumoPlanoEstudos removerCurso(@AuthenticationPrincipal Jwt jwt, @PathVariable @Positive long courseId) {
        return servico.removerCurso(Long.parseLong(jwt.getSubject()), courseId);
    }

    @PostMapping("/courses/{courseId}/resume-certification")
    ResultadoInclusaoCurriculo adicionarAoCurriculo(@AuthenticationPrincipal Jwt jwt,
                                                    @PathVariable @Positive long courseId,
                                                    @Valid @RequestBody DadosInclusaoCurriculo entrada) {
        return servico.adicionarAoCurriculo(Long.parseLong(jwt.getSubject()), courseId, entrada);
    }

    record SelecaoPlanoEstudos(@NotNull @Size(max = 250) List<@NotNull @Positive Long> courseIds) {
    }

    record AtualizacaoStatusCurso(@NotNull StatusCursoEstudo status) {
    }

    record DadosInclusaoCurriculo(
            @NotBlank @Size(max = 180) String name,
            @Size(max = 150) String institution,
            @Min(1) @Max(10_000) Integer workloadHours,
            LocalDate completedOn
    ) {
    }

    record ResultadoInclusaoCurriculo(
            long certificationId,
            String name,
            String institution,
            Integer workloadHours,
            LocalDate completedOn
    ) {
    }

    record CursoEstudo(
            long courseId,
            String title,
            String institution,
            Integer durationMinutes,
            String accessUrl,
            ClassificacaoCertificado certificateType,
            LocalDate enrollmentDeadline,
            boolean enrollmentOpen,
            String language,
            LocalDate lastVerifiedAt,
            List<String> skillNames,
            StatusCursoEstudo status,
            Instant addedAt,
            Instant startedAt,
            Instant completedAt,
            boolean addedToResume
    ) {
    }

    record IndicadoresEstudo(
            int totalCourses,
            int notStartedCount,
            int inProgressCount,
            int completedCount,
            int completionPercent,
            long totalMinutes,
            long completedMinutes,
            long remainingMinutes,
            int coursesWithoutDuration,
            boolean remainingDurationIncomplete,
            Integer weeklyLearningHours,
            Long estimatedRemainingWeeks
    ) {
    }

    record ResumoPlanoEstudos(List<CursoEstudo> courses, IndicadoresEstudo summary) {
    }
}
