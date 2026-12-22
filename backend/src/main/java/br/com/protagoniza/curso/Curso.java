package br.com.protagoniza.curso;

import java.time.LocalDate;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

@Entity
@Table(name = "courses")
public class Curso {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String title;

    @Column(nullable = false, length = 200)
    private String institution;

    @Column(nullable = false, columnDefinition = "text")
    private String description;

    @Column(name = "duration_minutes")
    private Integer durationMinutes;

    @Column(name = "access_url", nullable = false, columnDefinition = "text")
    private String accessUrl;

    @Column(name = "is_free")
    private Boolean free;

    @Column(name = "enrollment_deadline")
    private LocalDate enrollmentDeadline;

    @Column(length = 20)
    private String language;

    @Column(name = "last_verified_at")
    private LocalDate lastVerifiedAt;

    @Enumerated(EnumType.STRING)
    @Column(name = "certificate_type", nullable = false, length = 20)
    private ClassificacaoCertificado certificateType = ClassificacaoCertificado.NAO_INFORMADO;

    protected Curso() {
    }
}
