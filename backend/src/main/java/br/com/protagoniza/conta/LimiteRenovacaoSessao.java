package br.com.protagoniza.conta;

import java.time.Clock;
import java.time.Instant;
import java.util.concurrent.ConcurrentHashMap;

import org.springframework.stereotype.Component;

@Component
class LimiteRenovacaoSessao {

    private static final int MAX_ENTRADAS = 2_048;

    private final ConfiguracaoSessao configuracao;
    private final Clock relogio;
    private final ConcurrentHashMap<String, Janela> janelas = new ConcurrentHashMap<>();

    LimiteRenovacaoSessao(ConfiguracaoSessao configuracao, Clock relogio) {
        this.configuracao = configuracao;
        this.relogio = relogio;
    }

    boolean permitir(String chaveCliente) {
        Instant agora = relogio.instant();
        if (janelas.size() >= MAX_ENTRADAS) {
            janelas.entrySet().removeIf(entry -> !entry.getValue().fim.isAfter(agora));
        }
        String chave = (chaveCliente == null || chaveCliente.isBlank()) ? "desconhecido" : chaveCliente;
        if (!janelas.containsKey(chave) && janelas.size() >= MAX_ENTRADAS) {
            return false;
        }
        Janela atual = janelas.compute(chave, (k, existente) -> {
            if (existente == null || !existente.fim.isAfter(agora)) {
                return new Janela(agora.plusSeconds(configuracao.janelaRenovacoesSegundos()), 1);
            }
            return new Janela(existente.fim, existente.tentativas + 1);
        });
        return atual.tentativas <= configuracao.limiteRenovacoes();
    }

    int tamanhoAtual() {
        return janelas.size();
    }

    private record Janela(Instant fim, int tentativas) {}
}
