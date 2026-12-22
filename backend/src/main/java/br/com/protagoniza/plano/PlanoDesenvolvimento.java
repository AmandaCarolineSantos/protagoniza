package br.com.protagoniza.plano;

import br.com.protagoniza.conta.ContaUsuaria;
import br.com.protagoniza.catalogo.Profissao;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;

import java.time.Instant;

@Entity
@Table(name = "development_plans")
public class PlanoDesenvolvimento {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "user_id", nullable = false)
    private ContaUsuaria user;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "profession_id", nullable = false)
    private Profissao profession;

    @Column(name = "created_at", nullable = false)
    private Instant createdAt;

    protected PlanoDesenvolvimento() {
    }

    public Long id() {
        return id;
    }
}
