package br.com.protagoniza.conta;

import java.time.Duration;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

@Component
class ConfiguracaoSessao {

    private final boolean cookieSeguro;
    private final String sameSite;
    private final Duration duracaoMaxima;
    private final String origemPermitida;
    private final int limiteRenovacoes;
    private final int janelaRenovacoesSegundos;

    ConfiguracaoSessao(
            @Value("${protagoniza.sessao.cookie-seguro:true}") boolean cookieSeguro,
            @Value("${protagoniza.sessao.cookie-samesite:Strict}") String sameSite,
            @Value("${protagoniza.sessao.duracao-horas:24}") long duracaoHoras,
            @Value("${protagoniza.sessao.origem-permitida:}") String origemPermitida,
            @Value("${protagoniza.sessao.limite-renovacoes:30}") int limiteRenovacoes,
            @Value("${protagoniza.sessao.janela-renovacoes-segundos:60}") int janelaRenovacoesSegundos) {
        if (duracaoHoras < 1 || duracaoHoras > 168) {
            throw new IllegalArgumentException("protagoniza.sessao.duracao-horas deve ficar entre 1 e 168");
        }
        if (limiteRenovacoes < 1 || janelaRenovacoesSegundos < 1) {
            throw new IllegalArgumentException("Os limites de renovação de sessão devem ser positivos");
        }
        this.cookieSeguro = cookieSeguro;
        this.sameSite = sameSite == null || sameSite.isBlank() ? "Strict" : sameSite.strip();
        this.duracaoMaxima = Duration.ofHours(duracaoHoras);
        this.origemPermitida = origemPermitida == null ? "" : origemPermitida.strip();
        this.limiteRenovacoes = limiteRenovacoes;
        this.janelaRenovacoesSegundos = janelaRenovacoesSegundos;
    }

    boolean cookieSeguro() {
        return cookieSeguro;
    }

    String sameSite() {
        return sameSite;
    }

    Duration duracaoMaxima() {
        return duracaoMaxima;
    }

    String origemPermitida() {
        return origemPermitida;
    }

    int limiteRenovacoes() {
        return limiteRenovacoes;
    }

    int janelaRenovacoesSegundos() {
        return janelaRenovacoesSegundos;
    }
}
