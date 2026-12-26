package br.com.protagoniza.conta;

import java.net.URI;
import java.util.Locale;

import jakarta.servlet.http.HttpServletRequest;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Component;
import org.springframework.web.server.ResponseStatusException;

@Component
class ProtecaoCsrfSessao {

    static final String CABECALHO_SESSAO = "X-Protagoniza-Sessao";
    static final String VALOR_CABECALHO_SESSAO = "1";

    private final ConfiguracaoSessao configuracao;

    ProtecaoCsrfSessao(ConfiguracaoSessao configuracao) {
        this.configuracao = configuracao;
    }

    void validarRequisicaoComCookie(HttpServletRequest request) {
        if (!VALOR_CABECALHO_SESSAO.equals(request.getHeader(CABECALHO_SESSAO))) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Requisição de sessão inválida.");
        }
        String fetchSite = request.getHeader("Sec-Fetch-Site");
        if (fetchSite != null && !fetchSite.isBlank()) {
            String normalizado = fetchSite.strip().toLowerCase(Locale.ROOT);
            if (!normalizado.equals("same-origin") && !normalizado.equals("none")) {
                throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Origem não permitida para operação de sessão.");
            }
        }
        String origin = request.getHeader(HttpHeaders.ORIGIN);
        if (origin != null && !origin.isBlank()) {
            validarOrigem(origin, request);
            return;
        }
        String referer = request.getHeader(HttpHeaders.REFERER);
        if (referer != null && !referer.isBlank()) {
            validarOrigem(referer, request);
        }
    }

    private void validarOrigem(String cabecalho, HttpServletRequest request) {
        URI uri;
        try {
            uri = URI.create(cabecalho.strip());
        } catch (IllegalArgumentException exception) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Origem inválida.");
        }
        if (uri.getHost() == null || uri.getScheme() == null) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Origem inválida.");
        }
        String permitida = configuracao.origemPermitida();
        if (!permitida.isBlank()) {
            URI esperada = URI.create(permitida);
            if (!mesmaOrigem(uri, esperada.getScheme(), esperada.getHost(), portaEfetiva(esperada))) {
                throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Origem não autorizada.");
            }
            return;
        }
        String hostCabecalho = request.getHeader(HttpHeaders.HOST);
        String hostEsperado = request.getServerName();
        int portaEsperada = request.getServerPort();
        if (hostCabecalho != null && !hostCabecalho.isBlank()) {
            URI hostUri = URI.create("http://" + hostCabecalho.strip());
            if (hostUri.getHost() != null) {
                hostEsperado = hostUri.getHost();
                portaEsperada = hostUri.getPort();
            }
        }
        if (!uri.getHost().equalsIgnoreCase(hostEsperado)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Origem não corresponde ao servidor.");
        }
        if (portaEsperada > 0 && uri.getPort() > 0 && uri.getPort() != portaEsperada) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Porta da origem não corresponde ao servidor.");
        }
    }

    private static boolean mesmaOrigem(URI uri, String scheme, String host, int porta) {
        return uri.getScheme().equalsIgnoreCase(scheme)
                && uri.getHost().equalsIgnoreCase(host)
                && portaEfetiva(uri) == porta;
    }

    private static int portaEfetiva(URI uri) {
        if (uri.getPort() > 0) {
            return uri.getPort();
        }
        return "https".equalsIgnoreCase(uri.getScheme()) ? 443 : 80;
    }
}
