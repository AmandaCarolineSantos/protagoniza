package br.com.protagoniza.perfil;

import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface RepositorioPerfilProfissional extends JpaRepository<PerfilProfissional, Long> {

    Optional<PerfilProfissional> findByUser_Id(long userId);
}
