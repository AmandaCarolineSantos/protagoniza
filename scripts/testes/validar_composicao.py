"""Verifica a composição de produção em um projeto Docker local descartável com o catálogo V9."""

import os
from base64 import b64encode
import json
from pathlib import Path
from secrets import token_bytes, token_hex
import subprocess
from tempfile import TemporaryDirectory
from urllib.error import HTTPError
from urllib.request import Request, urlopen


RAIZ = Path(__file__).resolve().parents[2]
ORIGEM = "http://127.0.0.1:18088"
MAILPIT = "http://127.0.0.1:18025"


def verificar_api(rota, esperado, dados=None, token=None):
    cabecalhos = {"Authorization": "Bearer " + token} if token else {}
    if dados is not None:
        cabecalhos["Content-Type"] = "application/json"
    pedido = Request(ORIGEM + "/api/v1" + rota, headers=cabecalhos,
                     data=json.dumps(dados).encode() if dados is not None else None)
    try:
        with urlopen(pedido, timeout=10) as resposta:
            status, corpo = resposta.status, resposta.read()
    except HTTPError as erro:
        status, corpo = erro.code, b""
        erro.close()
    if status != esperado:
        raise RuntimeError(f"{rota} retornou HTTP {status}, esperado {esperado}.")
    return json.loads(corpo) if corpo else None


def validar_backup(postgres, progresso, env):
    def executar(comando):
        return subprocess.check_output([*postgres, *comando], cwd=RAIZ, env=env, text=True).strip()

    executar(["pg_dump", "-U", "postgres", "-Fc", "-f", "/tmp/protagoniza-teste.dump", "protagoniza"])
    executar(["createdb", "-U", "postgres", "protagoniza_restaurado"])
    executar(["pg_restore", "-U", "postgres", "-e", "-d", "protagoniza_restaurado", "/tmp/protagoniza-teste.dump"])
    restaurado = executar(["psql", "-XqAt", "-U", "postgres", "-d", "protagoniza_restaurado", "-c", progresso])
    if restaurado != "3":
        raise RuntimeError("O backup restaurado deveria conter o progresso das três jornadas.")
    print("Backup restaurado em banco descartável e dados fictícios conferidos.")


def preparar(pasta):
    ambiente = pasta / ".env"
    ambiente.write_text(
        f"POSTGRES_ADMIN_PASSWORD={token_hex(24)}\nAPP_DB_PASSWORD={token_hex(24)}\n"
        f"JWT_SECRET_BASE64={b64encode(token_bytes(32)).decode('ascii')}\nHTTP_PORT=18088\n",
        encoding="utf-8",
    )
    override = pasta / "validacao.yml"
    override.write_text(f"""services:
  backend:
    environment:
      PROTAGONIZA_JOOBLE_ENABLED: 'false'
      PROTAGONIZA_RECUPERACAO_ATIVA: 'true'
      PROTAGONIZA_RECUPERACAO_ORIGEM: {ORIGEM}
      PROTAGONIZA_RECUPERACAO_REMETENTE: teste@example.test
      SPRING_MAIL_HOST: mailpit
      SPRING_MAIL_PORT: '1025'
      PROTAGONIZA_SMTP_AUTH: 'false'
      PROTAGONIZA_SMTP_TLS: 'false'
      PROTAGONIZA_SESSAO_COOKIE_SEGURO: 'false'
  mailpit:
    image: axllent/mailpit:v1.27.10
    ports:
      - "127.0.0.1:18025:8025"
    networks: [application]
""", encoding="utf-8")
    return ambiente, override


def executar():
    if not (RAIZ / "backend/target/backend-0.0.1-SNAPSHOT.jar").is_file():
        raise SystemExit("Gere o JAR com Maven clean verify antes da validação.")
    with TemporaryDirectory(prefix="protagoniza-") as temp:
        ambiente, override = preparar(Path(temp))
        projeto = f"protagoniza-teste-{token_hex(5)}"
        compose = ["docker", "compose", "-p", projeto, "-f", "compose.vps.yaml",
                   "-f", str(override), "--env-file", str(ambiente)]
        # O Compose prefere variáveis do processo ao arquivo. Use as credenciais descartáveis.
        env = dict(os.environ)
        for chave in ("POSTGRES_ADMIN_PASSWORD", "APP_DB_PASSWORD", "JWT_SECRET_BASE64", "HTTP_PORT"):
            env.pop(chave, None)
        subprocess.run([*compose, "config", "--quiet"], cwd=RAIZ, env=env, check=True)
        try:
            subprocess.run([*compose, "up", "-d", "--build", "--wait", "--wait-timeout", "180"],
                           cwd=RAIZ, env=env, check=True)
            subprocess.run([*compose, "exec", "-T", "frontend", "nginx", "-t"],
                           cwd=RAIZ, env=env, check=True)
            credenciais = {"email": f"revogacao-{token_hex(8)}@example.test", "password": token_hex(20)}
            verificar_api("/auth/register", 202, {**credenciais, "name": "Conta fictícia"})
            revogado = verificar_api("/auth/login", 200, credenciais)["accessToken"]
            verificar_api("/account/logout", 204, {}, revogado)
            subprocess.run(["node", "scripts/testes/jornadas.mjs"], cwd=RAIZ, check=True,
                           env=dict(env, PROTAGONIZA_TESTE_URL=ORIGEM, PROTAGONIZA_TESTE_MAILPIT=MAILPIT))
            consulta = "SELECT COUNT(*) FROM goals WHERE completed_at IS NOT NULL;"
            postgres = [*compose, "exec", "-T", "postgres"]
            psql = [*postgres, "psql", "-XqAt", "-U", "postgres", "-d", "protagoniza", "-c", consulta]
            antes = subprocess.check_output(psql, cwd=RAIZ, env=env, text=True).strip()
            validar_backup(postgres, consulta, env)
            subprocess.run([*compose, "restart", "postgres", "backend"], cwd=RAIZ, env=env, check=True)
            subprocess.run([*compose, "up", "-d", "--wait", "--wait-timeout", "120"], cwd=RAIZ, env=env, check=True)
            depois = subprocess.check_output(psql, cwd=RAIZ, env=env, text=True).strip()
            if antes != "3" or depois != antes:
                raise RuntimeError("O progresso das três jornadas precisa sobreviver ao reinício do PostgreSQL.")
            verificar_api("/profile/me", 401, token=revogado)
            nova_sessao = verificar_api("/auth/login", 200, credenciais)["accessToken"]
            verificar_api("/profile/me", 200, token=nova_sessao)
            perguntas = verificar_api("/orientacao/questionario", 200, token=nova_sessao)["perguntas"]
            if len(perguntas) != 24:
                raise RuntimeError("Esperadas 24 perguntas ativas na composição.")
            # Salva 12 respostas, reinicia containers e confirma retomada + exclusão em cascata.
            for idx in range(12):
                p = perguntas[idx]
                req = Request(
                    f"{ORIGEM}/api/v1/orientacao/respostas/{p['id']}",
                    method="PUT",
                    headers={"Authorization": "Bearer " + nova_sessao, "Content-Type": "application/json"},
                    data=json.dumps({"alternativaId": p["alternativas"][0]["id"], "etapaAtual": idx}).encode(),
                )
                with urlopen(req, timeout=10) as r:
                    if r.status != 200:
                        raise RuntimeError(f"Falha ao salvar resposta {idx + 1}.")
            progresso_salvo = verificar_api("/orientacao/progresso", 200, token=nova_sessao)
            if progresso_salvo["estado"] != "IN_PROGRESS" or len(progresso_salvo["respostas"]) != 12:
                raise RuntimeError("O progresso parcial das 12 respostas deveria estar salvo.")
            verificar_api("/account/deletion", 204, {"confirmed": True, "password": credenciais["password"]}, nova_sessao)
            verificar_api("/profile/me", 401, token=nova_sessao)
            print("Persistência das jornadas, progresso vocacional e revogação após reinício confirmada. Conta fictícia excluída.")
        finally:
            subprocess.run([*compose, "down", "-v"], cwd=RAIZ, env=env, check=True)


if __name__ == "__main__":
    executar()
