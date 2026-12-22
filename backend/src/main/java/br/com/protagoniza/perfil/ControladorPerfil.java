package br.com.protagoniza.perfil;

import jakarta.validation.Valid;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/profile/me")
class ControladorPerfil {

    private final ServicoPerfil profiles;

    ControladorPerfil(ServicoPerfil profiles) {
        this.profiles = profiles;
    }

    @GetMapping
    RespostaPerfil consultar(@AuthenticationPrincipal Jwt jwt) {
        return profiles.consultar(Long.parseLong(jwt.getSubject()));
    }

    @PutMapping
    RespostaPerfil atualizar(@AuthenticationPrincipal Jwt jwt, @Valid @RequestBody DadosPerfil input) {
        return profiles.atualizar(Long.parseLong(jwt.getSubject()), input);
    }
}
