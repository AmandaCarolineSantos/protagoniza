package br.com.protagoniza;

import java.nio.file.Files;
import java.nio.file.Path;
import java.sql.Connection;
import java.sql.DriverManager;

import org.flywaydb.core.Flyway;
import org.flywaydb.core.api.exception.FlywayValidateException;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.io.TempDir;
import org.springframework.core.io.support.PathMatchingResourcePatternResolver;
import org.testcontainers.postgresql.PostgreSQLContainer;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

class TesteRollbackMigracoesV15V16 {

    @Test
    void evoluiV14ParaV16PreservandoContasEComprovaRollbackDoJarV14(@TempDir Path pastaV14) throws Exception {
        // Copia apenas V1..V14 para um diretório isolado, simulando fielmente o JAR anterior (sem V15/V16).
        var resolver = new PathMatchingResourcePatternResolver();
        for (var recurso : resolver.getResources("classpath:db/migration/V*.sql")) {
            String nome = recurso.getFilename();
            if (nome != null && extrairVersao(nome) <= 14) {
                try (var entrada = recurso.getInputStream()) {
                    Files.copy(entrada, pastaV14.resolve(nome));
                }
            }
        }
        String localizacaoV14 = "filesystem:" + pastaV14.toAbsolutePath();

        try (var postgres = new PostgreSQLContainer("postgres:17-alpine")) {
            postgres.start();

            // 1. Sobe banco até V14 e grava conta, perfil e meta existentes (simulando produção atual).
            Flyway.configure()
                    .dataSource(postgres.getJdbcUrl(), postgres.getUsername(), postgres.getPassword())
                    .locations(localizacaoV14)
                    .load()
                    .migrate();

            try (Connection conn = DriverManager.getConnection(
                    postgres.getJdbcUrl(), postgres.getUsername(), postgres.getPassword());
                 var st = conn.createStatement()) {
                st.execute("""
                        INSERT INTO user_accounts (email, password_hash)
                        VALUES ('conta-v14@example.test', 'hash-ficticio');
                        INSERT INTO professional_profiles (user_id, name)
                        SELECT id, 'Usuária V14' FROM user_accounts WHERE email = 'conta-v14@example.test';
                        INSERT INTO goals (user_id, title)
                        SELECT id, 'Meta pré-V15' FROM user_accounts WHERE email = 'conta-v14@example.test';
                        """);
            }

            // 2. Evolui incrementalmente V14 -> V16 e confirma preservação dos dados e do catálogo.
            Flyway.configure()
                    .dataSource(postgres.getJdbcUrl(), postgres.getUsername(), postgres.getPassword())
                    .locations("classpath:db/migration")
                    .load()
                    .migrate();

            // 3. Simula rollback do JAR para a versão V14 (sem V15/V16) contra banco já em V16:
            //    a) Com o padrão do Flyway 11 (ignoreMigrationPatterns = "*:future"), o JAR V14 valida e inicia sem erro.
            Flyway jarV14Padrao = Flyway.configure()
                    .dataSource(postgres.getJdbcUrl(), postgres.getUsername(), postgres.getPassword())
                    .locations(localizacaoV14)
                    .load();
            jarV14Padrao.validate();
            assertThat(jarV14Padrao.migrate().migrationsExecuted).isZero();

            //    b) Com validação estrita (sem ignorar futuras), o Flyway detecta V15/V16 ausentes no JAR V14.
            Flyway jarV14Estrito = Flyway.configure()
                    .dataSource(postgres.getJdbcUrl(), postgres.getUsername(), postgres.getPassword())
                    .locations(localizacaoV14)
                    .ignoreMigrationPatterns(new String[0])
                    .load();
            assertThatThrownBy(jarV14Estrito::validate)
                    .isInstanceOf(FlywayValidateException.class);

            //    c) Confirma que as tabelas e operações da V14 continuam íntegras após o rollback de código.
            try (Connection conn = DriverManager.getConnection(
                    postgres.getJdbcUrl(), postgres.getUsername(), postgres.getPassword());
                 var st = conn.createStatement()) {
                var rsConta = st.executeQuery("SELECT COUNT(*) FROM user_accounts WHERE email = 'conta-v14@example.test'");
                rsConta.next();
                assertThat(rsConta.getInt(1)).isEqualTo(1);
                var rsMeta = st.executeQuery("SELECT COUNT(*) FROM goals WHERE title = 'Meta pré-V15'");
                rsMeta.next();
                assertThat(rsMeta.getInt(1)).isEqualTo(1);
                var rsCursos = st.executeQuery("SELECT COUNT(*) FROM courses");
                rsCursos.next();
                assertThat(rsCursos.getInt(1)).isEqualTo(220);
                var rsPerguntas = st.executeQuery("SELECT COUNT(*) FROM guidance_questions WHERE active");
                rsPerguntas.next();
                assertThat(rsPerguntas.getInt(1)).isEqualTo(24);
            }
        }
    }

    private static int extrairVersao(String nomeArquivo) {
        int separador = nomeArquivo.indexOf("__");
        if (!nomeArquivo.startsWith("V") || separador <= 1) {
            return Integer.MAX_VALUE;
        }
        return Integer.parseInt(nomeArquivo.substring(1, separador));
    }
}
