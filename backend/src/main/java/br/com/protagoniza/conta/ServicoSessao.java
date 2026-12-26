package br.com.protagoniza.conta;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.security.SecureRandom;
import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.util.Base64;
import java.util.HexFormat;
import java.util.UUID;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseCookie;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.stereotype.Service;
import org.springframework.transaction.PlatformTransactionManager;
import org.springframework.transaction.TransactionDefinition;
import org.springframework.transaction.support.TransactionTemplate;
import org.springframework.web.server.ResponseStatusException;

@Service
class ServicoSessao {

    static final String NOME_COOKIE_REFRESH = "protagoniza_refresh";
    static final String CAMINHO_COOKIE = "/api/v1";

    private final SecureRandom random = new SecureRandom();
    private final RepositorioSessoes sessoes;
    private final RepositorioContaUsuaria contas;
    private final TokensDeAcesso tokens;
    private final ConfiguracaoSessao configuracao;
    private final Clock relogio;
    private final TransactionTemplate transacao;

    ServicoSessao(
            RepositorioSessoes sessoes,
            RepositorioContaUsuaria contas,
            TokensDeAcesso tokens,
            ConfiguracaoSessao configuracao,
            Clock relogio,
            PlatformTransactionManager gerenciadorTransacao) {
        this.sessoes = sessoes;
        this.contas = contas;
        this.tokens = tokens;
        this.configuracao = configuracao;
        this.relogio = relogio;
        this.transacao = new TransactionTemplate(gerenciadorTransacao);
        this.transacao.setPropagationBehavior(TransactionDefinition.PROPAGATION_REQUIRED);
    }

    SessaoEmitida emitirNovaSessao(long contaId, int versaoSenha) {
        Instant agora = relogio.instant();
        Instant expiraEm = agora.plus(configuracao.duracaoMaxima());
        UUID id = UUID.randomUUID();
        UUID familiaId = UUID.randomUUID();
        String refreshToken = gerarTokenOpaco();
        String hash = resumir(refreshToken);

        transacao.executeWithoutResult(status -> sessoes.criar(id, contaId, familiaId, hash, agora, expiraEm));
        Jwt jwt = tokens.emitir(contaId, versaoSenha, familiaId, expiraEm);
        return new SessaoEmitida(jwt, refreshToken, expiraEm);
    }

    SessaoEmitida renovar(String refreshToken) {
        if (refreshToken == null || refreshToken.isBlank()) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Sessão expirada. Entre novamente.");
        }
        String hash = resumir(refreshToken);
        Instant agora = relogio.instant();

        ResultadoRenovacao resultado = transacao.execute(status -> {
            var registroOpt = sessoes.buscarPorHashParaAtualizacao(hash);
            if (registroOpt.isEmpty()) {
                return ResultadoRenovacao.invalida();
            }
            var registro = registroOpt.get();
            if (registro.revogadoEm() != null || registro.substituidoPor() != null) {
                // Reutilização de refresh token já rotacionado/revogado: compromete a família inteira.
                sessoes.revogarFamilia(registro.familiaId(), agora);
                return ResultadoRenovacao.invalida();
            }
            if (!registro.expiraEm().isAfter(agora)) {
                sessoes.revogarFamilia(registro.familiaId(), agora);
                return ResultadoRenovacao.invalida();
            }
            var contaOpt = contas.findById(registro.contaId());
            if (contaOpt.isEmpty()) {
                sessoes.revogarFamilia(registro.familiaId(), agora);
                return ResultadoRenovacao.invalida();
            }
            UUID novoId = UUID.randomUUID();
            String novoRefresh = gerarTokenOpaco();
            sessoes.criar(novoId, registro.contaId(), registro.familiaId(), resumir(novoRefresh), agora, registro.expiraEm());
            sessoes.marcarSubstituida(registro.id(), novoId, agora);
            Jwt jwt = tokens.emitir(contaOpt.get().id(), contaOpt.get().versaoSenha(), registro.familiaId(), registro.expiraEm());
            return ResultadoRenovacao.valida(new SessaoEmitida(jwt, novoRefresh, registro.expiraEm()));
        });

        if (resultado == null || resultado.sessao() == null) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Sessão expirada. Entre novamente.");
        }
        return resultado.sessao();
    }

    void revogarPorCookie(String refreshToken) {
        if (refreshToken == null || refreshToken.isBlank()) {
            return;
        }
        transacao.executeWithoutResult(status -> sessoes.revogarFamiliaPorHash(resumir(refreshToken), relogio.instant()));
    }

    void revogarFamilia(UUID familiaId) {
        if (familiaId == null) {
            return;
        }
        transacao.executeWithoutResult(status -> sessoes.revogarFamilia(familiaId, relogio.instant()));
    }

    void revogarTodasDaConta(long contaId) {
        sessoes.revogarTodasDaConta(contaId, relogio.instant());
    }

    ResponseCookie criarCookieRefresh(String refreshToken, Instant expiraEm) {
        Duration restante = Duration.between(relogio.instant(), expiraEm);
        long segundos = Math.max(1, restante.toSeconds());
        return ResponseCookie.from(NOME_COOKIE_REFRESH, refreshToken)
                .httpOnly(true)
                .secure(configuracao.cookieSeguro())
                .sameSite(configuracao.sameSite())
                .path(CAMINHO_COOKIE)
                .maxAge(segundos)
                .build();
    }

    ResponseCookie limparCookieRefresh() {
        return ResponseCookie.from(NOME_COOKIE_REFRESH, "")
                .httpOnly(true)
                .secure(configuracao.cookieSeguro())
                .sameSite(configuracao.sameSite())
                .path(CAMINHO_COOKIE)
                .maxAge(0)
                .build();
    }

    private String gerarTokenOpaco() {
        byte[] aleatorio = new byte[32];
        random.nextBytes(aleatorio);
        return Base64.getUrlEncoder().withoutPadding().encodeToString(aleatorio);
    }

    static String resumir(String token) {
        try {
            return HexFormat.of().formatHex(MessageDigest.getInstance("SHA-256")
                    .digest(token.getBytes(StandardCharsets.US_ASCII)));
        } catch (NoSuchAlgorithmException exception) {
            throw new IllegalStateException(exception);
        }
    }

    record SessaoEmitida(Jwt jwt, String refreshToken, Instant expiraEm) {}

    private record ResultadoRenovacao(SessaoEmitida sessao) {
        static ResultadoRenovacao invalida() {
            return new ResultadoRenovacao(null);
        }

        static ResultadoRenovacao valida(SessaoEmitida sessao) {
            return new ResultadoRenovacao(sessao);
        }
    }
}
