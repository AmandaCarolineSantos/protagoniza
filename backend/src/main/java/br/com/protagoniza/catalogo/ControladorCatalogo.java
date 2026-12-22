package br.com.protagoniza.catalogo;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.Size;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/catalog")
class ControladorCatalogo {

    private final ConsultasCatalogo catalog;

    ControladorCatalogo(ConsultasCatalogo catalog) {
        this.catalog = catalog;
    }

    @GetMapping("/areas")
    ConsultasCatalogo.PaginaCatalogo listarAreas(@RequestParam(defaultValue = "0") @Min(0) int page) {
        return catalog.listarAreas(page);
    }

    @GetMapping("/areas/{id}/professions")
    ConsultasCatalogo.PaginaCatalogo listarProfissoes(@PathVariable long id, @RequestParam(defaultValue = "0") @Min(0) int page) {
        return catalog.listarProfissoes(id, page);
    }

    @GetMapping("/skills")
    ConsultasCatalogo.PaginaCatalogo listarCompetencias(@RequestParam(defaultValue = "0") @Min(0) int page,
                                                        @RequestParam(name = "q", defaultValue = "") @Size(max = 150) String busca) {
        return catalog.listarCompetencias(page, busca.strip());
    }
}
