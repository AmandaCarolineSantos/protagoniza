"""Automação de backup, expiração (30 dias) e reaplicação de exclusões após restauração.

Armazena no registro de exclusões apenas o identificador numérico da conta e a data UTC
(sem nome, e-mail ou outros dados pessoais), permitindo reaplicar exclusões em um banco
restaurado antes de reabrir o ambiente.
"""

import argparse
from datetime import datetime, timedelta, timezone
import json
import os
from pathlib import Path
import subprocess
import sys


RETENCAO_PADRAO_DIAS = 30


def agora_utc():
    return datetime.now(timezone.utc)


def expirar_backups(diretorio: Path, retencao_dias: int = RETENCAO_PADRAO_DIAS, referencia=None):
    """Remove arquivos .dump mais antigos que retencao_dias no diretório indicado."""
    if retencao_dias < 1:
        raise ValueError("retencao_dias deve ser >= 1")
    referencia = referencia or agora_utc()
    limite = referencia - timedelta(days=retencao_dias)
    removidos = []
    if not diretorio.is_dir():
        return removidos
    for arquivo in sorted(diretorio.glob("*.dump")):
        modificado = datetime.fromtimestamp(arquivo.stat().st_mtime, tz=timezone.utc)
        if modificado < limite:
            arquivo.unlink()
            removidos.append(arquivo.name)
    return removidos


def registrar_exclusao(registro: Path, user_id: int, retencao_dias: int = RETENCAO_PADRAO_DIAS, referencia=None):
    """Registra apenas user_id e timestamp UTC e descarta entradas fora da janela de backup."""
    if user_id <= 0:
        raise ValueError("user_id deve ser positivo")
    referencia = referencia or agora_utc()
    limite = referencia - timedelta(days=retencao_dias)
    entradas = carregar_exclusoes(registro, limite=limite)
    entradas[int(user_id)] = referencia.isoformat()
    registro.parent.mkdir(parents=True, exist_ok=True)
    conteudo = "".join(
        json.dumps({"user_id": uid, "deleted_at": ts}, ensure_ascii=True) + "\n"
        for uid, ts in sorted(entradas.items())
    )
    registro.write_text(conteudo, encoding="utf-8")
    try:
        os.chmod(registro, 0o600)
    except OSError:
        pass
    return len(entradas)


def carregar_exclusoes(registro: Path, limite=None):
    """Lê o registro mínimo de exclusões (user_id -> timestamp ISO), filtrando expirados."""
    entradas = {}
    if not registro.is_file():
        return entradas
    for linha in registro.read_text(encoding="utf-8").splitlines():
        if not linha.strip():
            continue
        item = json.loads(linha)
        ts = datetime.fromisoformat(item["deleted_at"])
        if limite is None or ts >= limite:
            entradas[int(item["user_id"])] = item["deleted_at"]
    return entradas


def gerar_sql_reaplicacao(registro: Path, limite=None):
    """Gera SQL transacional para reaplicar exclusões antes de liberar um banco restaurado."""
    ids = sorted(carregar_exclusoes(registro, limite=limite).keys())
    if not ids:
        return "BEGIN;\n-- Nenhuma exclusão pendente para reaplicação.\nCOMMIT;\n"
    lista = ", ".join(str(uid) for uid in ids)
    return (
        "BEGIN;\n"
        f"DELETE FROM user_accounts WHERE id IN ({lista});\n"
        "COMMIT;\n"
    )


def executar_backup_compose(diretorio: Path, projeto_compose: list[str], retencao_dias: int):
    diretorio.mkdir(parents=True, exist_ok=True)
    carimbo = agora_utc().strftime("%Y%m%dT%H%M%SZ")
    destino = diretorio / f"protagoniza-{carimbo}.dump"
    remoto = f"/tmp/{destino.name}"
    subprocess.run(
        [*projeto_compose, "exec", "-T", "postgres", "sh", "-c",
         f'pg_dump -Fc -U "${{POSTGRES_USER:-postgres}}" -d "${{POSTGRES_DB:-protagoniza}}" -f "{remoto}"'
         f' && pg_restore --list "{remoto}" > /dev/null'],
        check=True,
    )
    try:
        subprocess.run([*projeto_compose, "cp", f"postgres:{remoto}", str(destino)], check=True)
    finally:
        subprocess.run([*projeto_compose, "exec", "-T", "postgres", "rm", "-f", remoto], check=False)
    try:
        os.chmod(destino, 0o600)
    except OSError:
        pass
    removidos = expirar_backups(diretorio, retencao_dias=retencao_dias)
    return destino, removidos


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    sub = parser.add_subparsers(dest="acao", required=True)

    p_exp = sub.add_parser("expirar", help="Remove backups .dump mais antigos que o prazo de retenção")
    p_exp.add_argument("--diretorio", type=Path, required=True)
    p_exp.add_argument("--retencao-dias", type=int, default=RETENCAO_PADRAO_DIAS)

    p_reg = sub.add_parser("registrar-exclusao", help="Registra user_id excluído para reaplicação pós-restore")
    p_reg.add_argument("--registro", type=Path, required=True)
    p_reg.add_argument("--user-id", type=int, required=True)
    p_reg.add_argument("--retencao-dias", type=int, default=RETENCAO_PADRAO_DIAS)

    p_sql = sub.add_parser("sql-reaplicacao", help="Emite SQL transacional de reaplicação de exclusões")
    p_sql.add_argument("--registro", type=Path, required=True)

    args = parser.parse_args()
    if args.acao == "expirar":
        removidos = expirar_backups(args.diretorio, retencao_dias=args.retencao_dias)
        print(f"Backups expirados removidos: {len(removidos)}")
    elif args.acao == "registrar-exclusao":
        total = registrar_exclusao(args.registro, args.user_id, retencao_dias=args.retencao_dias)
        print(f"Exclusão registrada. Total ativo na janela: {total}")
    elif args.acao == "sql-reaplicacao":
        print(gerar_sql_reaplicacao(args.registro), end="")
    return 0


if __name__ == "__main__":
    sys.exit(main())
