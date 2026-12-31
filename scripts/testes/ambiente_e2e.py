"""Sobe ou encerra a composição Docker isolada exclusiva para testes Playwright E2E."""

from base64 import b64encode
import os
from pathlib import Path
from secrets import token_bytes, token_hex
import subprocess
import sys

RAIZ = Path(__file__).resolve().parents[2]
PROJETO = "protagoniza-e2e"
PORTA_HTTP = int(os.environ.get("PROTAGONIZA_E2E_PORT", "18090"))
PORTA_MAILPIT = int(os.environ.get("PROTAGONIZA_E2E_MAILPIT_PORT", "18026"))
ORIGEM = f"http://127.0.0.1:{PORTA_HTTP}"
PASTA_ESTADO = RAIZ / "frontend" / "test-results" / ".e2e-env"


def arquivos_ambiente():
    PASTA_ESTADO.mkdir(parents=True, exist_ok=True)
    return PASTA_ESTADO / ".env", PASTA_ESTADO / "override.yml", PASTA_ESTADO / "nginx-e2e.conf"


def gerar_override():
    env_file, override_file, nginx_file = arquivos_ambiente()
    env_file.write_text(
        f"POSTGRES_ADMIN_PASSWORD={token_hex(24)}\n"
        f"APP_DB_PASSWORD={token_hex(24)}\n"
        f"JWT_SECRET_BASE64={b64encode(token_bytes(32)).decode('ascii')}\n"
        f"HTTP_PORT={PORTA_HTTP}\n",
        encoding="utf-8",
    )
    nginx_base = (RAIZ / "frontend" / "nginx.conf").read_text(encoding="utf-8")
    # Mantém roteamento, cabeçalhos, bloqueio de /actuator e Host idênticos à produção,
    # apenas elevando a cota de auth/refresh na composição E2E local para permitir dezenas de
    # cenários paralelos a partir do mesmo IP loopback (127.0.0.1). A cota real 10r/m continua
    # validada por scripts/testes/validar_composicao.py.
    nginx_e2e = (
        nginx_base
        .replace("rate=10r/m;", "rate=600r/m;")
        .replace("rate=30r/m;", "rate=600r/m;")
        .replace("rate=${PROTAGONIZA_NGINX_UPLOAD_RATE};", "rate=600r/m;")
        .replace("${PROTAGONIZA_NGINX_TRUSTED_PROXY}", "127.0.0.1/32")
        .replace("burst=5 nodelay;", "burst=100 nodelay;")
        .replace("burst=10 nodelay;", "burst=100 nodelay;")
    )
    nginx_file.write_text(nginx_e2e, encoding="utf-8")
    override_file.write_text(
        f"""services:
  backend:
    environment:
      PROTAGONIZA_JOOBLE_ENABLED: 'false'
      PROTAGONIZA_RECUPERACAO_ATIVA: 'true'
      PROTAGONIZA_RECUPERACAO_ORIGEM: {ORIGEM}
      PROTAGONIZA_RECUPERACAO_REMETENTE: teste-e2e@example.test
      SPRING_MAIL_HOST: mailpit
      SPRING_MAIL_PORT: '1025'
      PROTAGONIZA_SMTP_AUTH: 'false'
      PROTAGONIZA_SMTP_TLS: 'false'
      PROTAGONIZA_SESSAO_COOKIE_SEGURO: 'false'
      PROTAGONIZA_SESSAO_ORIGEM: {ORIGEM}
      PROTAGONIZA_SESSAO_LIMITE_RENOVACOES: '600'
      PROTAGONIZA_CURRICULO_LIMITE: '5'
      PROTAGONIZA_CURRICULO_JANELA_SEGUNDOS: '60'
  frontend:
    volumes:
      - {nginx_file.as_posix()}:/etc/nginx/conf.d/default.conf:ro
  mailpit:
    image: axllent/mailpit:v1.27.10
    ports:
      - "127.0.0.1:{PORTA_MAILPIT}:8025"
    networks: [application]
""",
        encoding="utf-8",
    )
    return env_file, override_file


def comando_compose(env_file, override_file):
    return [
        "docker", "compose", "-p", PROJETO,
        "-f", "compose.vps.yaml",
        "-f", str(override_file),
        "--env-file", str(env_file),
    ]


def limpar_env_processo():
    env = dict(os.environ)
    for chave in ("POSTGRES_ADMIN_PASSWORD", "APP_DB_PASSWORD", "JWT_SECRET_BASE64", "HTTP_PORT"):
        env.pop(chave, None)
    return env


def subir():
    if not (RAIZ / "backend/target/backend-0.0.1-SNAPSHOT.jar").is_file():
        raise SystemExit("Gere o JAR com Maven clean verify antes de subir o ambiente E2E.")
    env_file, override_file = gerar_override()
    compose = comando_compose(env_file, override_file)
    env = limpar_env_processo()
    subprocess.run([*compose, "up", "-d", "--build", "--wait", "--wait-timeout", "180"],
                   cwd=RAIZ, env=env, check=True)
    subprocess.run([*compose, "exec", "-T", "frontend", "nginx", "-t"], cwd=RAIZ, env=env, check=True)
    print(f"E2E_READY={ORIGEM} MAILPIT=http://127.0.0.1:{PORTA_MAILPIT}")


def encerrar():
    env_file, override_file, _ = arquivos_ambiente()
    if not env_file.exists() or not override_file.exists():
        subprocess.run(["docker", "compose", "-p", PROJETO, "down", "-v"], cwd=RAIZ, check=False)
        return
    compose = comando_compose(env_file, override_file)
    subprocess.run([*compose, "down", "-v"], cwd=RAIZ, env=limpar_env_processo(), check=False)


if __name__ == "__main__":
    acao = sys.argv[1] if len(sys.argv) > 1 else "up"
    if acao == "up":
        subir()
    elif acao == "down":
        encerrar()
    else:
        raise SystemExit("Uso: python scripts/testes/ambiente_e2e.py [up|down]")
