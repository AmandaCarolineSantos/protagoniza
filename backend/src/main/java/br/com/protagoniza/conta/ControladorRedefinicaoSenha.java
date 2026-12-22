package br.com.protagoniza.conta;

import jakarta.validation.Valid;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.core.task.TaskExecutor;
import org.springframework.core.task.TaskRejectedException;
import org.springframework.http.CacheControl;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api/v1/auth/password-reset")
class ControladorRedefinicaoSenha {
    private static final Logger LOG = LoggerFactory.getLogger(ControladorRedefinicaoSenha.class);
    private final ServicoRedefinicaoSenha redefinicao;
    private final ObjectProvider<CorreioRedefinicaoSenha> correio;
    private final TaskExecutor fila;

    ControladorRedefinicaoSenha(ServicoRedefinicaoSenha redefinicao, ObjectProvider<CorreioRedefinicaoSenha> correio,
                               @Qualifier("filaRecuperacaoSenha") TaskExecutor fila) {
        this.redefinicao = redefinicao;
        this.correio = correio;
        this.fila = fila;
    }

    @PostMapping("/request")
    ResponseEntity<Void> solicitar(@Valid @RequestBody Pedido pedido) {
        CorreioRedefinicaoSenha remetente = correio.getIfAvailable();
        if (remetente == null) {
            throw new ResponseStatusException(HttpStatus.SERVICE_UNAVAILABLE, "A recuperação de senha está indisponível.");
        }
        try {
            enfileirar(() -> redefinicao.solicitar(pedido.email(), remetente));
        } catch (TaskRejectedException exception) {
            throw new ResponseStatusException(HttpStatus.TOO_MANY_REQUESTS, "Aguarde alguns instantes e tente de novo.");
        }
        return ResponseEntity.accepted().cacheControl(CacheControl.noStore()).build();
    }

    @PostMapping("/confirm")
    ResponseEntity<Void> confirmar(@Valid @RequestBody NovaSenha dados) {
        String email = redefinicao.confirmar(dados.token(), dados.password());
        CorreioRedefinicaoSenha remetente = correio.getIfAvailable();
        if (remetente != null) {
            try {
                enfileirar(() -> remetente.avisarAlteracao(email));
            } catch (TaskRejectedException exception) {
                LOG.warn("Fila de e-mails de recuperação indisponível para a confirmação.");
            }
        }
        return ResponseEntity.noContent().cacheControl(CacheControl.noStore()).build();
    }

    private void enfileirar(Runnable tarefa) {
        fila.execute(() -> {
            try {
                tarefa.run();
            } catch (RuntimeException exception) {
                LOG.warn("Falha no processamento do e-mail de recuperação: {}", exception.getClass().getSimpleName());
            }
        });
    }

    record Pedido(@NotBlank @Email @Size(max = 254) String email) {}

    record NovaSenha(@NotBlank @Pattern(regexp = "[A-Za-z0-9_-]{43}") String token,
                     @NotBlank @Size(max = 256) String password) {}
}
