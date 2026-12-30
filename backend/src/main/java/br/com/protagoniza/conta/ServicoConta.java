package br.com.protagoniza.conta;

import java.text.Normalizer;
import java.util.Locale;

import org.springframework.http.HttpStatus;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.transaction.support.TransactionSynchronization;
import org.springframework.transaction.support.TransactionSynchronizationManager;
import org.springframework.web.server.ResponseStatusException;

@Service
class ServicoConta {

    private final RepositorioContaUsuaria accounts;
    private final RepositorioPrivacidadeConta privacidade;
    private final PasswordEncoder passwordEncoder;
    private final AuthenticationManager authenticationManager;
    private final ServicoSessao sessoes;
    private final RegistroExclusoesConta registroExclusoes;

    ServicoConta(RepositorioContaUsuaria accounts, RepositorioPrivacidadeConta privacidade,
                   PasswordEncoder passwordEncoder, AuthenticationManager authenticationManager,
                   ServicoSessao sessoes, RegistroExclusoesConta registroExclusoes) {
        this.accounts = accounts;
        this.privacidade = privacidade;
        this.passwordEncoder = passwordEncoder;
        this.authenticationManager = authenticationManager;
        this.sessoes = sessoes;
        this.registroExclusoes = registroExclusoes;
    }

    @Transactional
    void cadastrar(ControladorConta.DadosCadastro input) {
        String email = normalizarEmail(input.email());
        String password = validarNovaSenha(input.password());

        privacidade.cadastrarSeAusente(email, passwordEncoder.encode(password), input.name().strip());
    }

    @Transactional
    void excluir(long id, String senha) {
        String normalizada = Normalizer.normalize(senha, Normalizer.Form.NFC);
        if (accounts.findById(id)
                .filter(conta -> passwordEncoder.matches(normalizada, conta.hashSenha()))
                .filter(conta -> privacidade.excluir(id, conta.hashSenha())).isEmpty()) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Não foi possível confirmar sua senha.");
        }
        if (TransactionSynchronizationManager.isSynchronizationActive()) {
            TransactionSynchronizationManager.registerSynchronization(new TransactionSynchronization() {
                @Override
                public void beforeCommit(boolean readOnly) {
                    registroExclusoes.registrar(id);
                }
            });
        } else {
            registroExclusoes.registrar(id);
        }
    }

    ServicoSessao.SessaoEmitida autenticar(ControladorConta.CredenciaisAcesso input) {
        String email = normalizarEmail(input.email());
        var credentials = UsernamePasswordAuthenticationToken.unauthenticated(email,
                Normalizer.normalize(input.password(), Normalizer.Form.NFC));
        try {
            authenticationManager.authenticate(credentials);
        } catch (BadCredentialsException exception) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Credenciais inválidas");
        }

        ContaUsuaria account = accounts.findByEmail(email).orElseThrow();
        return sessoes.emitirNovaSessao(account.id(), account.versaoSenha());
    }

    static String normalizarEmail(String email) {
        return email.strip().toLowerCase(Locale.ROOT);
    }

    static final int TAMANHO_MINIMO_SENHA = 12;
    static final int TAMANHO_MAXIMO_SENHA = 128;
    static final String MENSAGEM_TAMANHO_SENHA = "Use entre 12 e 128 caracteres.";

    static String validarNovaSenha(String valor) {
        String senha = Normalizer.normalize(valor, Normalizer.Form.NFC);
        int tamanho = senha.codePointCount(0, senha.length());
        if (tamanho < TAMANHO_MINIMO_SENHA || tamanho > TAMANHO_MAXIMO_SENHA) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, MENSAGEM_TAMANHO_SENHA);
        }
        return senha;
    }
}
