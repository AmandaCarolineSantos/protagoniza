package br.com.protagoniza.curriculo;

import java.io.IOException;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpMethod;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ProblemDetail;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.oauth2.server.resource.authentication.JwtAuthenticationToken;
import org.springframework.security.web.servlet.util.matcher.PathPatternRequestMatcher;
import org.springframework.web.filter.OncePerRequestFilter;
import tools.jackson.databind.json.JsonMapper;

public final class FiltroLimiteCurriculo extends OncePerRequestFilter {
    private final PathPatternRequestMatcher rota = PathPatternRequestMatcher.withDefaults()
            .matcher(HttpMethod.POST, "/api/v1/resumes/analyze");
    private final LimiteEnviosCurriculo limite;
    private final JsonMapper json;

    public FiltroLimiteCurriculo(LimiteEnviosCurriculo limite, JsonMapper json) {
        this.limite = limite;
        this.json = json;
    }

    @Override
    protected boolean shouldNotFilter(HttpServletRequest request) {
        return !rota.matches(request);
    }

    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain chain)
            throws ServletException, IOException {
        if (SecurityContextHolder.getContext().getAuthentication() instanceof JwtAuthenticationToken acesso
                && !limite.registrar(Long.parseLong(acesso.getToken().getSubject()))) {
            response.setStatus(HttpStatus.TOO_MANY_REQUESTS.value());
            response.setHeader(HttpHeaders.CACHE_CONTROL, "no-store");
            response.setHeader(HttpHeaders.RETRY_AFTER, Integer.toString(limite.janelaSegundos()));
            response.setContentType(MediaType.APPLICATION_PROBLEM_JSON_VALUE);
            json.writeValue(response.getOutputStream(), ProblemDetail.forStatusAndDetail(HttpStatus.TOO_MANY_REQUESTS,
                    "Você atingiu o limite de envios de currículo. Aguarde um pouco e tente novamente."));
            return;
        }
        chain.doFilter(request, response);
    }
}
