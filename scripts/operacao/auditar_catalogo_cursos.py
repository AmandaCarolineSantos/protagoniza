#!/usr/bin/env python3
"""Rotina periódica de auditoria do catálogo de cursos gratuitos do Protagoniza.

Somente leitura: nunca modifica o banco de dados nem os CSVs do catálogo.
Identifica:
  - Ofertas próximas do encerramento (janela configurável, padrão 30 dias em America/Sao_Paulo)
  - Ofertas com inscrições encerradas (enrollment_deadline < hoje em America/Sao_Paulo)
  - Ofertas que precisam de nova verificação (last_verified_at nulo ou antigo)
  - Competências sem cursos gratuitos disponíveis no momento
  - (Opcional, --verificar-links) Verificação leve de links oficiais sem considerar
    automaticamente HTTP 403, 429 ou timeout como indisponibilidade definitiva.
"""

from __future__ import annotations

import argparse
import csv
import datetime as dt
import json
import pathlib
import subprocess
import sys
import urllib.error
import urllib.request
from dataclasses import dataclass
from typing import Iterable
from zoneinfo import ZoneInfo, ZoneInfoNotFoundError

try:
    FUSO_SAO_PAULO: dt.tzinfo = ZoneInfo("America/Sao_Paulo")
except ZoneInfoNotFoundError:
    # Em ambientes Windows sem o pacote tzdata instalado, aplica UTC-3 (horário oficial de Brasília).
    FUSO_SAO_PAULO = dt.timezone(dt.timedelta(hours=-3))


@dataclass(frozen=True)
class RegistroCurso:
    id: int
    titulo: str
    instituicao: str
    url: str
    prazo: dt.date | None
    verificado_em: dt.date | None
    competencias: tuple[str, ...]


def hoje_sao_paulo(agora_utc: dt.datetime | None = None) -> dt.date:
    ref = agora_utc if agora_utc is not None else dt.datetime.now(dt.timezone.utc)
    return ref.astimezone(FUSO_SAO_PAULO).date()


def classificar_status_http(status: int | None, erro: str | None = None) -> str:
    """Classifica sinais HTTP sem tratar 403/429/5xx/timeout como indisponibilidade definitiva."""
    if erro == "timeout":
        return "ERRO_TEMPORARIO_TIMEOUT"
    if status is None:
        return "ERRO_TEMPORARIO_CONEXAO"
    if 200 <= status < 400:
        return "DISPONIVEL"
    if status == 403:
        return "BLOQUEIO_ANTIBOT_REVISAR_MANUALMENTE"
    if status in (429, 500, 502, 503, 504):
        return "ERRO_TEMPORARIO_REVALIDAR"
    if status in (404, 410):
        return "POTENCIALMENTE_INDISPONIVEL_REVISAR"
    return f"HTTP_{status}_REVISAR"


def verificar_url_leve(url: str, timeout: float = 10.0) -> tuple[int | None, str]:
    req = urllib.request.Request(
        url,
        method="HEAD",
        headers={"User-Agent": "ProtagonizaCatalogAudit/1.0 (+https://protagoniza.duckdns.org)"},
    )
    try:
        with urllib.request.urlopen(req, timeout=timeout) as resp:
            return resp.status, classificar_status_http(resp.status)
    except urllib.error.HTTPError as exc:
        if exc.code == 405:
            req_get = urllib.request.Request(
                url,
                method="GET",
                headers={"User-Agent": "ProtagonizaCatalogAudit/1.0 (+https://protagoniza.duckdns.org)"},
            )
            try:
                with urllib.request.urlopen(req_get, timeout=timeout) as resp:
                    return resp.status, classificar_status_http(resp.status)
            except urllib.error.HTTPError as exc2:
                return exc2.code, classificar_status_http(exc2.code)
            except TimeoutError:
                return None, classificar_status_http(None, erro="timeout")
            except Exception:
                return None, classificar_status_http(None)
        return exc.code, classificar_status_http(exc.code)
    except TimeoutError:
        return None, classificar_status_http(None, erro="timeout")
    except Exception:
        return None, classificar_status_http(None)


def auditar_catalogo(
    cursos: Iterable[RegistroCurso],
    todas_competencias: Iterable[str],
    hoje: dt.date,
    janela_vencimento_dias: int = 30,
    max_dias_verificacao: int = 90,
    verificar_links: bool = False,
) -> dict:
    lista_cursos = list(cursos)
    encerrados: list[RegistroCurso] = []
    proximos_encerramento: list[RegistroCurso] = []
    disponiveis: list[RegistroCurso] = []
    precisam_verificacao: list[RegistroCurso] = []
    competencias_cobertas: set[str] = set()
    alertas_links: list[dict] = []

    limite_proximo = hoje + dt.timedelta(days=janela_vencimento_dias)
    limite_verificacao = hoje - dt.timedelta(days=max_dias_verificacao)

    for curso in lista_cursos:
        if curso.prazo is not None and curso.prazo < hoje:
            encerrados.append(curso)
        else:
            disponiveis.append(curso)
            competencias_cobertas.update(curso.competencias)
            if curso.prazo is not None and curso.prazo <= limite_proximo:
                proximos_encerramento.append(curso)

        if curso.verificado_em is None or curso.verificado_em < limite_verificacao:
            precisam_verificacao.append(curso)

        if verificar_links and (curso.prazo is None or curso.prazo >= hoje):
            codigo, classificacao = verificar_url_leve(curso.url)
            if classificacao != "DISPONIVEL":
                alertas_links.append(
                    {
                        "id": curso.id,
                        "titulo": curso.titulo,
                        "instituicao": curso.instituicao,
                        "url": curso.url,
                        "http_status": codigo,
                        "classificacao": classificacao,
                    }
                )

    instituicoes_abertas = sorted({c.instituicao for c in disponiveis})
    competencias_sem_oferta = sorted(set(todas_competencias) - competencias_cobertas)

    return {
        "data_referencia_sp": hoje.isoformat(),
        "total_cadastrados": len(lista_cursos),
        "total_disponiveis": len(disponiveis),
        "total_encerrados": len(encerrados),
        "instituicoes_abertas": instituicoes_abertas,
        "proximos_encerramento": proximos_encerramento,
        "encerrados": encerrados,
        "precisam_verificacao": precisam_verificacao,
        "competencias_sem_oferta": competencias_sem_oferta,
        "alertas_links": alertas_links,
    }


def formatar_relatorio_markdown(resultado: dict) -> str:
    linhas = [
        "# Relatório de Auditoria Periódica do Catálogo de Cursos",
        "",
        f"- **Data de referência (`America/Sao_Paulo`):** `{resultado['data_referencia_sp']}`",
        f"- **Cursos gratuitos cadastrados:** `{resultado['total_cadastrados']}`",
        f"- **Ofertas disponíveis (inscrições abertas):** `{resultado['total_disponiveis']}`",
        f"- **Ofertas com inscrições encerradas:** `{resultado['total_encerrados']}`",
        f"- **Instituições com ofertas abertas ({len(resultado['instituicoes_abertas'])}):** "
        + (", ".join(resultado["instituicoes_abertas"]) or "nenhuma"),
        f"- **Competências sem oferta disponível:** `{len(resultado['competencias_sem_oferta'])}`",
        f"- **Ofertas que precisam de nova verificação:** `{len(resultado['precisam_verificacao'])}`",
        "",
        "> **Regra de auditoria:** este relatório é exclusivamente informativo e nunca altera dados do catálogo automaticamente. Sinais `HTTP 403`, `HTTP 429` ou `timeout` não comprovam indisponibilidade definitiva e exigem conferência manual.",
        "",
        "## 1. Ofertas próximas do encerramento",
    ]
    if resultado["proximos_encerramento"]:
        for c in resultado["proximos_encerramento"]:
            linhas.append(f"- `{c.prazo}` — **{c.titulo}** ({c.instituicao})")
    else:
        linhas.append("- Nenhuma oferta próxima do encerramento na janela configurada.")

    linhas.extend(["", "## 2. Ofertas com inscrições encerradas"])
    if resultado["encerrados"]:
        for c in resultado["encerrados"]:
            linhas.append(f"- Encerrada em `{c.prazo}` — **{c.titulo}** ({c.instituicao})")
    else:
        linhas.append("- Nenhuma oferta encerrada até a data de referência.")

    linhas.extend(["", "## 3. Competências sem cursos gratuitos disponíveis"])
    if resultado["competencias_sem_oferta"]:
        for comp in resultado["competencias_sem_oferta"]:
            linhas.append(f"- {comp}")
    else:
        linhas.append("- Todas as competências possuem ao menos uma oferta aberta.")

    linhas.extend(["", "## 4. Ofertas que precisam de nova verificação"])
    if resultado["precisam_verificacao"]:
        for c in resultado["precisam_verificacao"][:50]:
            verif = c.verificado_em.isoformat() if c.verificado_em else "não informada"
            linhas.append(f"- **{c.titulo}** ({c.instituicao}) — última verificação: `{verif}`")
        restante = len(resultado["precisam_verificacao"]) - 50
        if restante > 0:
            linhas.append(f"- *(+ {restante} oferta(s) adicional(is) omitida(s) para concisão)*")
    else:
        linhas.append("- Todas as ofertas foram verificadas recentemente.")

    if resultado["alertas_links"]:
        linhas.extend(["", "## 5. Alertas de verificação leve de links"])
        for a in resultado["alertas_links"]:
            linhas.append(
                f"- [{a['classificacao']}] HTTP `{a['http_status']}` — **{a['titulo']}** ({a['instituicao']}) — {a['url']}"
            )

    return "\n".join(linhas) + "\n"


def carregar_de_postgres_container(container: str, db: str = "protagoniza", user: str = "postgres") -> tuple[list[RegistroCurso], list[str]]:
    sql_cursos = (
        "SELECT COALESCE(json_agg(row_to_json(t)), '[]'::json) FROM ("
        "SELECT c.id, c.title, c.institution, c.access_url, c.enrollment_deadline, c.last_verified_at, "
        "COALESCE(ARRAY(SELECT s.name FROM course_skills cs JOIN skills s ON s.id = cs.skill_id WHERE cs.course_id = c.id ORDER BY s.name), ARRAY[]::text[]) AS skills "
        "FROM courses c WHERE c.is_free IS TRUE ORDER BY c.id) t;"
    )
    sql_skills = "SELECT COALESCE(json_agg(name ORDER BY name), '[]'::json) FROM skills;"
    out_c = subprocess.check_output(
        ["docker", "exec", container, "psql", "-U", user, "-d", db, "-At", "-c", sql_cursos],
        text=True,
    ).strip()
    out_s = subprocess.check_output(
        ["docker", "exec", container, "psql", "-U", user, "-d", db, "-At", "-c", sql_skills],
        text=True,
    ).strip()
    cursos = [
        RegistroCurso(
            id=int(item["id"]),
            titulo=item["title"],
            instituicao=item["institution"],
            url=item["access_url"],
            prazo=dt.date.fromisoformat(item["enrollment_deadline"]) if item.get("enrollment_deadline") else None,
            verificado_em=dt.date.fromisoformat(item["last_verified_at"]) if item.get("last_verified_at") else None,
            competencias=tuple(item.get("skills") or ()),
        )
        for item in json.loads(out_c or "[]")
    ]
    return cursos, list(json.loads(out_s or "[]"))


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(description="Auditoria periódica (somente leitura) do catálogo de cursos gratuitos.")
    parser.add_argument("--container-postgres", default="protagoniza-vps-postgres-1", help="Nome do container PostgreSQL.")
    parser.add_argument("--data-referencia", help="Data YYYY-MM-DD para simulação (padrão: hoje em America/Sao_Paulo).")
    parser.add_argument("--janela-dias", type=int, default=30, help="Dias para alertar ofertas próximas do encerramento.")
    parser.add_argument("--max-dias-verificacao", type=int, default=90, help="Dias máximos sem verificação.")
    parser.add_argument("--verificar-links", action="store_true", help="Executa verificação leve de links das ofertas abertas.")
    parser.add_argument("--saida", type=pathlib.Path, help="Arquivo Markdown de saída (padrão: stdout).")
    args = parser.parse_args(argv)

    hoje = dt.date.fromisoformat(args.data_referencia) if args.data_referencia else hoje_sao_paulo()
    cursos, competencias = carregar_de_postgres_container(args.container_postgres)
    resultado = auditar_catalogo(
        cursos,
        competencias,
        hoje=hoje,
        janela_vencimento_dias=args.janela_dias,
        max_dias_verificacao=args.max_dias_verificacao,
        verificar_links=args.verificar_links,
    )
    relatorio = formatar_relatorio_markdown(resultado)
    if args.saida:
        args.saida.write_text(relatorio, encoding="utf-8")
    else:
        sys.stdout.write(relatorio)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
