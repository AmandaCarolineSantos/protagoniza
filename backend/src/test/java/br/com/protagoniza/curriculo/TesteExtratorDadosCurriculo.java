package br.com.protagoniza.curriculo;

import java.io.ByteArrayOutputStream;
import java.time.LocalDate;

import br.com.protagoniza.curriculo.ExtratorDadosCurriculo.ConfiabilidadeDado;
import br.com.protagoniza.curriculo.ExtratorDadosCurriculo.DadosEstruturadosCurriculo;
import org.apache.pdfbox.pdmodel.PDDocument;
import org.apache.pdfbox.pdmodel.PDPage;
import org.apache.pdfbox.pdmodel.PDPageContentStream;
import org.apache.pdfbox.pdmodel.common.PDRectangle;
import org.apache.pdfbox.pdmodel.font.PDType1Font;
import org.apache.pdfbox.pdmodel.font.Standard14Fonts;
import org.junit.jupiter.api.Test;

import static org.assertj.core.api.Assertions.assertThat;

class TesteExtratorDadosCurriculo {

    @Test
    void extraiCurriculoEmPortuguesComMultiplasExperienciasEPeriodosVariados() {
        String texto = """
                Mariana Costa Silva
                mariana.costa@example.test | (11) 98765-4321 | São Paulo - SP
                linkedin.com/in/marianacosta | github.com/marianacosta

                Resumo profissional
                Profissional com experiência em desenvolvimento de APIs e organização de processos.

                Objetivo profissional
                Atuar como Desenvolvedora Back-end.

                Experiência profissional
                Desenvolvedora Java | Empresa ABC
                Março de 2023 – Atual
                • Desenvolvimento de APIs REST e testes unitários.
                • Manutenção de sistemas em produção.

                Analista Administrativo - Empresa XYZ
                03/2020 - 12/2022
                • Controle de planilhas e elaboração de relatórios gerenciais.

                Formação acadêmica
                Graduação em Sistemas de Informação - Universidade Exemplo
                02/2018 - 12/2021 (Concluído)

                Cursos e certificações
                Excel Avançado - Fundação Bradesco (40h) 2023
                Java Fundamentos - IFRS (60 horas) 2024

                Idiomas
                Português - Nativo, Inglês - Intermediário
                """;

        DadosEstruturadosCurriculo dados = ExtratorDadosCurriculo.extrair(texto);

        assertThat(dados.contato().nome()).isEqualTo("Mariana Costa Silva");
        assertThat(dados.contato().email()).isEqualTo("mariana.costa@example.test");
        assertThat(dados.contato().telefone()).contains("98765-4321");
        assertThat(dados.contato().cidadeEstado()).isEqualTo("São Paulo - SP");
        assertThat(dados.contato().links()).contains("https://linkedin.com/in/marianacosta", "https://github.com/marianacosta");
        assertThat(dados.resumo().conteudo()).contains("desenvolvimento de APIs");
        assertThat(dados.objetivo().conteudo()).contains("Desenvolvedora Back-end");

        assertThat(dados.experiencias()).hasSize(2);
        var exp1 = dados.experiencias().get(0);
        assertThat(exp1.role()).isEqualTo("Desenvolvedora Java");
        assertThat(exp1.organization()).isEqualTo("Empresa ABC");
        assertThat(exp1.startedOn()).isEqualTo(LocalDate.of(2023, 3, 1));
        assertThat(exp1.endedOn()).isNull();
        assertThat(exp1.empregoAtual()).isTrue();
        assertThat(exp1.confiabilidade()).isEqualTo(ConfiabilidadeDado.IDENTIFICADA);
        assertThat(exp1.description()).contains("APIs REST");

        var exp2 = dados.experiencias().get(1);
        assertThat(exp2.role()).isEqualTo("Analista Administrativo");
        assertThat(exp2.organization()).isEqualTo("Empresa XYZ");
        assertThat(exp2.startedOn()).isEqualTo(LocalDate.of(2020, 3, 1));
        assertThat(exp2.endedOn()).isEqualTo(LocalDate.of(2022, 12, 1));
        assertThat(exp2.empregoAtual()).isFalse();

        assertThat(dados.formacoes()).hasSize(1);
        assertThat(dados.formacoes().getFirst().level()).isEqualTo("GRADUACAO");
        assertThat(dados.formacoes().getFirst().status()).isEqualTo("CONCLUIDO");

        assertThat(dados.certificacoes()).hasSize(2);
        assertThat(dados.certificacoes().getFirst().workloadHours()).isEqualTo(40);

        assertThat(dados.idiomas()).hasSize(2);
        assertThat(dados.idiomas()).extracting(ExtratorDadosCurriculo.IdiomaExtraido::language)
                .containsExactly("Português", "Inglês");
        assertThat(dados.idiomas().get(1).level()).isEqualTo("INTERMEDIARIO");
    }

    @Test
    void naoInventaMesOuDiaQuandoPeriodoInformaApenasAno() {
        String texto = """
                Camila Rocha
                camila@example.test

                Experiências
                Assistente Comercial | Loja Exemplo
                2021 – 2023
                Atendimento ao cliente e organização de pedidos.
                """;

        DadosEstruturadosCurriculo dados = ExtratorDadosCurriculo.extrair(texto);

        assertThat(dados.experiencias()).hasSize(1);
        var exp = dados.experiencias().getFirst();
        assertThat(exp.startedOn()).isNull();
        assertThat(exp.endedOn()).isNull();
        assertThat(exp.periodoTexto()).isEqualTo("2021 – 2023");
        assertThat(exp.confiabilidade()).isEqualTo(ConfiabilidadeDado.INCOMPLETA);
        assertThat(exp.aviso()).contains("data parcial");
    }

    @Test
    void reconheceSecoesEmInglesEDatasDesdeOuPresent() {
        String texto = """
                Ana Beatriz Souza
                ana.souza@example.test

                Professional Summary
                Customer support specialist transitioning to data analytics.

                Work Experience
                Support Analyst | Tech Corp
                March 2023 - Present
                Handling tickets and SQL reports.

                Education
                Bachelor in Business Administration - State University
                2019 - 2022

                Languages
                English - Advanced
                """;

        DadosEstruturadosCurriculo dados = ExtratorDadosCurriculo.extrair(texto);

        assertThat(dados.resumo().conteudo()).contains("Customer support specialist");
        assertThat(dados.experiencias()).hasSize(1);
        assertThat(dados.experiencias().getFirst().startedOn()).isEqualTo(LocalDate.of(2023, 3, 1));
        assertThat(dados.experiencias().getFirst().empregoAtual()).isTrue();
        assertThat(dados.formacoes()).hasSize(1);
        assertThat(dados.idiomas()).hasSize(1);
        assertThat(dados.idiomas().getFirst().language()).isEqualTo("Inglês");
        assertThat(dados.idiomas().getFirst().level()).isEqualTo("AVANCADO");
    }

    @Test
    void naoDeduzIdiomaNemInventaExperienciaEmDocumentoSemSecoesProfissionais() {
        String texto = """
                Documento informativo sobre organização de eventos comunitários.
                Nenhuma experiência profissional ou idioma foi listado neste texto.
                """;

        DadosEstruturadosCurriculo dados = ExtratorDadosCurriculo.extrair(texto);

        assertThat(dados.experiencias()).isEmpty();
        assertThat(dados.formacoes()).isEmpty();
        assertThat(dados.idiomas()).isEmpty();
        assertThat(dados.avisos()).isNotEmpty();
    }

    @Test
    void reconheceFormatoDesdeComMesEAno() {
        var periodo = ExtratorPeriodoCurriculo.extrair("Desde março de 2023");
        assertThat(periodo).isPresent();
        assertThat(periodo.get().startedOn()).isEqualTo(LocalDate.of(2023, 3, 1));
        assertThat(periodo.get().endedOn()).isNull();
        assertThat(periodo.get().empregoAtual()).isTrue();
        assertThat(periodo.get().dataParcial()).isFalse();
    }

    @Test
    void extraiInformacoesDePdfComLayoutDuasColunas() throws Exception {
        byte[] pdfDuasColunas;
        try (var doc = new PDDocument(); var out = new ByteArrayOutputStream()) {
            var page = new PDPage(PDRectangle.A4);
            doc.addPage(page);
            var font = new PDType1Font(Standard14Fonts.FontName.HELVETICA);
            try (var cs = new PDPageContentStream(doc, page)) {
                // Coluna esquerda (x=40): contato, idiomas e competencias
                cs.beginText();
                cs.setFont(font, 10);
                cs.setLeading(14f);
                cs.newLineAtOffset(40, 780);
                for (String linha : new String[]{
                        "Renata Gomes",
                        "renata.gomes@example.test",
                        "(21) 99887-6655",
                        "Rio de Janeiro - RJ",
                        "",
                        "Idiomas",
                        "Ingles - Avancado",
                        "Espanhol - Basico"
                }) {
                    cs.showText(linha);
                    cs.newLine();
                }
                cs.endText();

                // Coluna direita (x=250): experiencia e formacao
                cs.beginText();
                cs.setFont(font, 10);
                cs.setLeading(14f);
                cs.newLineAtOffset(250, 780);
                for (String linha : new String[]{
                        "Experiencia profissional",
                        "Analista de RH | Empresa Delta",
                        "04/2021 - Atual",
                        "Recrutamento, selecao e entrevistas por competencias.",
                        "",
                        "Formacao academica",
                        "Graduacao em Psicologia - Universidade Exemplo",
                        "02/2016 - 12/2020 (Concluido)"
                }) {
                    cs.showText(linha);
                    cs.newLine();
                }
                cs.endText();
            }
            doc.save(out);
            pdfDuasColunas = out.toByteArray();
        }

        String textoExtraido = ExtratorTextoCurriculoPdf.extrair(pdfDuasColunas);
        DadosEstruturadosCurriculo dados = ExtratorDadosCurriculo.extrair(textoExtraido);

        assertThat(dados.contato().nome()).isEqualTo("Renata Gomes");
        assertThat(dados.contato().email()).isEqualTo("renata.gomes@example.test");
        assertThat(dados.experiencias()).hasSize(1);
        assertThat(dados.experiencias().getFirst().role()).isEqualTo("Analista de RH");
        assertThat(dados.experiencias().getFirst().organization()).isEqualTo("Empresa Delta");
        assertThat(dados.experiencias().getFirst().startedOn()).isEqualTo(LocalDate.of(2021, 4, 1));
        assertThat(dados.experiencias().getFirst().empregoAtual()).isTrue();
        assertThat(dados.formacoes()).hasSize(1);
        assertThat(dados.idiomas()).hasSize(2);
    }

    @Test
    void reconheceCargoEEmpresaQuandoEmpresaApareceAntesDoCargoEmLinhaUnicaOuDuasLinhas() {
        String texto = """
                Juliana Ferreira
                juliana.ferreira@example.test

                Experiência profissional
                Banco Horizonte S.A. — Analista Financeira
                01/2022 - Atual
                Conciliação bancária e relatórios gerenciais.

                Hospital São Lucas
                Enfermeira Assistencial
                03/2019 - 12/2021
                Atendimento em clínica médica e prontuário eletrônico.

                Coordenadora de Projetos | Instituto Conecta
                02/2017 - 02/2019
                Gestão de cronogramas e equipes multidisciplinares.
                """;

        DadosEstruturadosCurriculo dados = ExtratorDadosCurriculo.extrair(texto);

        assertThat(dados.experiencias()).hasSize(3);

        var exp1 = dados.experiencias().get(0);
        assertThat(exp1.role()).isEqualTo("Analista Financeira");
        assertThat(exp1.organization()).isEqualTo("Banco Horizonte S.A.");

        var exp2 = dados.experiencias().get(1);
        assertThat(exp2.role()).isEqualTo("Enfermeira Assistencial");
        assertThat(exp2.organization()).isEqualTo("Hospital São Lucas");

        var exp3 = dados.experiencias().get(2);
        assertThat(exp3.role()).isEqualTo("Coordenadora de Projetos");
        assertThat(exp3.organization()).isEqualTo("Instituto Conecta");
    }
}
