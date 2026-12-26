package br.com.protagoniza.orientacao;

import java.time.Instant;
import java.util.List;

import jakarta.validation.Valid;
import jakarta.validation.constraints.AssertTrue;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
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

    @GetMapping("/progresso")
    ProgressoOrientacao consultarProgresso(@AuthenticationPrincipal Jwt jwt) {
        return orientacao.consultarProgresso(Long.parseLong(jwt.getSubject()));
    }

    @PutMapping("/respostas/{perguntaId}")
    RespostaSalva salvarResposta(
            @AuthenticationPrincipal Jwt jwt,
            @PathVariable @Positive long perguntaId,
            @Valid @RequestBody EscolhaAlternativa dados) {
        return orientacao.salvarResposta(
                Long.parseLong(jwt.getSubject()),
                perguntaId,
                dados.alternativaId(),
                dados.etapaAtual(),
                dados.versaoBase());
    }

    @PutMapping("/progresso/etapa")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void atualizarEtapa(
            @AuthenticationPrincipal Jwt jwt,
            @Valid @RequestBody AtualizacaoEtapa dados) {
        orientacao.atualizarEtapa(Long.parseLong(jwt.getSubject()), dados.etapaAtual());
    }

    @PostMapping("/afinidades")
    ResultadoOrientacao calcularAfinidades(
            @AuthenticationPrincipal Jwt jwt,
            @Valid @RequestBody(required = false) DadosRespostas dados) {
        List<Resposta> respostas = dados == null ? null : dados.respostas();
        return new ResultadoOrientacao(orientacao.calcularAfinidades(Long.parseLong(jwt.getSubject()), respostas));
    }

    @PostMapping("/reiniciar")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void reiniciar(
            @AuthenticationPrincipal Jwt jwt,
            @Valid @RequestBody ConfirmacaoReinicio dados) {
        orientacao.reiniciar(Long.parseLong(jwt.getSubject()));
    }

    record Questionario(List<Pergunta> perguntas) {}

    record Pergunta(long id, String texto, List<Alternativa> alternativas) {}

    record Alternativa(long id, String texto) {}

    record DadosRespostas(@Size(min = 1, max = TOTAL_PERGUNTAS) List<@NotNull @Valid Resposta> respostas) {}

    record Resposta(@Positive long perguntaId, @Positive long alternativaId, Long versao) {
        Resposta(long perguntaId, long alternativaId) {
            this(perguntaId, alternativaId, null);
        }
    }

    record EscolhaAlternativa(
            @Positive long alternativaId,
            @Min(0) @Max(TOTAL_PERGUNTAS - 1) Integer etapaAtual,
            @Min(0) Long versaoBase) {}

    record AtualizacaoEtapa(@Min(0) @Max(TOTAL_PERGUNTAS - 1) int etapaAtual) {}

    record ConfirmacaoReinicio(@AssertTrue boolean confirmado) {}

    record RespostaSalva(
            long perguntaId,
            long alternativaId,
            long versao,
            int totalRespondidas,
            boolean revisaoPendente,
            Instant atualizadoEm) {}

    record ProgressoOrientacao(
            String estado,
            int etapaAtual,
            boolean revisaoPendente,
            Instant atualizadoEm,
            Instant concluidoEm,
            List<Resposta> respostas,
            List<Afinidade> resultado) {}

    record ResultadoOrientacao(List<Afinidade> areas) {}

    /** {@code pontos} é a soma bruta; {@code indice} é a normalização de 0 a 100 (ver NormalizacaoAfinidade). */
    record Afinidade(long areaId, String nome, long pontos, int indice) {}
}
