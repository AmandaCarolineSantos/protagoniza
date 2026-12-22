package br.com.protagoniza.meta;

import java.time.Instant;

record RespostaMeta(long id, String title, Long developmentPlanId, Instant completedAt) {

    static RespostaMeta de(Meta goal) {
        return new RespostaMeta(goal.id(), goal.titulo(), goal.idPlanoDesenvolvimento(), goal.concluidaEm());
    }
}
