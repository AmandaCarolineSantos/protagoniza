package br.com.protagoniza.curso;

import java.time.LocalDate;
import java.util.List;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
class ControladorCatalogoCursos {

    private final RepositorioCatalogoCursos catalogo;
    private final DisponibilidadeCursos disponibilidade;

    ControladorCatalogoCursos(RepositorioCatalogoCursos catalogo, DisponibilidadeCursos disponibilidade) {
        this.catalogo = catalogo;
        this.disponibilidade = disponibilidade;
    }

    @GetMapping("/api/v1/courses")
    PaginaCursos listarCursos(@RequestParam(required = false) @Positive Long skillId,
                    @RequestParam(required = false) @Size(max = 200) String institution,
                    @RequestParam(required = false) Boolean freeCertificate,
                    @RequestParam(defaultValue = "true") boolean availableOnly,
                    @RequestParam(required = false) @Size(max = 120) String query,
                    @RequestParam(defaultValue = "0") @Min(0) int page) {
        String instituicao = institution == null || institution.isBlank() ? null : institution.strip();
        String termo = query == null || query.isBlank() ? null : query.strip();
        LocalDate hoje = disponibilidade.hoje();
        List<ResumoCurso> items = catalogo.listar(skillId, instituicao, Boolean.TRUE.equals(freeCertificate),
                availableOnly, termo, page, hoje);
        long total = catalogo.contar(skillId, instituicao, Boolean.TRUE.equals(freeCertificate),
                availableOnly, termo, hoje);
        long institutionCount = catalogo.contarInstituicoes(skillId, instituicao, Boolean.TRUE.equals(freeCertificate),
                availableOnly, termo, hoje);
        return new PaginaCursos(items.stream().limit(20).toList(), items.size() > 20, total, institutionCount);
    }

    @GetMapping("/api/v1/courses/institutions")
    ListaInstituicoes listarInstituicoes(@RequestParam(defaultValue = "true") boolean availableOnly) {
        return new ListaInstituicoes(catalogo.listarInstituicoes(availableOnly, disponibilidade.hoje()));
    }

    record ResumoCurso(long id, String title, String institution, String description, Integer durationMinutes,
                         String accessUrl, boolean free, ClassificacaoCertificado certificateType, List<String> skillNames,
                         LocalDate enrollmentDeadline, boolean enrollmentOpen, String language, LocalDate lastVerifiedAt) {
    }

    record PaginaCursos(List<ResumoCurso> items, boolean hasNext, long total, long institutionCount) {
    }

    record ListaInstituicoes(List<String> items) {
    }
}
