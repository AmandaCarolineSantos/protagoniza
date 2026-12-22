package br.com.protagoniza.curso;

import java.time.Clock;
import java.time.ZoneId;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration(proxyBeanMethods = false)
class ConfiguracaoRelogioCursos {
    @Bean
    Clock relogioInscricoes() {
        return Clock.system(ZoneId.of("America/Sao_Paulo"));
    }
}
