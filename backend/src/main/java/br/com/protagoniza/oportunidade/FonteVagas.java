package br.com.protagoniza.oportunidade;

import java.net.URI;
import java.util.List;

interface FonteVagas {

    ResultadosBuscaVagas buscar(String profession, String location, int page);

    record OportunidadeProfissional(String title, String company, String location, String source, URI listingUrl,
                                     String description, String salary, String publishedAt) {
    }

    record ResultadosBuscaVagas(int reportedTotal, List<OportunidadeProfissional> items, boolean hasNext) {
    }
}
