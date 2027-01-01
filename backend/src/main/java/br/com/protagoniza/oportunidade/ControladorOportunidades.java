package br.com.protagoniza.oportunidade;

import java.util.Locale;
import java.util.Set;
import java.util.concurrent.ConcurrentHashMap;

import jakarta.validation.constraints.Min;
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
    private final ServicoCotaJooble cota;
    private final Set<Long> buscasEmAndamento = ConcurrentHashMap.newKeySet();

    ControladorOportunidades(ObjectProvider<FonteVagas> source, JdbcClient jdbc, ServicoCotaJooble cota) {
        this.source = source;
        this.jdbc = jdbc;
        this.cota = cota;
    }

    FonteVagas.ResultadosBuscaVagas buscar(Jwt jwt, String location, int page, String keywords) {
        return buscar(jwt, location, page, keywords, null);
    }

    @GetMapping("/api/v1/opportunities")
    FonteVagas.ResultadosBuscaVagas buscar(@AuthenticationPrincipal Jwt jwt,
                                              @RequestParam(required = false) @Size(max = 150) String location,
                                              @RequestParam(defaultValue = "1") @Min(1) int page,
                                              @RequestParam(required = false) @Size(max = 150) String keywords,
                                              @RequestParam(required = false) @Size(max = 30) String modality) {
        FonteVagas provider = source.getIfAvailable();
        if (provider == null) {
            throw new ResponseStatusException(HttpStatus.SERVICE_UNAVAILABLE, "O provedor de vagas ainda não está configurado");
        }
        String modalidade = normalizarModalidade(modality);
        String localizacaoLimpa = location == null ? "" : location.strip();
        if (localizacaoLimpa.isEmpty() && !"REMOTO".equals(modalidade)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Informe a cidade ou região.");
        }
        long userId = Long.parseLong(jwt.getSubject());
        if (!buscasEmAndamento.add(userId)) {
            throw new ResponseStatusException(HttpStatus.TOO_MANY_REQUESTS,
                    "Já existe uma busca de vagas em andamento. Aguarde a conclusão antes de tentar novamente.");
        }
        try {
            String termoBase = (keywords != null && !keywords.isBlank())
                    ? keywords.strip()
                    : jdbc.sql("""
                            SELECT profession.name FROM professional_profiles profile
                            JOIN professions profession ON profession.id = profile.desired_profession_id
                            WHERE profile.user_id = :userId
                            """).param("userId", userId).query(String.class).optional()
                            .orElseThrow(() -> new ResponseStatusException(HttpStatus.CONFLICT, "Selecione a profissão desejada antes de buscar vagas"));
            String termoConsulta = aplicarModalidadeAoTermo(termoBase, modalidade);
            cota.reservarConsulta(userId);
            return provider.buscar(termoConsulta, localizacaoLimpa, page);
        } finally {
            buscasEmAndamento.remove(userId);
        }
    }

    private static String normalizarModalidade(String modality) {
        if (modality == null || modality.isBlank()) {
            return "TODAS";
        }
        String valor = modality.strip().toUpperCase(Locale.ROOT);
        return switch (valor) {
            case "TODAS", "REMOTO", "HIBRIDO", "PRESENCIAL" -> valor;
            default -> throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Modalidade de trabalho inválida.");
        };
    }

    private static String aplicarModalidadeAoTermo(String termoBase, String modalidade) {
        String sufixo = switch (modalidade) {
            case "REMOTO" -> "remoto";
            case "HIBRIDO" -> "híbrido";
            case "PRESENCIAL" -> "presencial";
            default -> null;
        };
        if (sufixo == null) {
            return termoBase;
        }
        String lower = termoBase.toLowerCase(Locale.ROOT);
        if (lower.contains(sufixo) || ("híbrido".equals(sufixo) && lower.contains("hibrido"))) {
            return termoBase;
        }
        return termoBase + " " + sufixo;
    }
}
