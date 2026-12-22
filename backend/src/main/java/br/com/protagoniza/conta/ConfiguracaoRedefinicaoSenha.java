package br.com.protagoniza.conta;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.scheduling.concurrent.ThreadPoolTaskExecutor;

@Configuration(proxyBeanMethods = false)
class ConfiguracaoRedefinicaoSenha {
    @Bean
    ThreadPoolTaskExecutor filaRecuperacaoSenha() {
        var fila = new ThreadPoolTaskExecutor();
        fila.setCorePoolSize(1);
        fila.setMaxPoolSize(1);
        fila.setQueueCapacity(32);
        fila.setThreadNamePrefix("recuperacao-senha-");
        return fila;
    }
}
