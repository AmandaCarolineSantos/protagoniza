package br.com.protagoniza.meta;

import java.util.List;

import jakarta.validation.Valid;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import org.springframework.data.domain.Slice;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/goals")
class ControladorMeta {

    private final ServicoMeta goals;

    ControladorMeta(ServicoMeta goals) {
        this.goals = goals;
    }

    @GetMapping
    PaginaMetas listar(@AuthenticationPrincipal Jwt jwt, @RequestParam(defaultValue = "0") @Min(0) int page) {
        Slice<RespostaMeta> results = goals.listar(Long.parseLong(jwt.getSubject()), page);
        return new PaginaMetas(results.getContent(), results.hasNext());
    }

    @GetMapping("/progress")
    ProgressoMetas consultarProgresso(@AuthenticationPrincipal Jwt jwt) {
        return goals.consultarProgresso(Long.parseLong(jwt.getSubject()));
    }

    @GetMapping("/{id}")
    RespostaMeta consultar(@AuthenticationPrincipal Jwt jwt, @PathVariable long id) {
        return goals.consultar(Long.parseLong(jwt.getSubject()), id);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    RespostaMeta criar(@AuthenticationPrincipal Jwt jwt, @Valid @RequestBody DadosMeta input) {
        return goals.criar(Long.parseLong(jwt.getSubject()), input.title());
    }

    @PatchMapping("/{id}")
    RespostaMeta renomear(@AuthenticationPrincipal Jwt jwt, @PathVariable long id, @Valid @RequestBody DadosMeta input) {
        return goals.renomear(Long.parseLong(jwt.getSubject()), id, input.title());
    }

    @PostMapping("/{id}/completion")
    RespostaMeta concluir(@AuthenticationPrincipal Jwt jwt, @PathVariable long id) {
        return goals.concluir(Long.parseLong(jwt.getSubject()), id);
    }

    @PatchMapping("/{id}/status")
    RespostaMeta alterarStatus(@AuthenticationPrincipal Jwt jwt, @PathVariable long id,
                               @Valid @RequestBody AtualizacaoStatusMeta input) {
        return goals.alterarStatus(Long.parseLong(jwt.getSubject()), id, input.status());
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void excluir(@AuthenticationPrincipal Jwt jwt, @PathVariable long id) {
        goals.excluir(Long.parseLong(jwt.getSubject()), id);
    }

    record DadosMeta(@NotBlank @Size(max = 255) String title) {
    }

    record AtualizacaoStatusMeta(@NotNull StatusMeta status) {
    }

    record PaginaMetas(List<RespostaMeta> items, boolean hasNext) {
    }
}
