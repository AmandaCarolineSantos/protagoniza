package br.com.protagoniza.conta;

import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Repository;

@Repository
class RepositorioPrivacidadeConta {
    private final JdbcClient jdbc;

    RepositorioPrivacidadeConta(JdbcClient jdbc) {
        this.jdbc = jdbc;
    }

    void cadastrarSeAusente(String email, String hashSenha, String nome) {
        jdbc.sql("""
                WITH nova_conta AS (
                    INSERT INTO user_accounts (email, password_hash) VALUES (:email, :senha)
                    ON CONFLICT (email) DO NOTHING
                    RETURNING id
                )
                INSERT INTO professional_profiles (user_id, name) SELECT id, :nome FROM nova_conta
                """).param("email", email).param("senha", hashSenha).param("nome", nome).update();
    }

    boolean excluir(long conta, String hashSenha) {
        return jdbc.sql("DELETE FROM user_accounts WHERE id = :conta AND password_hash = :senha")
                .param("conta", conta).param("senha", hashSenha).update() == 1;
    }
}
