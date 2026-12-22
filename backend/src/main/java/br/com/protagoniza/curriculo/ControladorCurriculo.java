package br.com.protagoniza.curriculo;

import java.io.IOException;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.stream.Collectors;

import br.com.protagoniza.catalogo.ConsultasCatalogo;
import br.com.protagoniza.catalogo.ConsultasCatalogo.TermoCompetencia;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestPart;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api/v1/resumes")
class ControladorCurriculo {

    private final ConsultasCatalogo catalog;

    ControladorCurriculo(ConsultasCatalogo catalog) {
        this.catalog = catalog;
    }

    @PostMapping(path = "/analyze", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    SugestoesCompetencias analisar(@RequestPart("file") MultipartFile file) {
        if (file.getSize() > ExtratorTextoCurriculoPdf.MAX_BYTES) {
            throw new ResponseStatusException(HttpStatus.CONTENT_TOO_LARGE, "O PDF excede o limite de processamento");
        }
        String nome = file.getOriginalFilename();
        if (nome == null || !nome.toLowerCase(Locale.ROOT).endsWith(".pdf")) {
            throw new ResponseStatusException(HttpStatus.UNPROCESSABLE_CONTENT, "Envie um arquivo com extensão .pdf");
        }
        String text;
        try (var stream = file.getInputStream()) {
            text = ExtratorTextoCurriculoPdf.extrair(stream.readNBytes(ExtratorTextoCurriculoPdf.MAX_BYTES + 1));
        } catch (ExcecaoCurriculoPdf exception) {
            throw switch (exception.motivo()) {
                case INVALID_PDF -> new ResponseStatusException(HttpStatus.UNPROCESSABLE_CONTENT, "PDF inválido ou protegido");
                case NO_TEXT -> new ResponseStatusException(HttpStatus.UNPROCESSABLE_CONTENT, "O PDF não tem texto extraível");
                case LIMIT_EXCEEDED -> new ResponseStatusException(HttpStatus.CONTENT_TOO_LARGE, "O PDF excede o limite de processamento");
            };
        } catch (IOException exception) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Não foi possível ler o arquivo");
        }

        Map<Long, List<TermoCompetencia>> bySkill = catalog.listarTermosCompetencias().stream().collect(Collectors.groupingBy(
                TermoCompetencia::skillId, LinkedHashMap::new, Collectors.toList()));
        List<IdentificadorCompetenciasCurriculo.TermosCompetencia> terms = bySkill.values().stream()
                .map(matches -> new IdentificadorCompetenciasCurriculo.TermosCompetencia(matches.getFirst().skillId(), matches.getFirst().name(),
                        matches.stream().map(TermoCompetencia::synonym).filter(java.util.Objects::nonNull).toList()))
                .toList();
        List<SugestaoCompetencia> suggestions = IdentificadorCompetenciasCurriculo.identificar(text, terms).stream()
                .map(id -> new SugestaoCompetencia(id, bySkill.get(id).getFirst().name()))
                .toList();
        return new SugestoesCompetencias(suggestions);
    }

    record SugestaoCompetencia(long id, String name) {
    }

    record SugestoesCompetencias(List<SugestaoCompetencia> skills) {
    }
}
