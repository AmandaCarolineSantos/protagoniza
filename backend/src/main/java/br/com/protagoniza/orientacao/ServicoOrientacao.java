package br.com.protagoniza.orientacao;

import java.time.Clock;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

import br.com.protagoniza.orientacao.ControladorOrientacao.Afinidade;
import br.com.protagoniza.orientacao.ControladorOrientacao.Pergunta;
import br.com.protagoniza.orientacao.ControladorOrientacao.ProgressoOrientacao;
import br.com.protagoniza.orientacao.ControladorOrientacao.Resposta;
import br.com.protagoniza.orientacao.ControladorOrientacao.RespostaSalva;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import static br.com.protagoniza.orientacao.ControladorOrientacao.ALTERNATIVAS_POR_PERGUNTA;
import static br.com.protagoniza.orientacao.ControladorOrientacao.TOTAL_PERGUNTAS;

@Service
class ServicoOrientacao {

    private final RepositorioOrientacao questionario;
    private final Clock relogio;

    ServicoOrientacao(RepositorioOrientacao questionario, Clock relogio) {
        this.questionario = questionario;
        this.relogio = relogio;
    }

    List<Pergunta> listarPerguntas() {
        List<Pergunta> perguntas = questionario.listarPerguntasAtivas(TOTAL_PERGUNTAS + 1);
        if (!perguntas.isEmpty() && perguntas.size() != TOTAL_PERGUNTAS) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "O questionário precisa de 24 perguntas ativas");
        }
        if (perguntas.stream().anyMatch(pergunta -> pergunta.alternativas().size() != ALTERNATIVAS_POR_PERGUNTA)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT,
                    "Cada pergunta ativa precisa ter exatamente 4 alternativas");
        }
        return perguntas;
    }

    @Transactional(readOnly = true)
    ProgressoOrientacao consultarProgresso(long contaId) {
        return questionario.buscarProgresso(contaId)
                .map(progresso -> new ProgressoOrientacao(
                        progresso.estado(),
                        Math.min(Math.max(progresso.etapaAtual(), 0), TOTAL_PERGUNTAS - 1),
                        progresso.revisaoPendente(),
                        progresso.atualizadoEm(),
                        progresso.concluidoEm(),
                        questionario.listarRespostas(contaId),
                        questionario.listarResultado(contaId)))
                .orElseGet(() -> new ProgressoOrientacao("NOT_STARTED", 0, false, null, null, List.of(), List.of()));
    }

    @Transactional
    RespostaSalva salvarResposta(long contaId, long perguntaId, long alternativaId, Integer etapaAtual, Long versaoBase) {
        if (etapaAtual != null && (etapaAtual < 0 || etapaAtual >= TOTAL_PERGUNTAS)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Etapa inválida para o questionário");
        }
        if (versaoBase != null && versaoBase < 0) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Versão base inválida");
        }
        questionario.bloquearContaNaTransacao(contaId);
        List<Pergunta> perguntas = listarPerguntas();
        if (perguntas.isEmpty()) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "O questionário ainda não foi configurado");
        }
        Pergunta pergunta = perguntas.stream()
                .filter(item -> item.id() == perguntaId)
                .findFirst()
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.BAD_REQUEST, "Pergunta inexistente ou inativa"));
        boolean alternativaValida = pergunta.alternativas().stream()
                .anyMatch(alternativa -> alternativa.id() == alternativaId);
        if (!alternativaValida) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "A alternativa informada não pertence a esta pergunta");
        }
        var estado = questionario.salvarResposta(contaId, perguntaId, alternativaId, etapaAtual, versaoBase, relogio.instant());
        return new RespostaSalva(
                perguntaId,
                estado.alternativaPersistida(),
                estado.versao(),
                estado.totalRespondidas(),
                estado.revisaoPendente(),
                estado.atualizadoEm());
    }

    @Transactional
    void atualizarEtapa(long contaId, int etapaAtual) {
        if (etapaAtual < 0 || etapaAtual >= TOTAL_PERGUNTAS) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Etapa inválida para o questionário");
        }
        questionario.bloquearContaNaTransacao(contaId);
        questionario.atualizarEtapa(contaId, etapaAtual, relogio.instant());
    }

    @Transactional
    List<Afinidade> calcularAfinidades(long contaId, List<Resposta> respostasInformadas) {
        questionario.bloquearContaNaTransacao(contaId);
        List<Pergunta> perguntas = listarPerguntas();
        if (perguntas.isEmpty()) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "O questionário ainda não foi configurado");
        }
        List<Resposta> origem = (respostasInformadas == null || respostasInformadas.isEmpty())
                ? questionario.listarRespostas(contaId)
                : respostasInformadas;
        Map<Long, Long> escolhas = new HashMap<>();
        for (Resposta resposta : origem) {
            if (escolhas.putIfAbsent(resposta.perguntaId(), resposta.alternativaId()) != null) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Envie uma única resposta por pergunta");
            }
        }
        if (escolhas.size() != perguntas.size() || perguntas.stream().anyMatch(pergunta ->
                pergunta.alternativas().stream().noneMatch(alternativa ->
                        Long.valueOf(alternativa.id()).equals(escolhas.get(pergunta.id()))))) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Responda às perguntas ativas com suas alternativas válidas");
        }
        List<Afinidade> afinidades = questionario.somarPontosPorArea(escolhas.values());
        questionario.salvarConclusao(contaId, escolhas, afinidades, relogio.instant());
        return afinidades;
    }

    @Transactional
    void reiniciar(long contaId) {
        questionario.bloquearContaNaTransacao(contaId);
        questionario.reiniciar(contaId);
    }
}
