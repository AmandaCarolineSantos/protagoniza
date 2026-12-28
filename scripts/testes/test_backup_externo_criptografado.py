"""Testa o fluxo de criptografia AES-256, checksum SHA-256 e descriptografia de backup."""

import hashlib
import shutil
import subprocess
import tempfile
import unittest
from pathlib import Path


class TesteBackupExternoCriptografado(unittest.TestCase):
    def test_script_shell_contem_controles_obrigatorios_de_seguranca(self):
        script = Path(__file__).resolve().parents[2] / "scripts" / "operacao" / "backup_externo_criptografado.sh"
        conteudo = script.read_text(encoding="utf-8")
        self.assertIn("flock -n", conteudo)
        self.assertIn("openssl enc -aes-256-cbc -pbkdf2", conteudo)
        self.assertIn("openssl dgst -sha256 -mac HMAC", conteudo)
        self.assertIn("sha256sum", conteudo)
        self.assertIn("exclusoes.jsonl", conteudo)
        self.assertIn("--min-age", conteudo)
        self.assertIn("chmod 600", conteudo)

    def _localizar_openssl(self):
        return shutil.which("openssl") or next(
            (p for p in (r"C:\Program Files\Git\usr\bin\openssl.exe", r"C:\Program Files\Git\mingw64\bin\openssl.exe") if Path(p).is_file()),
            None,
        )

    def _calcular_hmac(self, openssl, chave_texto, arquivo):
        res = subprocess.run(
            [openssl, "dgst", "-sha256", "-mac", "HMAC", "-macopt", f"key:{chave_texto}", "-r", str(arquivo)],
            check=True, capture_output=True, text=True,
        )
        return res.stdout.strip().split()[0]

    def test_ciclo_criptografia_integridade_e_descriptografia_openssl(self):
        openssl = self._localizar_openssl()
        if not openssl:
            self.skipTest("openssl nao disponivel no host")
        with tempfile.TemporaryDirectory() as tmp_dir:
            base = Path(tmp_dir)
            chave_texto = "chave-ficticia-somente-teste-32bytes-segura"
            chave = base / "backup.key"
            chave.write_text(chave_texto, encoding="utf-8")
            original = base / "protagoniza_auto_teste.dump"
            payload = b"PGDMP-ficticio-conteudo-binario-\x00\x01\x02-protagoniza"
            original.write_bytes(payload)
            sha_original = hashlib.sha256(payload).hexdigest()

            cifrado = base / "protagoniza_auto_teste.dump.enc"
            recuperado = base / "protagoniza_auto_teste.recuperado.dump"

            subprocess.run(
                [openssl, "enc", "-aes-256-cbc", "-pbkdf2", "-iter", "200000", "-salt",
                 "-in", str(original), "-out", str(cifrado), "-pass", f"file:{chave}"],
                check=True, capture_output=True,
            )
            self.assertNotEqual(cifrado.read_bytes(), payload)
            self.assertNotIn(b"PGDMP-ficticio", cifrado.read_bytes())

            hmac_original = self._calcular_hmac(openssl, chave_texto, cifrado)
            self.assertEqual(hmac_original, self._calcular_hmac(openssl, chave_texto, cifrado))

            subprocess.run(
                [openssl, "enc", "-d", "-aes-256-cbc", "-pbkdf2", "-iter", "200000",
                 "-in", str(cifrado), "-out", str(recuperado), "-pass", f"file:{chave}"],
                check=True, capture_output=True,
            )
            self.assertEqual(hashlib.sha256(recuperado.read_bytes()).hexdigest(), sha_original)
            self.assertEqual(recuperado.read_bytes(), payload)

    def test_rejeita_arquivo_criptografado_adulterado(self):
        openssl = self._localizar_openssl()
        if not openssl:
            self.skipTest("openssl nao disponivel no host")
        with tempfile.TemporaryDirectory() as tmp_dir:
            base = Path(tmp_dir)
            chave_texto = "chave-ficticia-somente-teste-32bytes-segura"
            chave = base / "backup.key"
            chave.write_text(chave_texto, encoding="utf-8")
            original = base / "protagoniza_auto_teste.dump"
            original.write_bytes(b"PGDMP-conteudo-integro-para-teste-de-adulteracao-1234567890")
            cifrado = base / "protagoniza_auto_teste.dump.enc"

            subprocess.run(
                [openssl, "enc", "-aes-256-cbc", "-pbkdf2", "-iter", "200000", "-salt",
                 "-in", str(original), "-out", str(cifrado), "-pass", f"file:{chave}"],
                check=True, capture_output=True,
            )
            hmac_esperado = self._calcular_hmac(openssl, chave_texto, cifrado)

            # Adultera 1 byte no meio do texto cifrado
            dados = bytearray(cifrado.read_bytes())
            dados[-5] ^= 0xFF
            cifrado.write_bytes(bytes(dados))

            hmac_atual = self._calcular_hmac(openssl, chave_texto, cifrado)
            self.assertNotEqual(hmac_atual, hmac_esperado)


if __name__ == "__main__":
    unittest.main()
