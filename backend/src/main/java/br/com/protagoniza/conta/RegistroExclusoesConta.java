package br.com.protagoniza.conta;

import java.io.IOException;
import java.io.UncheckedIOException;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.StandardOpenOption;
import java.nio.file.attribute.PosixFilePermissions;
import java.time.Instant;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

/**
 * Mantém um registro mínimo de contas excluídas (apenas user_id e timestamp UTC, sem dados pessoais)
 * fora do volume do PostgreSQL, para reaplicação automática após restauração de backups.
 */
@Component
class RegistroExclusoesConta {

    private final Path destino;

    RegistroExclusoesConta(@Value("${protagoniza.privacidade.registro-exclusoes:}") String caminho) {
        this.destino = caminho == null || caminho.isBlank() ? null : Path.of(caminho.strip());
    }

    synchronized void registrar(long userId) {
        if (destino == null) {
            return;
        }
        String linha = "{\"user_id\":" + userId + ",\"deleted_at\":\"" + Instant.now() + "\"}\n";
        try {
            Path diretorio = destino.getParent();
            if (diretorio != null) {
                Files.createDirectories(diretorio);
            }
            Files.writeString(destino, linha, StandardCharsets.UTF_8,
                    StandardOpenOption.CREATE, StandardOpenOption.APPEND, StandardOpenOption.DSYNC);
            try {
                Files.setPosixFilePermissions(destino, PosixFilePermissions.fromString("rw-------"));
            } catch (UnsupportedOperationException ignored) {
                // Sistemas não POSIX (ex.: Windows) não suportam permissões POSIX.
            }
        } catch (IOException erro) {
            throw new UncheckedIOException("Não foi possível gravar o registro protegido de exclusão", erro);
        }
    }
}
