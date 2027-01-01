package br.com.protagoniza.oportunidade;

import java.net.URI;
import java.net.SocketTimeoutException;
import java.net.http.HttpTimeoutException;
import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Locale;
import java.util.Objects;
import java.util.Set;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.annotation.JsonProperty;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientException;
import org.springframework.web.client.RestClientResponseException;
import org.springframework.web.server.ResponseStatusException;

final class FonteVagasJooble implements FonteVagas {

    private static final int TAMANHO_PAGINA = 20;

    private final RestClient client;
    private final String apiKey;

    FonteVagasJooble(RestClient client, String apiKey) {
        this.client = client;
        this.apiKey = apiKey;
    }

    @Override
    public ResultadosBuscaVagas buscar(String profession, String location, int page) {
        RespostaJooble response;
        try {
            response = client.post().uri("/api/{key}", apiKey)
                    .contentType(MediaType.APPLICATION_JSON)
                    .body(new ConsultaVagas(profession, location, page, TAMANHO_PAGINA))
                    .retrieve().body(RespostaJooble.class);
        } catch (RestClientResponseException exception) {
            if (exception.getStatusCode().value() == 429) {
                throw new ResponseStatusException(HttpStatus.SERVICE_UNAVAILABLE, "O provedor atingiu o limite de consultas");
            }
            if (exception.getStatusCode().value() == 403 || exception.getStatusCode().value() == 401) {
                throw new ResponseStatusException(HttpStatus.SERVICE_UNAVAILABLE, "O provedor recusou a credencial configurada");
            }
            if (exception.getStatusCode().is5xxServerError()) {
                throw new ResponseStatusException(HttpStatus.SERVICE_UNAVAILABLE, "O provedor de vagas está indisponível");
            }
            throw new ResponseStatusException(HttpStatus.BAD_GATEWAY, "O provedor de vagas recusou a consulta");
        } catch (RestClientException exception) {
            if (exception.contains(HttpTimeoutException.class) || exception.contains(SocketTimeoutException.class)) {
                throw new ResponseStatusException(HttpStatus.SERVICE_UNAVAILABLE, "A consulta ao provedor excedeu o tempo limite");
            }
            throw new ResponseStatusException(HttpStatus.SERVICE_UNAVAILABLE, "O provedor de vagas está indisponível");
        }

        if (response == null || response.jobs() == null || response.totalCount() == null || response.totalCount() < 0) {
            throw new ResponseStatusException(HttpStatus.BAD_GATEWAY, "O provedor retornou uma resposta incompleta");
        }
        List<OportunidadeProfissional> vagasDeduplicadas = deduplicarVagas(response.jobs());
        return new ResultadosBuscaVagas(response.totalCount(), vagasDeduplicadas,
                (long) page * TAMANHO_PAGINA < response.totalCount());
    }

    /**
     * Remove duplicidades evidentes na mesma página preservando a ordem original, sem alterar reportedTotal.
     * Prioriza: (1) identificador do provedor, (2) URL canônica, (3) combinação normalizada de
     * título + empresa + localização + descrição + data de publicação (preservando vagas distintas
     * que compartilham título/empresa/localização mas diferem em publicação, descrição ou ID).
     */
    List<OportunidadeProfissional> deduplicarVagas(List<VagaJooble> jobs) {
        List<OportunidadeProfissional> resultado = new ArrayList<>();
        Set<String> idsVistos = new HashSet<>();
        Set<String> urlsVistas = new HashSet<>();
        Set<String> assinaturasVistas = new HashSet<>();

        for (VagaJooble job : jobs) {
            if (job == null) {
                continue;
            }
            OportunidadeProfissional convertida = converterVaga(job);
            if (convertida == null) {
                continue;
            }
            String idProvedor = limparOpcional(job.id());
            if (idProvedor != null && !idsVistos.add(idProvedor)) {
                continue;
            }
            String urlCanonica = canonicalizarUrl(convertida.listingUrl());
            if (urlCanonica != null && !urlsVistas.add(urlCanonica)) {
                continue;
            }
            // Fallback por assinatura completa somente quando o provedor não forneceu ID
            if (idProvedor == null && convertida.description() != null) {
                String assinatura = chaveNormalizada(convertida);
                if (!assinaturasVistas.add(assinatura)) {
                    continue;
                }
            }
            resultado.add(convertida);
        }
        return List.copyOf(resultado);
    }

    private static String canonicalizarUrl(URI uri) {
        if (uri == null) {
            return null;
        }
        String host = uri.getHost() == null ? "" : uri.getHost().toLowerCase(Locale.ROOT);
        String path = uri.getPath() == null ? "" : uri.getPath();
        String query = uri.getQuery();
        String queryLimpa = "";
        if (query != null && !query.isBlank()) {
            List<String> partes = new ArrayList<>();
            for (String par : query.split("&")) {
                String chave = par.contains("=") ? par.substring(0, par.indexOf('=')) : par;
                if (!chave.toLowerCase(Locale.ROOT).startsWith("utm_")) {
                    partes.add(par);
                }
            }
            queryLimpa = String.join("&", partes);
        }
        return host + path + (queryLimpa.isEmpty() ? "" : "?" + queryLimpa);
    }

    private static String chaveNormalizada(OportunidadeProfissional vaga) {
        return String.join("|",
                normTexto(vaga.title()),
                normTexto(vaga.company()),
                normTexto(vaga.location()),
                normTexto(vaga.description()),
                normTexto(vaga.publishedAt()));
    }

    private static String normTexto(String valor) {
        if (valor == null) {
            return "";
        }
        return valor.strip().toLowerCase(Locale.ROOT).replaceAll("\\s+", " ");
    }

    private OportunidadeProfissional converterVaga(VagaJooble job) {
        if (job.title() == null || job.title().isBlank() || job.link() == null) {
            return null;
        }
        try {
            URI link = URI.create(job.link());
            String host = link.getHost();
            if (!"https".equalsIgnoreCase(link.getScheme()) || host == null || link.getUserInfo() != null) {
                return null;
            }
            String domain = host.toLowerCase(Locale.ROOT);
            if (!domain.equals("jooble.org") && !domain.endsWith(".jooble.org")) {
                return null;
            }
            String empresa = limparOpcional(job.company());
            String local = limparOpcional(job.location());
            String origem = limparOpcional(job.source());
            String descricao = limparDescricao(job.snippet());
            String remuneracao = limparOpcional(job.salary());
            String dataPublicacao = extrairDataPublicacao(job.updated());
            return new OportunidadeProfissional(job.title().strip(), empresa, local, origem, link, descricao, remuneracao, dataPublicacao);
        } catch (IllegalArgumentException exception) {
            return null;
        }
    }

    private static String limparOpcional(String valor) {
        if (valor == null) {
            return null;
        }
        String limpo = valor.strip();
        return limpo.isEmpty() ? null : limpo;
    }

    private static String limparDescricao(String valor) {
        String limpo = limparOpcional(valor);
        if (limpo == null) {
            return null;
        }
        String semHtml = limpo.replaceAll("<[^>]+>", " ")
                .replace("&nbsp;", " ")
                .replace("&amp;", "&")
                .replace("&quot;", "\"")
                .replace("&#39;", "'")
                .replace("&lt;", "<")
                .replace("&gt;", ">")
                .replaceAll("\\s+", " ")
                .strip();
        return semHtml.isEmpty() ? null : semHtml;
    }

    private static String extrairDataPublicacao(String updated) {
        String limpo = limparOpcional(updated);
        if (limpo == null || limpo.length() < 10) {
            return null;
        }
        String data = limpo.substring(0, 10);
        return data.matches("\\d{4}-\\d{2}-\\d{2}") ? data : null;
    }

    record ConsultaVagas(String keywords, String location, int page, @JsonProperty("ResultOnPage") int tamanhoPagina) {
    }

    @JsonIgnoreProperties(ignoreUnknown = true)
    record RespostaJooble(Integer totalCount, List<VagaJooble> jobs) {
    }

    @JsonIgnoreProperties(ignoreUnknown = true)
    record VagaJooble(String id, String title, String company, String location, String source, String link,
                      String snippet, String salary, String updated) {
    }
}
