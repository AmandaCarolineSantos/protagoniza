package br.com.protagoniza.orientacao;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

import br.com.protagoniza.orientacao.ControladorOrientacao.Afinidade;
import br.com.protagoniza.orientacao.ControladorOrientacao.Pergunta;
import br.com.protagoniza.orientacao.ControladorOrientacao.Resposta;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Isolation;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import static br.com.protagoniza.orientacao.ControladorOrientacao.ALTERNATIVAS_POR_PERGUNTA;
import static br.com.protagoniza.orientacao.ControladorOrientacao.TOTAL_PERGUNTAS;

@Service
class ServicoOrientacao {

    private final RepositorioOrientacao questionario;

    ServicoOrientacao(RepositorioOrientacao questionario) {
        this.questionario = questionario;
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

    @Transactional(readOnly = true, isolation = Isolation.REPEATABLE_READ)
    List<Afinidade> calcularAfinidades(List<Resposta> respostas) {
        List<Pergunta> perguntas = listarPerguntas();
        if (perguntas.isEmpty()) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "O questionário ainda não foi configurado");
        }
        Map<Long, Long> escolhas = new HashMap<>();
        for (Resposta resposta : respostas) {
            if (escolhas.putIfAbsent(resposta.perguntaId(), resposta.alternativaId()) != null) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Envie uma única resposta por pergunta");
            }
        }
        if (escolhas.size() != perguntas.size() || perguntas.stream().anyMatch(pergunta ->
                pergunta.alternativas().stream().noneMatch(alternativa ->
                        Long.valueOf(alternativa.id()).equals(escolhas.get(pergunta.id()))))) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Responda às perguntas ativas com suas alternativas válidas");
        }
        return questionario.somarPontosPorArea(escolhas.values());
    }
}
