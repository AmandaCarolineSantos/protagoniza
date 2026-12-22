package br.com.protagoniza.curso;

import java.time.Clock;
import java.time.LocalDate;

import org.springframework.stereotype.Component;

@Component
public class DisponibilidadeCursos {
    public static final String INSCRICOES_ABERTAS =
            "(course.enrollment_deadline IS NULL OR course.enrollment_deadline >= :hoje)";

    private final Clock relogio;

    DisponibilidadeCursos(Clock relogioInscricoes) {
        this.relogio = relogioInscricoes;
    }

    public LocalDate hoje() {
        return LocalDate.now(relogio);
    }
}
