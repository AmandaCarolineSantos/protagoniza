from datetime import datetime, timedelta, timezone
import os
from pathlib import Path
from tempfile import TemporaryDirectory
import unittest

from scripts.operacao.gerenciar_backups import (
    carregar_exclusoes,
    expirar_backups,
    gerar_sql_reaplicacao,
    registrar_exclusao,
)


class TesteGerenciarBackups(unittest.TestCase):
    def test_expira_apenas_backups_acima_de_30_dias(self):
        agora = datetime(2026, 12, 22, 12, 0, tzinfo=timezone.utc)
        with TemporaryDirectory() as tmp:
            pasta = Path(tmp)
            antigo = pasta / "protagoniza-antigo.dump"
            recente = pasta / "protagoniza-recente.dump"
            antigo.write_bytes(b"PGDMP-ficticio")
            recente.write_bytes(b"PGDMP-ficticio")
            ts_antigo = (agora - timedelta(days=31)).timestamp()
            ts_recente = (agora - timedelta(days=5)).timestamp()
            os.utime(antigo, (ts_antigo, ts_antigo))
            os.utime(recente, (ts_recente, ts_recente))

            removidos = expirar_backups(pasta, retencao_dias=30, referencia=agora)
            self.assertEqual(removidos, ["protagoniza-antigo.dump"])
            self.assertFalse(antigo.exists())
            self.assertTrue(recente.exists())

    def test_registra_exclusao_sem_dados_pessoais_e_gera_sql_transacional(self):
        agora = datetime(2026, 12, 22, 12, 0, tzinfo=timezone.utc)
        with TemporaryDirectory() as tmp:
            registro = Path(tmp) / "exclusoes.jsonl"
            registrar_exclusao(registro, 10, retencao_dias=30, referencia=agora - timedelta(days=40))
            registrar_exclusao(registro, 42, retencao_dias=30, referencia=agora)

            ativas = carregar_exclusoes(registro, limite=agora - timedelta(days=30))
            self.assertEqual(list(ativas.keys()), [42])
            conteudo = registro.read_text(encoding="utf-8")
            self.assertNotIn("@", conteudo)
            sql = gerar_sql_reaplicacao(registro, limite=agora - timedelta(days=30))
            self.assertIn("BEGIN;", sql)
            self.assertIn("DELETE FROM user_accounts WHERE id IN (42);", sql)
            self.assertIn("COMMIT;", sql)
