package br.com.protagoniza.perfil;

import br.com.protagoniza.catalogo.AreaProfissional;
import br.com.protagoniza.catalogo.Profissao;
import jakarta.persistence.EntityManager;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
@Transactional(readOnly = true)
class ServicoPerfil {

    private final RepositorioPerfilProfissional profiles;
    private final EntityManager entities;

    ServicoPerfil(RepositorioPerfilProfissional profiles, EntityManager entities) {
        this.profiles = profiles;
        this.entities = entities;
    }

    RespostaPerfil consultar(long userId) {
        return RespostaPerfil.de(obterPerfilObrigatorio(userId));
    }

    @Transactional
    RespostaPerfil atualizar(long userId, DadosPerfil input) {
        PerfilProfissional profile = obterPerfilObrigatorio(userId);
        AreaProfissional previousArea = buscarReferenciaOpcional(AreaProfissional.class, input.previousCareerAreaId(), "Área anterior desconhecida");
        AreaProfissional desiredArea = buscarReferenciaOpcional(AreaProfissional.class, input.desiredCareerAreaId(), "Área desejada desconhecida");
        Profissao profession = buscarReferenciaOpcional(Profissao.class, input.desiredProfessionId(), "Profissão desconhecida");
        if (desiredArea != null && profession != null && !desiredArea.id().equals(profession.idAreaProfissional())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "A profissão deve pertencer à área desejada");
        }
        profile.atualizar(input, previousArea, desiredArea, profession);
        return RespostaPerfil.de(profile);
    }

    private PerfilProfissional obterPerfilObrigatorio(long userId) {
        return profiles.findByUser_Id(userId).orElseThrow(
                () -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Perfil não encontrado"));
    }

    private <T> T buscarReferenciaOpcional(Class<T> type, Long id, String error) {
        if (id == null) {
            return null;
        }
        T entity = entities.find(type, id);
        if (entity == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, error);
        }
        return entity;
    }
}
