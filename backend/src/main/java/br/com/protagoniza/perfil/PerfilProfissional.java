package br.com.protagoniza.perfil;

import br.com.protagoniza.conta.ContaUsuaria;
import br.com.protagoniza.catalogo.AreaProfissional;
import br.com.protagoniza.catalogo.Profissao;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.OneToOne;
import jakarta.persistence.Table;

@Entity
@Table(name = "professional_profiles")
public class PerfilProfissional {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @OneToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "user_id", nullable = false, unique = true)
    private ContaUsuaria user;

    @Column(nullable = false, length = 150)
    private String name;

    @Column(name = "employment_situation", length = 30)
    private String employmentSituation;

    @Column(name = "months_away")
    private Integer monthsAway;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "previous_career_area_id")
    private AreaProfissional previousCareerArea;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "desired_career_area_id")
    private AreaProfissional desiredCareerArea;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "desired_profession_id")
    private Profissao desiredProfession;

    @Column(name = "weekly_learning_hours")
    private Integer weeklyLearningHours;

    protected PerfilProfissional() {
    }

    public PerfilProfissional(ContaUsuaria user, String name) {
        this.user = user;
        this.name = name;
    }

    String email() {
        return user.email();
    }

    DadosPerfil dados() {
        return new DadosPerfil(name, employmentSituation == null ? null : SituacaoProfissional.valueOf(employmentSituation),
                monthsAway, previousCareerArea == null ? null : previousCareerArea.id(),
                desiredCareerArea == null ? null : desiredCareerArea.id(),
                desiredProfession == null ? null : desiredProfession.id(), weeklyLearningHours);
    }

    void atualizar(DadosPerfil details, AreaProfissional previousArea, AreaProfissional desiredArea, Profissao profession) {
        name = details.name().strip();
        employmentSituation = details.employmentSituation() == null ? null : details.employmentSituation().name();
        monthsAway = details.monthsAway();
        previousCareerArea = previousArea;
        desiredCareerArea = desiredArea;
        desiredProfession = profession;
        weeklyLearningHours = details.weeklyLearningHours();
    }
}
