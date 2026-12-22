package br.com.protagoniza.perfil;

record RespostaPerfil(String name, String email, SituacaoProfissional employmentSituation,
                       Integer monthsAway, Long previousCareerAreaId, Long desiredCareerAreaId,
                       Long desiredProfessionId, Integer weeklyLearningHours) {

    static RespostaPerfil de(PerfilProfissional profile) {
        DadosPerfil details = profile.dados();
        return new RespostaPerfil(details.name(), profile.email(), details.employmentSituation(),
                details.monthsAway(), details.previousCareerAreaId(), details.desiredCareerAreaId(),
                details.desiredProfessionId(), details.weeklyLearningHours());
    }
}
