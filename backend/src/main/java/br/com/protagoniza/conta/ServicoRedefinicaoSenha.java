package br.com.protagoniza.conta;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.security.SecureRandom;
import java.util.Base64;
import java.util.HexFormat;

import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
class ServicoRedefinicaoSenha {
    private final SecureRandom random = new SecureRandom();
    private final RepositorioRedefinicaoSenha redefinicoes;
    private final PasswordEncoder codificador;
    private final ServicoSessao sessoes;

    ServicoRedefinicaoSenha(RepositorioRedefinicaoSenha redefinicoes, PasswordEncoder codificador, ServicoSessao sessoes) {
        this.redefinicoes = redefinicoes;
        this.codificador = codificador;
        this.sessoes = sessoes;
    }

    void solicitar(String email, CorreioRedefinicaoSenha correio) {
        String destinatario = ServicoConta.normalizarEmail(email);
        byte[] aleatorio = new byte[32];
        random.nextBytes(aleatorio);
        String token = Base64.getUrlEncoder().withoutPadding().encodeToString(aleatorio);
        if (redefinicoes.emitir(destinatario, resumir(token))) {
            correio.enviarLink(destinatario, token);
        }
    }

    @Transactional
    String confirmar(String token, String novaSenha) {
        String senha = ServicoConta.validarNovaSenha(novaSenha);
        long conta = redefinicoes.consumir(resumir(token))
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.BAD_REQUEST, "Link inválido ou expirado. Solicite um novo."));
        String email = redefinicoes.atualizarSenha(conta, codificador.encode(senha));
        sessoes.revogarTodasDaConta(conta);
        return email;
    }

    private static String resumir(String token) {
        try {
            return HexFormat.of().formatHex(MessageDigest.getInstance("SHA-256")
                    .digest(token.getBytes(StandardCharsets.US_ASCII)));
        } catch (NoSuchAlgorithmException exception) {
            throw new IllegalStateException(exception);
        }
    }
}
