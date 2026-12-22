package br.com.protagoniza.conta;

import java.io.UncheckedIOException;
import java.nio.file.Files;
import java.nio.file.Path;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.io.TempDir;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

class TesteRegistroExclusoesConta {

    @Test
    void gravaApenasIdentificadorETimestampSemDadosPessoais(@TempDir Path tempDir) throws Exception {
        Path arquivo = tempDir.resolve("privacidade/exclusoes.jsonl");
        var registro = new RegistroExclusoesConta(arquivo.toString());

        registro.registrar(42L);
        registro.registrar(99L);

        var linhas = Files.readAllLines(arquivo);
        assertThat(linhas).hasSize(2);
        assertThat(linhas.get(0)).contains("\"user_id\":42").contains("\"deleted_at\":\"").doesNotContain("@");
        assertThat(linhas.get(1)).contains("\"user_id\":99");
    }

    @Test
    void ignoraQuandoCaminhoNaoEstaConfigurado() {
        var registro = new RegistroExclusoesConta("");
        registro.registrar(10L);
    }

    @Test
    void falhaExplicitamenteQuandoDestinoNaoPodeSerGravado(@TempDir Path tempDir) {
        // Diretório existente usado como arquivo provoca falha de E/S para impedir commit sem registro.
        var registro = new RegistroExclusoesConta(tempDir.toString());
        assertThatThrownBy(() -> registro.registrar(7L)).isInstanceOf(UncheckedIOException.class);
    }
}
