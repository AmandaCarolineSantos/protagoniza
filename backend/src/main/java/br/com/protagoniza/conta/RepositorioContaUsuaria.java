package br.com.protagoniza.conta;

import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

interface RepositorioContaUsuaria extends JpaRepository<ContaUsuaria, Long> {

    Optional<ContaUsuaria> findByEmail(String email);

    boolean existsByIdAndVersaoSenha(long id, int versaoSenha);
}
