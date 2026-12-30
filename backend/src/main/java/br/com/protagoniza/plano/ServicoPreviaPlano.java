package br.com.protagoniza.plano;

import java.util.List;
import java.util.Map;
import java.util.OptionalLong;
import java.util.Set;
import java.util.stream.Collectors;

import br.com.protagoniza.curso.DisponibilidadeCursos;
import br.com.protagoniza.plano.ControladorPreviaPlano.CompetenciaNecessaria;
import br.com.protagoniza.plano.ControladorPreviaPlano.EstimativaPlano;
import br.com.protagoniza.plano.ControladorPreviaPlano.ObjetivoProfissional;
import br.com.protagoniza.plano.ControladorPreviaPlano.OpcaoCapacitacao;
import br.com.protagoniza.plano.ControladorPreviaPlano.PreviaPlano;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Isolation;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
@Transactional(readOnly = true, isolation = Isolation.REPEATABLE_READ)
class ServicoPreviaPlano {

    private final RepositorioPreviaPlano planos;
    private final DisponibilidadeCursos disponibilidade;

    ServicoPreviaPlano(RepositorioPreviaPlano planos, DisponibilidadeCursos disponibilidade) {
        this.planos = planos;
        this.disponibilidade = disponibilidade;
    }

    PreviaPlano consultarPrevia(long userId) {
        ObjetivoProfissional target = planos.consultarObjetivo(userId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.CONFLICT, "Selecione a profissão desejada no perfil"));
        List<CompetenciaNecessaria> required = planos.listarCompetenciasDaProfissao(target.id());
        if (required.isEmpty()) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "A profissão ainda não tem competências cadastradas");
        }

        Set<Long> confirmed = planos.listarCompetenciasConfirmadas(userId);
        Set<Long> requiredIds = required.stream().map(CompetenciaNecessaria::id).collect(Collectors.toSet());
        Set<Long> missing = Set.copyOf(CalculoPlanoDesenvolvimento.identificarCompetenciasEmFalta(requiredIds, confirmed));
        List<CompetenciaNecessaria> gaps = required.stream().filter(skill -> missing.contains(skill.id())).toList();
        List<CompetenciaNecessaria> existing = required.stream().filter(skill -> !missing.contains(skill.id())).toList();
        var hoje = disponibilidade.hoje();
        return new PreviaPlano(target, existing, gaps, planos.listarCursos(missing, hoje),
                planos.listarMetas(userId, target.id()),
                planos.listarCompetenciasComOfertasEncerradas(missing, hoje));
    }

    /**
     * Gera uma meta por competência faltante da profissão desejada. A operação é idempotente:
     * competências já cobertas por uma meta do plano não geram metas duplicadas. Funciona para qualquer
     * profissão porque usa apenas as relações profissão-competência do banco.
     */
    @Transactional(isolation = Isolation.READ_COMMITTED)
    PreviaPlano gerarPlano(long userId) {
        PreviaPlano previa = consultarPrevia(userId);
        planos.bloquearGeracaoDePlano(userId);
        long planoId = planos.obterOuCriarPlano(userId, previa.target().id());
        for (CompetenciaNecessaria competencia : previa.missingSkills()) {
            planos.criarMetaSeAusente(userId, planoId, PREFIXO_META + competencia.name());
        }
        return consultarPrevia(userId);
    }

    private static final String PREFIXO_META = "Desenvolver competência: ";

    EstimativaPlano estimar(long userId, List<Long> cursosSelecionados) {
        PreviaPlano previa = consultarPrevia(userId);
        Map<Long, OpcaoCapacitacao> cursos = previa.courses().stream()
                .collect(Collectors.toMap(OpcaoCapacitacao::id, curso -> curso, (primeiro, repetido) -> primeiro));
        Set<Long> ids = Set.copyOf(cursosSelecionados);
        if (!cursos.keySet().containsAll(ids)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Selecione somente cursos disponíveis na prévia");
        }
        List<Integer> duracoes = ids.stream().map(id -> cursos.get(id).durationMinutes()).toList();
        if (duracoes.stream().anyMatch(duracao -> duracao == null)) {
            return new EstimativaPlano(null, null);
        }
        long minutos = duracoes.stream().mapToLong(Integer::longValue).sum();
        Integer horas = previa.target().weeklyLearningHours();
        OptionalLong semanas = CalculoPlanoDesenvolvimento.estimarSemanas(OptionalLong.of(minutos), horas == null ? 0 : horas);
        return new EstimativaPlano(minutos, semanas.isPresent() ? semanas.getAsLong() : null);
    }
}
