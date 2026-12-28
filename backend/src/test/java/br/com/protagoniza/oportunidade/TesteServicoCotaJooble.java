package br.com.protagoniza.oportunidade;

import java.time.Clock;
import java.time.Instant;
import java.time.ZoneId;
import java.time.ZoneOffset;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;
import java.util.concurrent.Callable;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.Executors;
import java.util.concurrent.Future;
import java.util.concurrent.atomic.AtomicInteger;
import java.util.concurrent.atomic.AtomicReference;

import br.com.protagoniza.ConfiguracaoPostgresDeTeste;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.context.annotation.Import;
import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.transaction.PlatformTransactionManager;
import org.springframework.transaction.support.TransactionTemplate;
import org.springframework.web.server.ResponseStatusException;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatExceptionOfType;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

@SpringBootTest
@Import(ConfiguracaoPostgresDeTeste.class)
class TesteServicoCotaJooble {

    @Autowired
    private JdbcClient jdbc;
    @Autowired
    private PlatformTransactionManager txManager;

    private TransactionTemplate tx;

    @BeforeEach
    void preparar() {
        tx = new TransactionTemplate(txManager);
        jdbc.sql("DELETE FROM jooble_user_daily_usage").update();
        jdbc.sql("DELETE FROM jooble_daily_usage").update();
    }

    @Test
    void aplicaLimiteIndividualEGlobalComMensagemAmigavelERenovacaoDiariaUtc() {
        long contaA = criarConta();
        long contaB = criarConta();
        var relogio = new RelogioMutavel(Instant.parse("2026-12-28T23:59:50Z"));
        var servico = new ServicoCotaJooble(jdbc, relogio, 3, 2);

        // Conta A faz 2 consultas (atinge limite individual = 2)
        tx.executeWithoutResult(s -> servico.reservarConsulta(contaA));
        tx.executeWithoutResult(s -> servico.reservarConsulta(contaA));
        assertThat(servico.consultarUsoContaHoje(contaA)).isEqualTo(2);
        assertThat(servico.consultarUsoGlobalHoje()).isEqualTo(2);

        // 3a tentativa da conta A bloqueada por limite individual
        assertThatExceptionOfType(ResponseStatusException.class)
                .isThrownBy(() -> tx.executeWithoutResult(s -> servico.reservarConsulta(contaA)))
                .satisfies(ex -> {
                    assertThat(ex.getStatusCode()).isEqualTo(HttpStatus.TOO_MANY_REQUESTS);
                    assertThat(ex.getReason()).isEqualTo(ServicoCotaJooble.MENSAGEM_LIMITE_DIARIO);
                });

        // Conta B ainda consegue fazer a 3a consulta global
        tx.executeWithoutResult(s -> servico.reservarConsulta(contaB));
        assertThat(servico.consultarUsoGlobalHoje()).isEqualTo(3);

        // 4a consulta global (mesmo pela conta B que tem saldo individual) bloqueada e sem cobrar uso da conta B
        assertThatExceptionOfType(ResponseStatusException.class)
                .isThrownBy(() -> tx.executeWithoutResult(s -> servico.reservarConsulta(contaB)))
                .satisfies(ex -> {
                    assertThat(ex.getStatusCode()).isEqualTo(HttpStatus.TOO_MANY_REQUESTS);
                    assertThat(ex.getReason()).isEqualTo(ServicoCotaJooble.MENSAGEM_LIMITE_DIARIO);
                });
        assertThat(servico.consultarUsoContaHoje(contaB)).isEqualTo(1);
        assertThat(servico.consultarUsoGlobalHoje()).isEqualTo(3);

        // Simulacao de reinicializacao do backend: nova instancia enxerga exatamente o mesmo contador persistido
        var servicoAposReinicio = new ServicoCotaJooble(jdbc, relogio, 3, 2);
        assertThat(servicoAposReinicio.consultarUsoGlobalHoje()).isEqualTo(3);
        assertThatExceptionOfType(ResponseStatusException.class)
                .isThrownBy(() -> tx.executeWithoutResult(s -> servicoAposReinicio.reservarConsulta(contaB)))
                .extracting(ResponseStatusException::getStatusCode)
                .isEqualTo(HttpStatus.TOO_MANY_REQUESTS);

        // Virada do dia em UTC (00:00:00Z): cota renovada e registros individuais anteriores limpos automaticamente
        relogio.definir(Instant.parse("2026-12-29T00:00:00Z"));
        tx.executeWithoutResult(s -> servicoAposReinicio.reservarConsulta(contaA));
        assertThat(servicoAposReinicio.consultarUsoGlobalHoje()).isEqualTo(1);
        assertThat(servicoAposReinicio.consultarUsoContaHoje(contaA)).isEqualTo(1);
        assertThat(jdbc.sql("SELECT COUNT(*) FROM jooble_user_daily_usage WHERE usage_date < DATE '2026-12-29'")
                .query(Integer.class).single()).isZero();
    }

    @Test
    void garanteControleAtomicoSobConcorrenciaSemUltrapassarLimiteGlobal() throws Exception {
        var relogio = Clock.fixed(Instant.parse("2026-12-28T15:00:00Z"), ZoneOffset.UTC);
        var servico = new ServicoCotaJooble(jdbc, relogio, 5, 10);
        int totalThreads = 20;
        List<Long> contas = new ArrayList<>();
        for (int i = 0; i < totalThreads; i++) {
            contas.add(criarConta());
        }

        var largada = new CountDownLatch(1);
        var permitidas = new AtomicInteger();
        var bloqueadas = new AtomicInteger();

        try (var pool = Executors.newFixedThreadPool(totalThreads)) {
            List<Callable<Void>> tarefas = new ArrayList<>();
            for (long contaId : contas) {
                tarefas.add(() -> {
                    largada.await();
                    try {
                        tx.executeWithoutResult(s -> servico.reservarConsulta(contaId));
                        permitidas.incrementAndGet();
                    } catch (ResponseStatusException ex) {
                        assertThat(ex.getStatusCode()).isEqualTo(HttpStatus.TOO_MANY_REQUESTS);
                        bloqueadas.incrementAndGet();
                    }
                    return null;
                });
            }
            List<Future<Void>> futuros = new ArrayList<>();
            for (var t : tarefas) {
                futuros.add(pool.submit(t));
            }
            largada.countDown();
            for (var f : futuros) {
                f.get();
            }
        }

        assertThat(permitidas.get()).isEqualTo(5);
        assertThat(bloqueadas.get()).isEqualTo(15);
        assertThat(servico.consultarUsoGlobalHoje()).isEqualTo(5);
    }

    @Test
    void contabilizaTentativaMesmoQuandoProvedorRetornaTimeoutOuIndisponibilidade() {
        long contaId = criarConta();
        var relogio = Clock.fixed(Instant.parse("2026-12-28T18:00:00Z"), ZoneOffset.UTC);
        var servicoReal = new ServicoCotaJooble(jdbc, relogio, 10, 5);

        FonteVagas fonteIndisponivel = (prof, loc, pag) -> {
            throw new ResponseStatusException(HttpStatus.SERVICE_UNAVAILABLE, "Timeout simulado");
        };
        @SuppressWarnings("unchecked")
        ObjectProvider<FonteVagas> provider = mock(ObjectProvider.class);
        when(provider.getIfAvailable()).thenReturn(fonteIndisponivel);

        var controlador = new ControladorOportunidades(provider, jdbc, servicoReal);
        var jwt = Jwt.withTokenValue("tok").header("alg", "none").subject(String.valueOf(contaId)).build();

        assertThatExceptionOfType(ResponseStatusException.class)
                .isThrownBy(() -> controlador.buscar(jwt, "Recife", 1, "Java"))
                .extracting(ResponseStatusException::getStatusCode)
                .isEqualTo(HttpStatus.SERVICE_UNAVAILABLE);

        // Mesmo com 503/timeout do provedor, a tentativa encaminhada foi contabilizada
        assertThat(servicoReal.consultarUsoGlobalHoje()).isEqualTo(1);
        assertThat(servicoReal.consultarUsoContaHoje(contaId)).isEqualTo(1);

        // Exclusao da conta limpa jooble_user_daily_usage em cascata sem perder o total global
        jdbc.sql("DELETE FROM user_accounts WHERE id = :id").param("id", contaId).update();
        assertThat(servicoReal.consultarUsoContaHoje(contaId)).isZero();
        assertThat(servicoReal.consultarUsoGlobalHoje()).isEqualTo(1);
    }

    private long criarConta() {
        String email = "cota-jooble-" + UUID.randomUUID() + "@example.test";
        return jdbc.sql("INSERT INTO user_accounts (email, password_hash) VALUES (:email, 'hash') RETURNING id")
                .param("email", email).query(Long.class).single();
    }

    private static final class RelogioMutavel extends Clock {
        private final AtomicReference<Instant> instante;

        RelogioMutavel(Instant inicial) {
            this.instante = new AtomicReference<>(inicial);
        }

        void definir(Instant novo) {
            instante.set(novo);
        }

        @Override
        public ZoneId getZone() {
            return ZoneOffset.UTC;
        }

        @Override
        public Clock withZone(ZoneId zone) {
            return this;
        }

        @Override
        public Instant instant() {
            return instante.get();
        }
    }
}
