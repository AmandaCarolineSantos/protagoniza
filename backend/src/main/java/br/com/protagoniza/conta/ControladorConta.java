package br.com.protagoniza.conta;

import java.time.Instant;

import jakarta.validation.Valid;
import jakarta.validation.constraints.AssertTrue;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import org.springframework.http.CacheControl;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1")
class ControladorConta {

    private final ServicoConta accounts;
    private final RevogacoesToken revogacoes;

    ControladorConta(ServicoConta accounts, RevogacoesToken revogacoes) {
        this.accounts = accounts;
        this.revogacoes = revogacoes;
    }

    @PostMapping("/auth/register")
    ResponseEntity<RespostaCadastro> cadastrar(@Valid @RequestBody DadosCadastro input) {
        accounts.cadastrar(input);
        return ResponseEntity.accepted().cacheControl(CacheControl.noStore()).body(new RespostaCadastro(
                "Se o e-mail estiver disponível, sua conta foi criada. Tente entrar ou recuperar sua senha."));
    }

    @PostMapping("/auth/login")
    ResponseEntity<RespostaToken> autenticar(@Valid @RequestBody CredenciaisAcesso input) {
        return ResponseEntity.ok().cacheControl(CacheControl.noStore()).body(accounts.autenticar(input));
    }

    @PostMapping("/account/logout")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void sair(@AuthenticationPrincipal Jwt jwt) {
        revogacoes.revogar(jwt);
    }

    @PostMapping("/account/deletion")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void excluir(@AuthenticationPrincipal Jwt jwt, @Valid @RequestBody ConfirmacaoExclusao dados) {
        accounts.excluir(Long.parseLong(jwt.getSubject()), dados.password());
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
