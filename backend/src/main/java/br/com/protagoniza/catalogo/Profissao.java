package br.com.protagoniza.catalogo;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;

@Entity
@Table(name = "professions")
public class Profissao {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "career_area_id", nullable = false)
    private AreaProfissional careerArea;

    @Column(nullable = false, length = 150)
    private String name;

    protected Profissao() {
    }

    public Long id() {
        return id;
    }

    public Long idAreaProfissional() {
        return careerArea.id();
    }
}
