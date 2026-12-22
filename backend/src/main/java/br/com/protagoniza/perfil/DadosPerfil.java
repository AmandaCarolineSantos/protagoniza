package br.com.protagoniza.perfil;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.PositiveOrZero;
import jakarta.validation.constraints.Size;

record DadosPerfil(@NotBlank @Size(max = 150) String name,
                    SituacaoProfissional employmentSituation,
                    @PositiveOrZero Integer monthsAway,
                    @Positive Long previousCareerAreaId,
                    @Positive Long desiredCareerAreaId,
                    @Positive Long desiredProfessionId,
                    @PositiveOrZero @Max(168) Integer weeklyLearningHours) {
}
