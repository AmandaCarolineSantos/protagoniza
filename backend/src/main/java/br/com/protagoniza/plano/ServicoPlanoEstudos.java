package br.com.protagoniza.plano;

import java.time.LocalDate;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.OptionalLong;
import java.util.Set;

import br.com.protagoniza.curso.DisponibilidadeCursos;
import br.com.protagoniza.plano.ControladorPlanoEstudos.CursoEstudo;
import br.com.protagoniza.plano.ControladorPlanoEstudos.DadosInclusaoCurriculo;
import br.com.protagoniza.plano.ControladorPlanoEstudos.IndicadoresEstudo;
import br.com.protagoniza.plano.ControladorPlanoEstudos.ResumoPlanoEstudos;
import br.com.protagoniza.plano.ControladorPlanoEstudos.ResultadoInclusaoCurriculo;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
@Transactional(readOnly = true)
class ServicoPlanoEstudos {

    private final RepositorioPlanoEstudos repositorio;
    private final DisponibilidadeCursos disponibilidade;

    ServicoPlanoEstudos(RepositorioPlanoEstudos repositorio, DisponibilidadeCursos disponibilidade) {
        this.repositorio = repositorio;
        this.disponibilidade = disponibilidade;
    }

    ResumoPlanoEstudos consultar(long userId) {
        LocalDate hoje = disponibilidade.hoje();
        List<CursoEstudo> cursos = repositorio.listarCursosSelecionados(userId, hoje);
        Integer horasSemanais = repositorio.consultarDisponibilidadeSemanal(userId).orElse(null);
        IndicadoresEstudo indicadores = calcularIndicadores(cursos, horasSemanais);
        return new ResumoPlanoEstudos(cursos, indicadores);
    }

    @Transactional
    ResumoPlanoEstudos sincronizarSelecao(long userId, List<Long> courseIds) {
        Set<Long> desejados = new LinkedHashSet<>(courseIds);
        if (!desejados.isEmpty()) {
            Set<Long> validos = repositorio.filtrarCursosGratuitosExistentes(desejados);
            if (!validos.containsAll(desejados)) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Selecione somente cursos gratuitos válidos.");
            }
        }
        LocalDate hoje = disponibilidade.hoje();
        for (Long courseId : desejados) {
            if (!repositorio.possuiCursoSelecionado(userId, courseId)) {
                var curso = repositorio.consultarCursoGratuito(courseId, hoje)
                        .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Curso não encontrado."));
                if (!curso.enrollmentOpen()) {
                    throw new ResponseStatusException(HttpStatus.CONFLICT,
                            "Não é possível adicionar novas ofertas com inscrições encerradas.");
                }
                repositorio.adicionarSeAusente(userId, courseId);
            }
        }
        repositorio.removerAusentes(userId, desejados);
        return consultar(userId);
    }

    @Transactional
    ResumoPlanoEstudos adicionarCurso(long userId, long courseId) {
        if (repositorio.possuiCursoSelecionado(userId, courseId)) {
            return consultar(userId);
        }
        LocalDate hoje = disponibilidade.hoje();
        var curso = repositorio.consultarCursoGratuito(courseId, hoje)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Curso não encontrado."));
        if (!curso.enrollmentOpen()) {
            throw new ResponseStatusException(HttpStatus.CONFLICT,
                    "Esta oferta está com inscrições encerradas e não pode ser adicionada ao plano.");
        }
        repositorio.adicionarSeAusente(userId, courseId);
        return consultar(userId);
    }

    @Transactional
    ResumoPlanoEstudos atualizarStatus(long userId, long courseId, StatusCursoEstudo status) {
        int atualizados = repositorio.atualizarStatus(userId, courseId, status);
        if (atualizados == 0) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Curso não encontrado no seu plano de estudos.");
        }
        return consultar(userId);
    }

    @Transactional
    ResumoPlanoEstudos removerCurso(long userId, long courseId) {
        int removidos = repositorio.remover(userId, courseId);
        if (removidos == 0) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Curso não encontrado no seu plano de estudos.");
        }
        return consultar(userId);
    }

    @Transactional
    ResultadoInclusaoCurriculo adicionarAoCurriculo(long userId, long courseId, DadosInclusaoCurriculo dados) {
        StatusCursoEstudo status = repositorio.consultarStatusCursoSelecionado(userId, courseId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND,
                        "Curso não encontrado no seu plano de estudos."));
        if (status != StatusCursoEstudo.CONCLUIDO) {
            throw new ResponseStatusException(HttpStatus.CONFLICT,
                    "Marque o curso como concluído antes de adicioná-lo ao currículo.");
        }
        long profileId = repositorio.buscarProfileId(userId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.CONFLICT,
                        "Cadastre seu perfil profissional antes de adicionar cursos ao currículo."));

        String nome = dados.name().strip();
        String instituicao = dados.institution() == null || dados.institution().isBlank()
                ? null
                : dados.institution().strip();

        if (repositorio.existeCertificacaoEquivalente(profileId, nome, instituicao)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT,
                    "Este curso já está registrado na seção de cursos e certificações do seu currículo.");
        }

        long certificationId = repositorio.inserirCertificacaoDeCurso(
                profileId,
                nome,
                instituicao,
                dados.workloadHours(),
                dados.completedOn()
        );
        return new ResultadoInclusaoCurriculo(certificationId, nome, instituicao,
                dados.workloadHours(), dados.completedOn());
    }

    static IndicadoresEstudo calcularIndicadores(List<CursoEstudo> cursos, Integer horasSemanais) {
        int total = cursos.size();
        int naoIniciados = 0;
        int emAndamento = 0;
        int concluidos = 0;
        long totalMinutos = 0;
        long minutosConcluidos = 0;
        long minutosRestantes = 0;
        int semCargaHoraria = 0;
        boolean restanteIncompleto = false;

        for (CursoEstudo curso : cursos) {
            Integer duracao = curso.durationMinutes();
            if (duracao == null) {
                semCargaHoraria++;
            } else {
                totalMinutos += duracao;
            }
            switch (curso.status()) {
                case NAO_INICIADO -> {
                    naoIniciados++;
                    if (duracao == null) {
                        restanteIncompleto = true;
                    } else {
                        minutosRestantes += duracao;
                    }
                }
                case EM_ANDAMENTO -> {
                    emAndamento++;
                    if (duracao == null) {
                        restanteIncompleto = true;
                    } else {
                        minutosRestantes += duracao;
                    }
                }
                case CONCLUIDO -> {
                    concluidos++;
                    if (duracao != null) {
                        minutosConcluidos += duracao;
                    }
                }
            }
        }

        int percentual = total == 0 ? 0 : (int) Math.round(concluidos * 100.0 / total);
        Long semanasRestantes = null;
        if (horasSemanais != null && horasSemanais > 0) {
            if (minutosRestantes == 0 && !restanteIncompleto) {
                semanasRestantes = 0L;
            } else if (minutosRestantes > 0) {
                OptionalLong estimativa = CalculoPlanoDesenvolvimento.estimarSemanas(
                        OptionalLong.of(minutosRestantes), horasSemanais);
                semanasRestantes = estimativa.isPresent() ? estimativa.getAsLong() : null;
            }
        }

        return new IndicadoresEstudo(
                total,
                naoIniciados,
                emAndamento,
                concluidos,
                percentual,
                totalMinutos,
                minutosConcluidos,
                minutosRestantes,
                semCargaHoraria,
                restanteIncompleto,
                horasSemanais,
                semanasRestantes
        );
    }
}
