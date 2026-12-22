package br.com.protagoniza.orientacao;

import java.util.List;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/orientacao")
class ControladorOrientacao {

    static final int TOTAL_PERGUNTAS = 24;
    static final int ALTERNATIVAS_POR_PERGUNTA = 4;

    private final ServicoOrientacao orientacao;

    ControladorOrientacao(ServicoOrientacao orientacao) {
        this.orientacao = orientacao;
    }

    @GetMapping("/questionario")
    Questionario consultarQuestionario() {
        return new Questionario(orientacao.listarPerguntas());
    }

    @PostMapping("/afinidades")
    ResultadoOrientacao calcularAfinidades(@Valid @RequestBody DadosRespostas dados) {
        return new ResultadoOrientacao(orientacao.calcularAfinidades(dados.respostas()));
    }

    record Questionario(List<Pergunta> perguntas) {}

    record Pergunta(long id, String texto, List<Alternativa> alternativas) {}

    record Alternativa(long id, String texto) {}

    record DadosRespostas(@NotNull @Size(min = 1, max = TOTAL_PERGUNTAS) List<@NotNull @Valid Resposta> respostas) {}

    record Resposta(@Positive long perguntaId, @Positive long alternativaId) {}

    record ResultadoOrientacao(List<Afinidade> areas) {}

    /** {@code pontos} é a soma bruta; {@code indice} é a normalização de 0 a 100 (ver NormalizacaoAfinidade). */
    record Afinidade(long areaId, String nome, long pontos, int indice) {}
}
