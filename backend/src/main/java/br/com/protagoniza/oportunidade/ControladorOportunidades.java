package br.com.protagoniza.oportunidade;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

@RestController
class ControladorOportunidades {

    private final ObjectProvider<FonteVagas> source;
    private final JdbcClient jdbc;

    ControladorOportunidades(ObjectProvider<FonteVagas> source, JdbcClient jdbc) {
        this.source = source;
        this.jdbc = jdbc;
    }

    @GetMapping("/api/v1/opportunities")
    FonteVagas.ResultadosBuscaVagas buscar(@AuthenticationPrincipal Jwt jwt,
                                              @RequestParam @NotBlank @Size(max = 150) String location,
                                              @RequestParam(defaultValue = "1") @Min(1) int page,
                                              @RequestParam(required = false) @Size(max = 150) String keywords) {
        FonteVagas provider = source.getIfAvailable();
        if (provider == null) {
            throw new ResponseStatusException(HttpStatus.SERVICE_UNAVAILABLE, "O provedor de vagas ainda não está configurado");
        }
        String termo = (keywords != null && !keywords.isBlank())
                ? keywords.strip()
                : jdbc.sql("""
                        SELECT profession.name FROM professional_profiles profile
                        JOIN professions profession ON profession.id = profile.desired_profession_id
                        WHERE profile.user_id = :userId
                        """).param("userId", Long.parseLong(jwt.getSubject())).query(String.class).optional()
                        .orElseThrow(() -> new ResponseStatusException(HttpStatus.CONFLICT, "Selecione a profissão desejada antes de buscar vagas"));
        return provider.buscar(termo, location.strip(), page);
    }
}
