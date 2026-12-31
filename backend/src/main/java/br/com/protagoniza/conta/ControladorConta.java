package br.com.protagoniza.conta;

import java.time.Instant;

import jakarta.servlet.http.Cookie;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import jakarta.validation.constraints.AssertTrue;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import org.springframework.http.CacheControl;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.ProblemDetail;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api/v1")
class ControladorConta {

    private final ServicoConta accounts;
    private final RevogacoesToken revogacoes;
    private final ServicoSessao sessoes;
    private final ProtecaoCsrfSessao protecaoCsrf;
    private final LimiteRenovacaoSessao limiteRenovacao;

    ControladorConta(
            ServicoConta accounts,
            RevogacoesToken revogacoes,
            ServicoSessao sessoes,
            ProtecaoCsrfSessao protecaoCsrf,
            LimiteRenovacaoSessao limiteRenovacao) {
        this.accounts = accounts;
        this.revogacoes = revogacoes;
        this.sessoes = sessoes;
        this.protecaoCsrf = protecaoCsrf;
        this.limiteRenovacao = limiteRenovacao;
    }

    @PostMapping("/auth/register")
    ResponseEntity<RespostaCadastro> cadastrar(@Valid @RequestBody DadosCadastro input) {
        accounts.cadastrar(input);
        return ResponseEntity.accepted().cacheControl(CacheControl.noStore()).body(new RespostaCadastro(
                "Se o e-mail estiver disponível, sua conta foi criada. Tente entrar ou recuperar sua senha."));
    }

    @PostMapping("/auth/login")
    ResponseEntity<RespostaToken> autenticar(@Valid @RequestBody CredenciaisAcesso input) {
        var emitida = accounts.autenticar(input);
        return ResponseEntity.ok()
                .cacheControl(CacheControl.noStore())
                .header(HttpHeaders.SET_COOKIE,
                        sessoes.criarCookieRefresh(emitida.refreshToken(), emitida.expiraEm()).toString())
                .body(new RespostaToken(emitida.jwt().getTokenValue(), emitida.jwt().getExpiresAt()));
    }

    @PostMapping("/auth/refresh")
    ResponseEntity<?> renovar(HttpServletRequest request) {
        protecaoCsrf.validarRequisicaoComCookie(request);
        if (!limiteRenovacao.permitir(chaveCliente(request))) {
            return ResponseEntity.status(HttpStatus.TOO_MANY_REQUESTS)
                    .cacheControl(CacheControl.noStore())
                    .body(ProblemDetail.forStatusAndDetail(
                            HttpStatus.TOO_MANY_REQUESTS,
                            "Muitas tentativas de renovação de sessão. Aguarde alguns instantes."));
        }
        String refreshToken = extrairCookieRefresh(request);
        try {
            var emitida = sessoes.renovar(refreshToken);
            return ResponseEntity.ok()
                    .cacheControl(CacheControl.noStore())
                    .header(HttpHeaders.SET_COOKIE,
                            sessoes.criarCookieRefresh(emitida.refreshToken(), emitida.expiraEm()).toString())
                    .body(new RespostaToken(emitida.jwt().getTokenValue(), emitida.jwt().getExpiresAt()));
        } catch (ResponseStatusException exception) {
            if (exception.getStatusCode().value() == HttpStatus.UNAUTHORIZED.value()) {
                return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                        .cacheControl(CacheControl.noStore())
                        .header(HttpHeaders.SET_COOKIE, sessoes.limparCookieRefresh().toString())
                        .body(ProblemDetail.forStatusAndDetail(
                                HttpStatus.UNAUTHORIZED, "Sessão expirada. Entre novamente."));
            }
            throw exception;
        }
    }

    @PostMapping("/auth/logout")
    ResponseEntity<Void> sairPorCookie(HttpServletRequest request) {
        protecaoCsrf.validarRequisicaoComCookie(request);
        sessoes.revogarPorCookie(extrairCookieRefresh(request));
        return ResponseEntity.noContent()
                .cacheControl(CacheControl.noStore())
                .header(HttpHeaders.SET_COOKIE, sessoes.limparCookieRefresh().toString())
                .build();
    }

    @PostMapping("/account/logout")
    ResponseEntity<Void> sair(@AuthenticationPrincipal Jwt jwt, HttpServletRequest request) {
        revogacoes.revogar(jwt);
        String sid = jwt.getClaimAsString("sid");
        if (sid != null && !sid.isBlank()) {
            try {
                sessoes.revogarFamilia(java.util.UUID.fromString(sid));
            } catch (IllegalArgumentException ignored) {
                // Claim malformado não impede revogação do cookie/JWT.
            }
        }
        sessoes.revogarPorCookie(extrairCookieRefresh(request));
        return ResponseEntity.noContent()
                .cacheControl(CacheControl.noStore())
                .header(HttpHeaders.SET_COOKIE, sessoes.limparCookieRefresh().toString())
                .build();
    }

    @PostMapping("/account/deletion")
    ResponseEntity<Void> excluir(@AuthenticationPrincipal Jwt jwt, @Valid @RequestBody ConfirmacaoExclusao dados) {
        accounts.excluir(Long.parseLong(jwt.getSubject()), dados.password());
        return ResponseEntity.noContent()
                .cacheControl(CacheControl.noStore())
                .header(HttpHeaders.SET_COOKIE, sessoes.limparCookieRefresh().toString())
                .build();
    }

    private static String extrairCookieRefresh(HttpServletRequest request) {
        Cookie[] cookies = request.getCookies();
        if (cookies == null) {
            return null;
        }
        for (Cookie cookie : cookies) {
            if (ServicoSessao.NOME_COOKIE_REFRESH.equals(cookie.getName())) {
                return cookie.getValue();
            }
        }
        return null;
    }

    static String chaveCliente(HttpServletRequest request) {
        String realIp = request.getHeader("X-Real-IP");
        if (realIp != null && !realIp.isBlank()) {
            return normalizarChaveCliente(realIp);
        }
        String forwarded = request.getHeader("X-Forwarded-For");
        if (forwarded != null && !forwarded.isBlank()) {
            // Usa o ultimo IP da cadeia (anexado pelo proxy confiavel mais proximo), nunca o primeiro fornecido pelo cliente.
            int ultimaVirgula = forwarded.lastIndexOf(',');
            String ultimo = (ultimaVirgula >= 0 ? forwarded.substring(ultimaVirgula + 1) : forwarded);
            if (!ultimo.isBlank()) {
                return normalizarChaveCliente(ultimo);
            }
        }
        return normalizarChaveCliente(request.getRemoteAddr());
    }

    private static String normalizarChaveCliente(String valor) {
        if (valor == null) {
            return "desconhecido";
        }
        String limpo = valor.strip();
        if (limpo.isEmpty()) {
            return "desconhecido";
        }
        return limpo.length() > 64 ? limpo.substring(0, 64) : limpo;
    }

    record DadosCadastro(@NotBlank @Size(max = 150) String name,
                        @NotBlank @Email @Size(max = 254) String email,
                        @NotBlank @Size(max = 256) String password) {
    }

    record CredenciaisAcesso(@NotBlank @Email @Size(max = 254) String email,
                 @NotBlank @Size(max = 256) String password) {
    }

    record ConfirmacaoExclusao(@AssertTrue boolean confirmed, @NotBlank @Size(max = 256) String password) {
    }

    record RespostaCadastro(String message) {
    }

    record RespostaToken(String accessToken, Instant expiresAt) {
    }
}
