import datetime as dt
import pathlib
import sys
import unittest

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parents[1] / "operacao"))
import auditar_catalogo_cursos as auditoria


class TesteAuditarCatalogoCursos(unittest.TestCase):
    def test_hoje_sao_paulo_respeita_meia_noite_local(self):
        # 2027-01-01T02:59:59Z ainda é 31/12/2026 em America/Sao_Paulo
        antes = dt.datetime(2027, 1, 1, 2, 59, 59, tzinfo=dt.timezone.utc)
        self.assertEqual(auditoria.hoje_sao_paulo(antes), dt.date(2026, 12, 31))

        # 2027-01-01T03:00:00Z já é 01/01/2027 em America/Sao_Paulo
        depois = dt.datetime(2027, 1, 1, 3, 0, 0, tzinfo=dt.timezone.utc)
        self.assertEqual(auditoria.hoje_sao_paulo(depois), dt.date(2027, 1, 1))

    def test_classificacao_http_nao_trata_403_429_ou_timeout_como_indisponibilidade_definitiva(self):
        self.assertEqual(auditoria.classificar_status_http(200), "DISPONIVEL")
        self.assertEqual(auditoria.classificar_status_http(403), "BLOQUEIO_ANTIBOT_REVISAR_MANUALMENTE")
        self.assertEqual(auditoria.classificar_status_http(429), "ERRO_TEMPORARIO_REVALIDAR")
        self.assertEqual(auditoria.classificar_status_http(503), "ERRO_TEMPORARIO_REVALIDAR")
        self.assertEqual(auditoria.classificar_status_http(None, erro="timeout"), "ERRO_TEMPORARIO_TIMEOUT")
        self.assertEqual(auditoria.classificar_status_http(404), "POTENCIALMENTE_INDISPONIVEL_REVISAR")
        self.assertEqual(auditoria.classificar_status_http(410), "POTENCIALMENTE_INDISPONIVEL_REVISAR")

    def test_auditoria_identifica_encerrados_proximos_sem_verificacao_e_competencias_descobertas(self):
        cursos = [
            auditoria.RegistroCurso(
                id=1,
                titulo="Curso Contínuo",
                instituicao="EV.G",
                url="https://example.org/1",
                prazo=None,
                verificado_em=dt.date(2026, 12, 20),
                competencias=("Excel",),
            ),
            auditoria.RegistroCurso(
                id=2,
                titulo="Curso Encerrado IFRS",
                instituicao="IFRS",
                url="https://example.org/2",
                prazo=dt.date(2026, 12, 31),
                verificado_em=None,
                competencias=("Comunicação",),
            ),
            auditoria.RegistroCurso(
                id=3,
                titulo="Curso Próximo Vencimento",
                instituicao="Santander Open Academy",
                url="https://example.org/3",
                prazo=dt.date(2027, 1, 15),
                verificado_em=dt.date(2026, 8, 1),
                competencias=("SQL",),
            ),
        ]
        res = auditoria.auditar_catalogo(
            cursos,
            todas_competencias=["Excel", "Comunicação", "SQL", "Sem Curso"],
            hoje=dt.date(2027, 1, 1),
            janela_vencimento_dias=30,
            max_dias_verificacao=90,
            verificar_links=False,
        )
        self.assertEqual(res["total_cadastrados"], 3)
        self.assertEqual(res["total_disponiveis"], 2)
        self.assertEqual(res["total_encerrados"], 1)
        self.assertEqual(res["instituicoes_abertas"], ["EV.G", "Santander Open Academy"])
        self.assertEqual([c.id for c in res["proximos_encerramento"]], [3])
        self.assertEqual([c.id for c in res["encerrados"]], [2])
        self.assertEqual([c.id for c in res["precisam_verificacao"]], [2, 3])
        self.assertEqual(res["competencias_sem_oferta"], ["Comunicação", "Sem Curso"])

        md = auditoria.formatar_relatorio_markdown(res)
        self.assertIn("Relatório de Auditoria Periódica", md)
        self.assertIn("Curso Encerrado IFRS", md)
        self.assertIn("Curso Próximo Vencimento", md)
        self.assertIn("Comunicação", md)


if __name__ == "__main__":
    unittest.main()
