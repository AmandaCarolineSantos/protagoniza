package br.com.protagoniza.situacao;

import org.springframework.http.MediaType;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class ControladorStatus {

    @GetMapping(value = "/api/v1/status", produces = MediaType.APPLICATION_JSON_VALUE)
    public RespostaStatus consultarStatus() {
        return new RespostaStatus("UP");
    }
}
