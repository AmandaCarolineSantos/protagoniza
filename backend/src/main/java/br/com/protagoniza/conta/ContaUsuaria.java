package br.com.protagoniza.conta;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

@Entity
@Table(name = "user_accounts")
public class ContaUsuaria {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 254)
    private String email;

    @Column(name = "password_hash", nullable = false)
    private String passwordHash;

    @Column(name = "password_version", nullable = false)
    private int versaoSenha;

    protected ContaUsuaria() {
    }

    ContaUsuaria(String email, String passwordHash) {
        this.email = email;
        this.passwordHash = passwordHash;
    }

    public Long id() {
        return id;
    }

    public String email() {
        return email;
    }

    String hashSenha() {
        return passwordHash;
    }

    int versaoSenha() {
        return versaoSenha;
    }
}
