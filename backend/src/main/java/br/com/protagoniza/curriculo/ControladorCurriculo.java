package br.com.protagoniza.curriculo;

import java.io.IOException;
import java.util.Locale;

import br.com.protagoniza.curriculo.ServicoAnaliseCurriculo.ResultadoAnaliseCurriculo;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestPart;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api/v1/resumes")
class ControladorCurriculo {

    private final ServicoAnaliseCurriculo analise;

    ControladorCurriculo(ServicoAnaliseCurriculo analise) {
        this.analise = analise;
    }

    @PostMapping(path = "/analyze", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    ResultadoAnaliseCurriculo analisar(@AuthenticationPrincipal Jwt jwt, @RequestPart("file") MultipartFile file) {
        if (file.getSize() > ExtratorTextoCurriculoPdf.MAX_BYTES) {
            throw new ResponseStatusException(HttpStatus.CONTENT_TOO_LARGE, "O PDF excede o limite de processamento");
        }
        String nome = file.getOriginalFilename();
        if (nome == null || !nome.toLowerCase(Locale.ROOT).endsWith(".pdf")) {
            throw new ResponseStatusException(HttpStatus.UNPROCESSABLE_CONTENT, "Envie um arquivo com extensão .pdf");
        }
        byte[] bytes;
        try (var stream = file.getInputStream()) {
            bytes = stream.readNBytes(ExtratorTextoCurriculoPdf.MAX_BYTES + 1);
        } catch (IOException exception) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Não foi possível ler o arquivo");
        }
        try {
            return analise.analisar(Long.parseLong(jwt.getSubject()), bytes);
        } catch (ExcecaoCurriculoPdf exception) {
            throw switch (exception.motivo()) {
                case INVALID_PDF -> new ResponseStatusException(HttpStatus.UNPROCESSABLE_CONTENT, "PDF inválido ou protegido");
                case NO_TEXT -> new ResponseStatusException(HttpStatus.UNPROCESSABLE_CONTENT, "O PDF não tem texto extraível");
                case LIMIT_EXCEEDED -> new ResponseStatusException(HttpStatus.CONTENT_TOO_LARGE, "O PDF excede o limite de processamento");
            };
        }
    }
}
