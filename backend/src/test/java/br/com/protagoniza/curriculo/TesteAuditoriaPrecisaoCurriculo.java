package br.com.protagoniza.curriculo;

import java.io.ByteArrayOutputStream;
import java.time.LocalDate;
import java.util.List;

import br.com.protagoniza.curriculo.ExtratorDadosCurriculo.ConfiabilidadeDado;
import br.com.protagoniza.curriculo.ExtratorDadosCurriculo.DadosEstruturadosCurriculo;
import br.com.protagoniza.curriculo.IdentificadorCompetenciasCurriculo.TermosCompetencia;
import org.apache.pdfbox.pdmodel.PDDocument;
import org.apache.pdfbox.pdmodel.PDPage;
import org.apache.pdfbox.pdmodel.PDPageContentStream;
import org.apache.pdfbox.pdmodel.common.PDRectangle;
import org.apache.pdfbox.pdmodel.font.PDType1Font;
import org.apache.pdfbox.pdmodel.font.Standard14Fonts;
import org.junit.jupiter.api.Test;

import static org.assertj.core.api.Assertions.assertThat;

class TesteAuditoriaPrecisaoCurriculo {

    private static final List<TermosCompetencia> CATALOGO_AMOSTRA = List.of(
            new TermosCompetencia(1L, "Excel", List.of("Microsoft Excel", "MS Excel", "Planilhas Eletrônicas")),
            new TermosCompetencia(2L, "Atendimento ao Cliente", List.of("Customer Service", "SAC")),
            new TermosCompetencia(3L, "Banco de Dados SQL", List.of("SQL", "PostgreSQL", "MySQL")),
            new TermosCompetencia(4L, "Java", List.of("Spring Boot")),
            new TermosCompetencia(5L, "JavaScript", List.of("JS", "TypeScript")),
            new TermosCompetencia(6L, "Python", List.of("Pandas")),
            new TermosCompetencia(7L, "Recrutamento e Seleção", List.of("R&S", "Triagem de Currículos")),
            new TermosCompetencia(8L, "Didática", List.of("Metodologias de Ensino")),
            new TermosCompetencia(9L, "Conciliação Bancária", List.of("Conferência Bancária")),
            new TermosCompetencia(10L, "Controle de Estoque", List.of("Gestão de Estoque", "Inventory Management"))
    );

    record CasoAuditoria(
            String nomeCaso,
            byte[] pdf,
            String nomeEsperado,
            String emailEsperado,
            boolean esperaTelefone,
            boolean esperaCidade,
            boolean esperaResumo,
            int experienciasEsperadas,
            int formacoesEsperadas,
            int certificacoesEsperadas,
            int idiomasEsperados,
            List<Long> competenciasEsperadas,
            List<Long> competenciasProibidas
    ) {
    }

    @Test
    void auditaPrecisaoECoberturaEmDezCurriculosSinteticosSemInventarDados() throws Exception {
        List<CasoAuditoria> casos = List.of(
                // 1. Primeiro emprego (1 coluna, sem experiencia)
                new CasoAuditoria(
                        "01-Primeiro-Emprego",
                        pdfUmaColuna(List.of(
                                "Larissa Oliveira",
                                "larissa.oliveira@example.test | (11) 91111-2222 | Osasco - SP",
                                "Objetivo profissional",
                                "Ingressar como Assistente Administrativa.",
                                "Formacao academica",
                                "Ensino Medio Completo - Escola Estadual Exemplo",
                                "02/2021 - 12/2023 (Concluido)",
                                "Cursos e certificacoes",
                                "Microsoft Excel Basico - Fundacao Bradesco (20h) 2024",
                                "Idiomas",
                                "Ingles - Basico"
                        )),
                        "Larissa Oliveira", "larissa.oliveira@example.test", true, true, false,
                        0, 1, 1, 1, List.of(1L), List.of(4L, 6L)
                ),
                // 2. Recolocacao profissional (Administracao, multiplas experiencias, datas completas)
                new CasoAuditoria(
                        "02-Recolocacao-Admin",
                        pdfUmaColuna(List.of(
                                "Fernanda Souza",
                                "fernanda.souza@example.test | (21) 92222-3333 | Niteroi - RJ",
                                "Resumo profissional",
                                "Profissional de administracao com foco em planilhas e atendimento ao cliente.",
                                "Experiencia profissional",
                                "Assistente Administrativa | Empresa Alfa",
                                "03/2020 - 11/2023",
                                "Controle de planilhas em Excel e suporte ao cliente.",
                                "",
                                "Auxiliar de Escritorio | Empresa Beta",
                                "01/2018 - 02/2020",
                                "Organizacao de documentos e atendimento telefonico.",
                                "Formacao academica",
                                "Graduacao em Administracao - Faculdade Exemplo",
                                "02/2015 - 12/2018 (Concluido)"
                        )),
                        "Fernanda Souza", "fernanda.souza@example.test", true, true, true,
                        2, 1, 0, 0, List.of(1L, 2L), List.of(3L)
                ),
                // 3. Transicao de carreira (Comercial -> TI, Atual)
                new CasoAuditoria(
                        "03-Transicao-Carreira",
                        pdfUmaColuna(List.of(
                                "Beatriz Almeida",
                                "beatriz.almeida@example.test | (31) 93333-4444 | Belo Horizonte - MG",
                                "Resumo profissional",
                                "Em transicao de carreira para Tecnologia da Informacao, aplicando SQL e JavaScript.",
                                "Experiencia profissional",
                                "Consultora Comercial | Loja Gama",
                                "05/2021 - Atual",
                                "Customer Service e acompanhamento de metas em planilhas.",
                                "Formacao academica",
                                "Tecnologo em Analise e Desenvolvimento de Sistemas - Instituto Exemplo",
                                "02/2024 - Atual (Em andamento)"
                        )),
                        "Beatriz Almeida", "beatriz.almeida@example.test", true, true, true,
                        1, 1, 0, 0, List.of(2L, 3L, 5L), List.of(4L)
                ),
                // 4. TI em 2 colunas + negacao explicita de Python e JavaScript vs Java
                new CasoAuditoria(
                        "04-TI-Duas-Colunas",
                        pdfDuasColunas(
                                List.of("Camila Ferreira", "camila.dev@example.test", "(11) 94444-5555", "Sao Paulo - SP", "",
                                        "Idiomas", "Ingles - Avancado"),
                                List.of("Experiencia profissional", "Desenvolvedora Back-end | Tech Sul", "02/2022 - Atual",
                                        "APIs com Java, Spring Boot e PostgreSQL. Nao possuo experiencia em Python nem JavaScript.",
                                        "", "Estagiaria de TI | Startup Norte", "03/2020 - 01/2022", "Consultas SQL e testes.",
                                        "", "Formacao academica", "Graduacao em Ciencia da Computacao - USP Exemplo", "02/2018 - 12/2021")
                        ),
                        "Camila Ferreira", "camila.dev@example.test", true, true, false,
                        2, 1, 0, 1, List.of(3L, 4L), List.of(5L, 6L)
                ),
                // 5. RH em 2 colunas + datas incompletas (somente ano) + multiplas formacoes
                new CasoAuditoria(
                        "05-RH-Duas-Colunas-Datas-Parciais",
                        pdfDuasColunas(
                                List.of("Renata Mendes", "renata.rh@example.test", "(41) 95555-6666", "Curitiba - PR", "",
                                        "Idiomas", "Espanhol - Intermediario"),
                                List.of("Experiencia profissional", "Analista de RH | Grupo Delta", "2019 - 2022",
                                        "Recrutamento e Selecao e triagem de curriculos.",
                                        "", "Formacao academica", "Pos-graduacao em Gestao de Pessoas - FGV Exemplo", "2022 - 2023",
                                        "", "Graduacao em Psicologia - UFPR Exemplo", "2015 - 2019")
                        ),
                        "Renata Mendes", "renata.rh@example.test", true, true, false,
                        1, 2, 0, 1, List.of(7L), List.of(4L)
                ),
                // 6. Educacao (multiplas formacoes, certificacoes e idiomas)
                new CasoAuditoria(
                        "06-Educacao",
                        pdfUmaColuna(List.of(
                                "Helena Martins",
                                "helena.edu@example.test | (71) 96666-7777 | Salvador - BA",
                                "Resumo profissional",
                                "Educadora com experiencia em didatica e metodologias de ensino.",
                                "Experiencia profissional",
                                "Professora de Ensino Fundamental | Colegios Integrados",
                                "02/2019 - 12/2024",
                                "Planejamento de aulas e avaliacao escolar.",
                                "Formacao academica",
                                "Mestrado em Educacao - UFBA Exemplo",
                                "03/2021 - 08/2023 (Concluido)",
                                "",
                                "Graduacao em Pedagogia - UNEB Exemplo",
                                "02/2015 - 12/2018 (Concluido)",
                                "Cursos e certificacoes",
                                "Educacao Inclusiva - IFRS (60h) 2023",
                                "Didatica Digital - EV.G (30h) 2024",
                                "Idiomas",
                                "Portugues - Nativo, Ingles - Intermediario"
                        )),
                        "Helena Martins", "helena.edu@example.test", true, true, true,
                        1, 2, 2, 2, List.of(8L), List.of(3L)
                ),
                // 7. Financeiro (Desde marco de 2022 + acentuacao)
                new CasoAuditoria(
                        "07-Financeiro",
                        pdfUmaColuna(List.of(
                                "Patrícia Nogueira",
                                "patricia.fin@example.test | (81) 97777-8888 | Recife - PE",
                                "Resumo profissional",
                                "Especialista em conciliacao bancaria e Microsoft Excel.",
                                "Experiencia profissional",
                                "Analista Financeira | Banco Exemplo",
                                "Desde marco de 2022",
                                "Conferencia bancaria diaria e fechamento financeiro."
                        )),
                        "Patrícia Nogueira", "patricia.fin@example.test", true, true, true,
                        1, 0, 0, 0, List.of(1L, 9L), List.of(4L)
                ),
                // 8. Logistica em ingles (Work Experience, Education, Languages, Present)
                new CasoAuditoria(
                        "08-Logistica-Ingles",
                        pdfUmaColuna(List.of(
                                "Juliana Ribeiro",
                                "juliana.ops@example.test | (51) 98888-9999 | Porto Alegre - RS",
                                "Professional Summary",
                                "Operations analyst experienced in Inventory Management and MS Excel.",
                                "Work Experience",
                                "Logistics Analyst | Global Cargo",
                                "March 2023 - Present",
                                "Inventory control and supplier scheduling.",
                                "Education",
                                "Bachelor in Logistics - PUCRS Exemplo",
                                "02/2019 - 12/2022",
                                "Languages",
                                "English - Fluent"
                        )),
                        "Juliana Ribeiro", "juliana.ops@example.test", true, true, true,
                        1, 1, 0, 1, List.of(1L, 10L), List.of(4L)
                ),
                // 9. Minimalista com campos ausentes (nao pode inventar telefone, cidade, resumo, experiencia, idioma)
                new CasoAuditoria(
                        "09-Minimalista-Ausentes",
                        pdfUmaColuna(List.of(
                                "Sofia Barros",
                                "sofia.barros@example.test",
                                "Objetivo profissional",
                                "Primeira oportunidade na area administrativa."
                        )),
                        "Sofia Barros", "sofia.barros@example.test", false, false, false,
                        0, 0, 0, 0, List.of(), List.of(1L, 2L, 3L)
                ),
                // 10. Longo multipaginas (2 paginas, multiplas experiencias e formacoes)
                new CasoAuditoria(
                        "10-Multipaginas",
                        pdfDuasPaginas(
                                List.of(
                                        "Gabriela Teixeira",
                                        "gabriela.t@example.test | (61) 99999-0000 | Brasilia - DF",
                                        "Resumo profissional",
                                        "Profissional multidisciplinar em administracao, atendimento e analise de dados com SQL.",
                                        "Experiencia profissional",
                                        "Coordenadora Administrativa | Empresa Um",
                                        "01/2023 - Atual",
                                        "Gestao de equipe e relatorios em Microsoft Excel.",
                                        "",
                                        "Analista Administrativa | Empresa Dois",
                                        "03/2020 - 12/2022",
                                        "Atendimento ao cliente e controle de estoque."
                                ),
                                List.of(
                                        "Formacao academica",
                                        "Graduacao em Administracao - UnB Exemplo",
                                        "02/2016 - 12/2019 (Concluido)",
                                        "Idiomas",
                                        "Ingles - Avancado"
                                )
                        ),
                        "Gabriela Teixeira", "gabriela.t@example.test", true, true, true,
                        2, 1, 0, 1, List.of(1L, 2L, 3L, 10L), List.of(6L)
                )
        );

        int camposEsperados = 0;
        int camposCorretos = 0;
        int camposFalsoNegativo = 0;
        int camposInventados = 0;
        int compEsperadasTotal = 0;
        int compAcertos = 0;
        int compFalsosPositivos = 0;

        var relatorio = new StringBuilder("\n=== AUDITORIA DE PRECISAO (10 CURRICULOS SINTETICOS) ===\n");
        for (CasoAuditoria caso : casos) {
            String texto = ExtratorTextoCurriculoPdf.extrair(caso.pdf());
            DadosEstruturadosCurriculo d = ExtratorDadosCurriculo.extrair(texto);
            List<Long> comps = IdentificadorCompetenciasCurriculo.identificar(texto, CATALOGO_AMOSTRA);

            // Nome
            camposEsperados++;
            if (caso.nomeEsperado().equals(d.contato().nome())) camposCorretos++; else camposFalsoNegativo++;
            // Email
            camposEsperados++;
            if (caso.emailEsperado().equals(d.contato().email())) camposCorretos++; else camposFalsoNegativo++;
            // Telefone
            if (caso.esperaTelefone()) {
                camposEsperados++;
                if (d.contato().telefone() != null) camposCorretos++; else camposFalsoNegativo++;
            } else if (d.contato().telefone() != null) {
                camposInventados++;
            }
            // Cidade
            if (caso.esperaCidade()) {
                camposEsperados++;
                if (d.contato().cidadeEstado() != null) camposCorretos++; else camposFalsoNegativo++;
            } else if (d.contato().cidadeEstado() != null) {
                camposInventados++;
            }
            // Resumo
            if (caso.esperaResumo()) {
                camposEsperados++;
                if (d.resumo() != null && !d.resumo().conteudo().isBlank()) camposCorretos++; else camposFalsoNegativo++;
            } else if (d.resumo() != null) {
                camposInventados++;
            }
            // Experiencias
            if (caso.experienciasEsperadas() > 0) {
                camposEsperados += caso.experienciasEsperadas();
                int achadas = Math.min(d.experiencias().size(), caso.experienciasEsperadas());
                camposCorretos += achadas;
                camposFalsoNegativo += (caso.experienciasEsperadas() - achadas);
                if (d.experiencias().size() > caso.experienciasEsperadas()) {
                    camposInventados += (d.experiencias().size() - caso.experienciasEsperadas());
                }
            } else if (!d.experiencias().isEmpty()) {
                camposInventados += d.experiencias().size();
            }
            // Formacoes
            if (caso.formacoesEsperadas() > 0) {
                camposEsperados += caso.formacoesEsperadas();
                int achadas = Math.min(d.formacoes().size(), caso.formacoesEsperadas());
                camposCorretos += achadas;
                camposFalsoNegativo += (caso.formacoesEsperadas() - achadas);
            } else if (!d.formacoes().isEmpty()) {
                camposInventados += d.formacoes().size();
            }
            // Certificacoes
            if (caso.certificacoesEsperadas() > 0) {
                camposEsperados += caso.certificacoesEsperadas();
                int achadas = Math.min(d.certificacoes().size(), caso.certificacoesEsperadas());
                camposCorretos += achadas;
                camposFalsoNegativo += (caso.certificacoesEsperadas() - achadas);
            } else if (!d.certificacoes().isEmpty()) {
                camposInventados += d.certificacoes().size();
            }
            // Idiomas
            if (caso.idiomasEsperados() > 0) {
                camposEsperados += caso.idiomasEsperados();
                int achados = Math.min(d.idiomas().size(), caso.idiomasEsperados());
                camposCorretos += achados;
                camposFalsoNegativo += (caso.idiomasEsperados() - achados);
            } else if (!d.idiomas().isEmpty()) {
                camposInventados += d.idiomas().size();
            }

            // Verifica data parcial no caso 05 (nunca inventar mes/dia)
            if (caso.nomeCaso().equals("05-RH-Duas-Colunas-Datas-Parciais")) {
                assertThat(d.experiencias()).hasSize(1);
                assertThat(d.experiencias().getFirst().startedOn()).isNull();
                assertThat(d.experiencias().getFirst().endedOn()).isNull();
                assertThat(d.experiencias().getFirst().confiabilidade()).isEqualTo(ConfiabilidadeDado.INCOMPLETA);
            }

            // Competencias
            for (Long esperada : caso.competenciasEsperadas()) {
                compEsperadasTotal++;
                if (comps.contains(esperada)) compAcertos++;
            }
            for (Long proibida : caso.competenciasProibidas()) {
                if (comps.contains(proibida)) compFalsosPositivos++;
            }

            relatorio.append(String.format(
                    "%-34s | exp=%d/%d | form=%d/%d | cert=%d/%d | idio=%d/%d | skills=%s%n",
                    caso.nomeCaso(), d.experiencias().size(), caso.experienciasEsperadas(),
                    d.formacoes().size(), caso.formacoesEsperadas(),
                    d.certificacoes().size(), caso.certificacoesEsperadas(),
                    d.idiomas().size(), caso.idiomasEsperados(), comps));
        }

        double coberturaCampos = (100.0 * camposCorretos) / camposEsperados;
        double coberturaSkills = (100.0 * compAcertos) / compEsperadasTotal;
        relatorio.append(String.format(
                "TOTAL CAMPOS: %d/%d corretos (%.1f%%), falsosNegativos=%d, inventados=%d%n",
                camposCorretos, camposEsperados, coberturaCampos, camposFalsoNegativo, camposInventados));
        relatorio.append(String.format(
                "TOTAL SKILLS: %d/%d corretas (%.1f%%), falsosPositivos=%d%n",
                compAcertos, compEsperadasTotal, coberturaSkills, compFalsosPositivos));
        System.out.println(relatorio);

        assertThat(camposInventados).isZero();
        assertThat(compFalsosPositivos).isZero();
        assertThat(coberturaCampos).isGreaterThanOrEqualTo(95.0);
        assertThat(coberturaSkills).isEqualTo(100.0);
    }

    private static byte[] pdfUmaColuna(List<String> linhas) throws Exception {
        try (var doc = new PDDocument(); var out = new ByteArrayOutputStream()) {
            var page = new PDPage(PDRectangle.A4);
            doc.addPage(page);
            var font = new PDType1Font(Standard14Fonts.FontName.HELVETICA);
            try (var cs = new PDPageContentStream(doc, page)) {
                escreverBloco(cs, font, 48, 780, linhas);
            }
            doc.save(out);
            return out.toByteArray();
        }
    }

    private static byte[] pdfDuasColunas(List<String> esquerda, List<String> direita) throws Exception {
        try (var doc = new PDDocument(); var out = new ByteArrayOutputStream()) {
            var page = new PDPage(PDRectangle.A4);
            doc.addPage(page);
            var font = new PDType1Font(Standard14Fonts.FontName.HELVETICA);
            try (var cs = new PDPageContentStream(doc, page)) {
                escreverBloco(cs, font, 40, 780, esquerda);
                escreverBloco(cs, font, 240, 780, direita);
            }
            doc.save(out);
            return out.toByteArray();
        }
    }

    private static byte[] pdfDuasPaginas(List<String> pag1, List<String> pag2) throws Exception {
        try (var doc = new PDDocument(); var out = new ByteArrayOutputStream()) {
            var font = new PDType1Font(Standard14Fonts.FontName.HELVETICA);
            for (List<String> linhas : List.of(pag1, pag2)) {
                var page = new PDPage(PDRectangle.A4);
                doc.addPage(page);
                try (var cs = new PDPageContentStream(doc, page)) {
                    escreverBloco(cs, font, 48, 780, linhas);
                }
            }
            doc.save(out);
            return out.toByteArray();
        }
    }

    private static void escreverBloco(PDPageContentStream cs, PDType1Font font, float x, float y, List<String> linhas) throws Exception {
        cs.beginText();
        cs.setFont(font, 10);
        cs.setLeading(14f);
        cs.newLineAtOffset(x, y);
        for (String linha : linhas) {
            cs.showText(GeradorPdfCurriculo.sanitizarWinAnsi(linha));
            cs.newLine();
        }
        cs.endText();
    }
}
