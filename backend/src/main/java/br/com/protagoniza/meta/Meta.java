package br.com.protagoniza.meta;

import br.com.protagoniza.conta.ContaUsuaria;
import br.com.protagoniza.plano.PlanoDesenvolvimento;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;

import java.time.Instant;
import java.time.temporal.ChronoUnit;

@Entity
@Table(name = "goals")
public class Meta {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "user_id", nullable = false)
    private ContaUsuaria user;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "development_plan_id")
    private PlanoDesenvolvimento developmentPlan;

    @Column(nullable = false)
    private String title;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private StatusMeta status = StatusMeta.PENDENTE;

    @Column(name = "completed_at")
    private Instant completedAt;

    protected Meta() {
    }

    Meta(ContaUsuaria user, String title) {
        this.user = user;
        this.title = title;
    }

    Long id() {
        return id;
    }

    String titulo() {
        return title;
    }

    Long idPlanoDesenvolvimento() {
        return developmentPlan == null ? null : developmentPlan.id();
    }

    StatusMeta status() {
        return status;
    }

    Instant concluidaEm() {
        return completedAt;
    }

    void renomear(String title) {
        this.title = title;
    }

    void alterarStatus(StatusMeta novoStatus) {
        this.status = novoStatus;
        if (novoStatus == StatusMeta.CONCLUIDA) {
            if (completedAt == null) {
                completedAt = Instant.now().truncatedTo(ChronoUnit.MICROS);
            }
        } else {
            completedAt = null;
        }
    }

    void concluir() {
        alterarStatus(StatusMeta.CONCLUIDA);
    }
}
