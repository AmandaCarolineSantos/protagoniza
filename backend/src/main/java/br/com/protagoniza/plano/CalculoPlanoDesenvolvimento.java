package br.com.protagoniza.plano;

import java.util.List;
import java.util.OptionalLong;
import java.util.Set;

final class CalculoPlanoDesenvolvimento {

    private CalculoPlanoDesenvolvimento() {
    }

    static List<Long> identificarCompetenciasEmFalta(Set<Long> requiredSkillIds, Set<Long> userSkillIds) {
        return requiredSkillIds.stream()
                .filter(requiredSkillId -> !userSkillIds.contains(requiredSkillId))
                .sorted()
                .toList();
    }

    static OptionalLong estimarSemanas(OptionalLong workloadMinutes, int weeklyLearningHours) {
        if (weeklyLearningHours < 0) {
            throw new IllegalArgumentException("Weekly learning hours cannot be negative");
        }
        if (workloadMinutes.isEmpty()) {
            return OptionalLong.empty();
        }

        long minutes = workloadMinutes.getAsLong();
        if (minutes < 0) {
            throw new IllegalArgumentException("Workload minutes cannot be negative");
        }
        if (minutes == 0) {
            return OptionalLong.of(0);
        }
        if (weeklyLearningHours == 0) {
            return OptionalLong.empty();
        }
        return OptionalLong.of(Math.ceilDiv(minutes, (long) weeklyLearningHours * 60));
    }
}
