package br.com.protagoniza.curriculo;

import java.time.LocalDate;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.stream.Collectors;

import br.com.protagoniza.catalogo.ConsultasCatalogo;
import br.com.protagoniza.catalogo.ConsultasCatalogo.TermoCompetencia;
import br.com.protagoniza.curriculo.ExtratorDadosCurriculo.CertificacaoExtraida;
import br.com.protagoniza.curriculo.ExtratorDadosCurriculo.ConfiabilidadeDado;
import br.com.protagoniza.curriculo.ExtratorDadosCurriculo.ContatoExtraido;
import br.com.protagoniza.curriculo.ExtratorDadosCurriculo.DadosEstruturadosCurriculo;
import br.com.protagoniza.curriculo.ExtratorDadosCurriculo.ExperienciaExtraida;
import br.com.protagoniza.curriculo.ExtratorDadosCurriculo.FormacaoExtraida;
import br.com.protagoniza.curriculo.ExtratorDadosCurriculo.IdiomaExtraido;
import br.com.protagoniza.curriculo.ExtratorDadosCurriculo.TextoExtraido;
import br.com.protagoniza.curriculo.IdentificadorCompetenciasCurriculo.ConfiabilidadeCompetencia;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional(readOnly = true)
class ServicoAnaliseCurriculo {

    private final ConsultasCatalogo catalog;
    private final JdbcClient jdbc;

    ServicoAnaliseCurriculo(ConsultasCatalogo catalog, JdbcClient jdbc) {
        this.catalog = catalog;
        this.jdbc = jdbc;
    }

    ResultadoAnaliseCurriculo analisar(long userId, byte[] pdfBytes) {
        // O PDF e processado exclusivamente em memoria/scratch limitado e descartado ao fim da chamada.
        String texto = ExtratorTextoCurriculoPdf.extrair(pdfBytes);

        Map<Long, List<TermoCompetencia>> bySkill = catalog.listarTermosCompetencias().stream().collect(Collectors.groupingBy(
                TermoCompetencia::skillId, LinkedHashMap::new, Collectors.toList()));
        List<IdentificadorCompetenciasCurriculo.TermosCompetencia> terms = bySkill.values().stream()
                .map(matches -> new IdentificadorCompetenciasCurriculo.TermosCompetencia(
                        matches.getFirst().skillId(),
                        matches.getFirst().name(),
                        matches.stream().map(TermoCompetencia::synonym).filter(Objects::nonNull).toList()))
                .toList();

        List<IdentificadorCompetenciasCurriculo.ResultadoCompetencia> detalhadasBrutas =
                IdentificadorCompetenciasCurriculo.identificarDetalhado(texto, terms);

        List<SugestaoCompetencia> skills = detalhadasBrutas.stream()
                .filter(r -> r.confiabilidade() == ConfiabilidadeCompetencia.IDENTIFICADA)
                .map(r -> new SugestaoCompetencia(r.skillId(), bySkill.get(r.skillId()).getFirst().name()))
                .toList();

        List<CompetenciaAnalisada> competenciasDetalhadas = detalhadasBrutas.stream()
                .map(r -> new CompetenciaAnalisada(
                        r.skillId(),
                        bySkill.get(r.skillId()).getFirst().name(),
                        r.confiabilidade() == ConfiabilidadeCompetencia.IDENTIFICADA
                                ? ConfiabilidadeDado.IDENTIFICADA
                                : ConfiabilidadeDado.REVISAO,
                        r.confiabilidade() == ConfiabilidadeCompetencia.IGNORADA_POR_CONTEXTO
                                ? "Mencionada em contexto negativo ou como interesse futuro; confirme apenas se já dominar."
                                : null))
                .toList();

        DadosEstruturadosCurriculo estruturados = ExtratorDadosCurriculo.extrair(texto);
        List<ExperienciaExistente> existentes = carregarExperienciasExistentes(userId);
        List<ExperienciaExtraida> experiencias = estruturados.experiencias().stream()
                .map(exp -> sinalizarDuplicidade(exp, existentes))
                .toList();

        return new ResultadoAnaliseCurriculo(
                skills,
                competenciasDetalhadas,
                estruturados.contato(),
                estruturados.resumo(),
                estruturados.objetivo(),
                experiencias,
                estruturados.formacoes(),
                estruturados.certificacoes(),
                estruturados.idiomas(),
                estruturados.avisos()
        );
    }

    private List<ExperienciaExistente> carregarExperienciasExistentes(long userId) {
        return jdbc.sql("""
                SELECT e.id, e.role, e.organization, e.started_on, e.ended_on
                FROM professional_experiences e
                JOIN professional_profiles p ON p.id = e.profile_id
                WHERE p.user_id = :userId
                """).param("userId", userId)
                .query((rs, row) -> new ExperienciaExistente(
                        rs.getLong("id"),
                        rs.getString("role"),
                        rs.getString("organization"),
                        rs.getObject("started_on", LocalDate.class),
                        rs.getObject("ended_on", LocalDate.class)))
                .list();
    }

    private ExperienciaExtraida sinalizarDuplicidade(ExperienciaExtraida extraida, List<ExperienciaExistente> existentes) {
        String cargoNorm = NormalizadorTextoCurriculo.normalizarParaComparacao(extraida.role());
        String empresaNorm = NormalizadorTextoCurriculo.normalizarParaComparacao(extraida.organization());
        if (cargoNorm.isEmpty()) {
            return extraida;
        }
        for (ExperienciaExistente existente : existentes) {
            String cargoEx = NormalizadorTextoCurriculo.normalizarParaComparacao(existente.role());
            String empresaEx = NormalizadorTextoCurriculo.normalizarParaComparacao(existente.organization());
            boolean mesmoCargo = cargoNorm.equals(cargoEx);
            boolean mesmaEmpresa = empresaNorm.equals(empresaEx) || (empresaNorm.isEmpty() && empresaEx.isEmpty());
            boolean mesmoPeriodo = Objects.equals(extraida.startedOn(), existente.startedOn())
                    && Objects.equals(extraida.endedOn(), existente.endedOn());
            if (mesmoCargo && (mesmaEmpresa || mesmoPeriodo)) {
                return extraida.comDuplicidade(existente.id());
            }
        }
        return extraida;
    }

    private record ExperienciaExistente(long id, String role, String organization, LocalDate startedOn, LocalDate endedOn) {
    }

    record SugestaoCompetencia(long id, String name) {
    }

    record CompetenciaAnalisada(long id, String name, ConfiabilidadeDado confiabilidade, String observacao) {
    }

    record ResultadoAnaliseCurriculo(
            List<SugestaoCompetencia> skills,
            List<CompetenciaAnalisada> competenciasDetalhadas,
            ContatoExtraido contato,
            TextoExtraido resumo,
            TextoExtraido objetivo,
            List<ExperienciaExtraida> experiencias,
            List<FormacaoExtraida> formacoes,
            List<CertificacaoExtraida> certificacoes,
            List<IdiomaExtraido> idiomas,
            List<String> avisos
    ) {
    }
}
