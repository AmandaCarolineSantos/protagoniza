package br.com.protagoniza.meta;

import br.com.protagoniza.conta.ContaUsuaria;
import jakarta.persistence.EntityManager;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Slice;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
@Transactional(readOnly = true)
class ServicoMeta {

    private final RepositorioMeta goals;
    private final EntityManager entityManager;

    ServicoMeta(RepositorioMeta goals, EntityManager entityManager) {
        this.goals = goals;
        this.entityManager = entityManager;
    }

    Slice<RespostaMeta> listar(long userId, int page) {
        return goals.findByUser_IdOrderByIdDesc(userId, PageRequest.of(page, 20)).map(RespostaMeta::de);
    }

    RespostaMeta consultar(long userId, long goalId) {
        return goals.findByIdAndUser_Id(goalId, userId).map(RespostaMeta::de).orElseThrow(ServicoMeta::metaNaoEncontrada);
    }

    ProgressoMetas consultarProgresso(long userId) {
        RepositorioMeta.ContagemMetas counts = goals.contarProgresso(userId);
        long total = counts.getTotal();
        long completed = counts.getCompleted() == null ? 0L : counts.getCompleted();
        long inProgress = counts.getInProgress() == null ? 0L : counts.getInProgress();
        long pending = Math.max(0L, total - completed - inProgress);
        int percent = total == 0 ? 0 : (int) Math.round(completed * 100.0 / total);
        return new ProgressoMetas(completed, inProgress, pending, total, percent);
    }

    @Transactional
    RespostaMeta criar(long userId, String title) {
        ContaUsuaria user = entityManager.getReference(ContaUsuaria.class, userId);
        return RespostaMeta.de(goals.save(new Meta(user, title.strip())));
    }

    @Transactional
    RespostaMeta renomear(long userId, long goalId, String title) {
        Meta goal = goals.buscarMetaPessoalParaAtualizacao(goalId, userId).orElseThrow(ServicoMeta::metaNaoEncontrada);
        goal.renomear(title.strip());
        return RespostaMeta.de(goal);
    }

    @Transactional
    RespostaMeta concluir(long userId, long goalId) {
        Meta goal = goals.buscarMetaParaConclusao(goalId, userId).orElseThrow(ServicoMeta::metaNaoEncontrada);
        goal.concluir();
        return RespostaMeta.de(goal);
    }

    @Transactional
    RespostaMeta alterarStatus(long userId, long goalId, StatusMeta status) {
        Meta goal = goals.buscarMetaParaConclusao(goalId, userId).orElseThrow(ServicoMeta::metaNaoEncontrada);
        goal.alterarStatus(status);
        return RespostaMeta.de(goal);
    }

    @Transactional
    void excluir(long userId, long goalId) {
        Meta goal = goals.buscarMetaParaConclusao(goalId, userId).orElseThrow(ServicoMeta::metaNaoEncontrada);
        if (goal.idPlanoDesenvolvimento() != null) {
            throw new ResponseStatusException(HttpStatus.CONFLICT,
                    "Metas geradas pelo plano de desenvolvimento não podem ser excluídas.");
        }
        goals.delete(goal);
    }

    private static ResponseStatusException metaNaoEncontrada() {
        return new ResponseStatusException(HttpStatus.NOT_FOUND, "Goal not found");
    }
}
