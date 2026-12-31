package br.com.protagoniza.conta;

import java.time.Clock;
import java.time.Instant;
import java.time.ZoneOffset;

import org.junit.jupiter.api.Test;
import org.springframework.mock.web.MockHttpServletRequest;

import static org.assertj.core.api.Assertions.assertThat;

class TesteProtecaoProxyELimite {

    @Test
    void usaUltimoIpDoXForwardedForParaImpedirSpoofingDoCliente() {
        var req = new MockHttpServletRequest();
        req.setRemoteAddr("172.19.0.2");
        req.addHeader("X-Forwarded-For", "198.51.100.99, 203.0.113.10");

        assertThat(ControladorConta.chaveCliente(req)).isEqualTo("203.0.113.10");
    }

    @Test
    void priorizaXRealIpConfiavelELimitaComprimentoDaChave() {
        var req = new MockHttpServletRequest();
        req.addHeader("X-Real-IP", "  203.0.113.45  ");
        req.addHeader("X-Forwarded-For", "198.51.100.99, 198.51.100.100");

        assertThat(ControladorConta.chaveCliente(req)).isEqualTo("203.0.113.45");

        var reqLongo = new MockHttpServletRequest();
        reqLongo.addHeader("X-Real-IP", "a".repeat(120));
        assertThat(ControladorConta.chaveCliente(reqLongo)).hasSize(64);
    }

    @Test
    void clientesIndependentesNaoCompartilhamContadorDeRenovacao() {
        var config = new ConfiguracaoSessao(true, "Strict", 24, "", 2, 60);
        var relogio = Clock.fixed(Instant.parse("2026-12-31T12:00:00Z"), ZoneOffset.UTC);
        var limite = new LimiteRenovacaoSessao(config, relogio);

        assertThat(limite.permitir("203.0.113.1")).isTrue();
        assertThat(limite.permitir("203.0.113.1")).isTrue();
        assertThat(limite.permitir("203.0.113.1")).isFalse();

        // Cliente independente continua permitido
        assertThat(limite.permitir("203.0.113.2")).isTrue();
        assertThat(limite.permitir("203.0.113.2")).isTrue();
        assertThat(limite.permitir("203.0.113.2")).isFalse();
    }

    @Test
    void impedeCrescimentoIlimitadoDeMemoriaSobInundacaoDeChavesDistintas() {
        var config = new ConfiguracaoSessao(true, "Strict", 24, "", 30, 60);
        var relogio = Clock.fixed(Instant.parse("2026-12-31T12:00:00Z"), ZoneOffset.UTC);
        var limite = new LimiteRenovacaoSessao(config, relogio);

        for (int i = 0; i < 2_500; i++) {
            limite.permitir("198.51.100." + i);
        }

        assertThat(limite.tamanhoAtual()).isLessThanOrEqualTo(2_048);
        assertThat(limite.permitir("203.0.113.250")).isFalse();
    }
}
