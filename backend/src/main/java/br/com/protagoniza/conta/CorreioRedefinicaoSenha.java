package br.com.protagoniza.conta;

import java.net.URI;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Component;

@Component
@ConditionalOnProperty(name = "protagoniza.recuperacao.ativa", havingValue = "true")
class CorreioRedefinicaoSenha {
    private final JavaMailSender correio;
    private final String remetente;
    private final String origem;

    CorreioRedefinicaoSenha(JavaMailSender correio,
                           @Value("${protagoniza.recuperacao.remetente:}") String remetente,
                           @Value("${protagoniza.recuperacao.origem:}") URI origem) {
        String host = origem.getHost();
        boolean loopback = "localhost".equalsIgnoreCase(host) || "127.0.0.1".equals(host);
        boolean esquemaValido = "https".equalsIgnoreCase(origem.getScheme())
                || (loopback && "http".equalsIgnoreCase(origem.getScheme()));
        if (remetente.isBlank() || host == null || !esquemaValido || origem.getUserInfo() != null
                || origem.getRawQuery() != null || origem.getRawFragment() != null
                || (!origem.getPath().isEmpty() && !"/".equals(origem.getPath()))) {
            throw new IllegalArgumentException("Configure o remetente e a origem pública da recuperação de senha");
        }
        this.correio = correio;
        this.remetente = remetente;
        this.origem = origem.toString().replaceFirst("/$", "");
    }

    void enviarLink(String email, String token) {
        enviar(email, "Redefina sua senha do Protagoniza",
                "Use este link para escolher uma nova senha. Ele expira em 30 minutos.\n\n"
                + origem + "/redefinir-senha#token=" + token
                + "\n\nSe você não pediu a alteração, ignore este e-mail.");
    }

    void avisarAlteracao(String email) {
        enviar(email, "Sua senha do Protagoniza foi alterada",
                "A senha da sua conta foi alterada. Se você não fez essa alteração, solicite um novo link de recuperação.");
    }

    private void enviar(String email, String assunto, String texto) {
        SimpleMailMessage mensagem = new SimpleMailMessage();
        mensagem.setFrom(remetente);
        mensagem.setTo(email);
        mensagem.setSubject(assunto);
        mensagem.setText(texto);
        correio.send(mensagem);
    }
}
