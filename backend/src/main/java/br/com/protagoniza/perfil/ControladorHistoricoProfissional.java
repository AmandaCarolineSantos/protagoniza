package br.com.protagoniza.perfil;

import java.time.LocalDate;
import java.util.List;

import br.com.protagoniza.catalogo.ConsultasCatalogo.ItemCatalogo;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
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
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/profile/me")
class ControladorHistoricoProfissional {

    private final HistoricoProfissional history;

    ControladorHistoricoProfissional(HistoricoProfissional history) {
        this.history = history;
    }

    @GetMapping("/experiences")
    PaginaExperiencias listarExperiencias(@AuthenticationPrincipal Jwt jwt, @RequestParam(defaultValue = "0") @Min(0) int page) {
        return history.listarExperiencias(Long.parseLong(jwt.getSubject()), page);
    }

    @PostMapping("/experiences")
    @ResponseStatus(HttpStatus.CREATED)
    ResumoExperiencia criarExperiencia(@AuthenticationPrincipal Jwt jwt, @Valid @RequestBody DadosExperiencia input) {
        return history.criarExperiencia(Long.parseLong(jwt.getSubject()), input);
    }

    @PutMapping("/experiences/{id}")
    ResumoExperiencia atualizarExperiencia(@AuthenticationPrincipal Jwt jwt, @PathVariable long id, @Valid @RequestBody DadosExperiencia input) {
        return history.atualizarExperiencia(Long.parseLong(jwt.getSubject()), id, input);
    }

    @DeleteMapping("/experiences/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void removerExperiencia(@AuthenticationPrincipal Jwt jwt, @PathVariable long id) {
        history.removerExperiencia(Long.parseLong(jwt.getSubject()), id);
    }

    @PostMapping("/experiences/import")
    ResultadoImportacaoExperiencias importarExperiencias(@AuthenticationPrincipal Jwt jwt,
                                                         @Valid @RequestBody PedidoImportacaoExperiencias input) {
        return history.importarExperiencias(Long.parseLong(jwt.getSubject()), input.items());
    }

    @GetMapping("/skills")
    RespostaCompetencias listarCompetencias(@AuthenticationPrincipal Jwt jwt) {
        return history.listarCompetencias(Long.parseLong(jwt.getSubject()));
    }

    @PutMapping("/skills")
    RespostaCompetencias substituirCompetencias(@AuthenticationPrincipal Jwt jwt, @Valid @RequestBody CompetenciasSelecionadas input) {
        return history.substituirCompetencias(Long.parseLong(jwt.getSubject()), input.skillIds());
    }

    record DadosExperiencia(@NotBlank @Size(max = 150) String role, @Size(max = 150) String organization,
                           LocalDate startedOn, LocalDate endedOn, @Size(max = 4_000) String description) {
    }

    record ResumoExperiencia(long id, String role, String organization, LocalDate startedOn, LocalDate endedOn,
                      String description) {
    }

    record PaginaExperiencias(List<ResumoExperiencia> items, boolean hasNext) {
    }

    record ItemImportacaoExperiencia(@NotBlank @Size(max = 150) String role, @Size(max = 150) String organization,
                                     LocalDate startedOn, LocalDate endedOn, @Size(max = 4_000) String description,
                                     @Positive Long substituirId) {
    }

    record PedidoImportacaoExperiencias(@NotNull @Size(max = 30) List<@NotNull @Valid ItemImportacaoExperiencia> items) {
    }

    record ResultadoImportacaoExperiencias(List<ResumoExperiencia> importadas, int atualizadas,
                                           int ignoradasPorDuplicidade) {
    }

    record CompetenciasSelecionadas(@NotNull @Size(max = 100) List<@NotNull @Positive Long> skillIds) {
    }

    record RespostaCompetencias(List<Long> skillIds, List<ItemCatalogo> items) {
    }
}
