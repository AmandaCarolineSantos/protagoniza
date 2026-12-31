package br.com.protagoniza.meta;

import java.time.Instant;

record RespostaMeta(long id, String title, Long developmentPlanId, StatusMeta status, Instant completedAt) {

    RespostaMeta(long id, String title, Long developmentPlanId, Instant completedAt) {
        this(id, title, developmentPlanId,
                completedAt != null ? StatusMeta.CONCLUIDA : StatusMeta.PENDENTE,
                completedAt);
    }

    static RespostaMeta de(Meta goal) {
        return new RespostaMeta(goal.id(), goal.titulo(), goal.idPlanoDesenvolvimento(),
                goal.status(), goal.concluidaEm());
    }
}
