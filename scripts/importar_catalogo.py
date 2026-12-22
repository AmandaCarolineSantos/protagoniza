"""Valida um lote aprovado e gera SQL transacional para o Flyway."""

import argparse
import csv
import json
import re
import subprocess
import sys
from collections import Counter
from dataclasses import dataclass
from datetime import date
from pathlib import Path
from urllib.parse import urlsplit


CERTIFICADOS_VALIDOS = ("GRATUITO", "PAGO", "NAO_OFERECE", "NAO_INFORMADO")
ALTERNATIVAS_POR_PERGUNTA = 4
TOTAL_PERGUNTAS_ATIVAS = 24
TOTAL_ALTERNATIVAS_ATIVAS = TOTAL_PERGUNTAS_ATIVAS * ALTERNATIVAS_POR_PERGUNTA


@dataclass(frozen=True)
class Arquivo:
    campos: dict
    chave: tuple
    consulta: str


ARQUIVOS = {
    "competencias": Arquivo({"competencia": 150}, ("competencia",),
                            "SELECT name FROM skills"),
    "sinonimos": Arquivo({"competencia": 150, "sinonimo": 150}, ("competencia", "sinonimo"),
                         "SELECT s.name, a.name FROM skill_synonyms a JOIN skills s ON s.id = a.skill_id"),
    "profissoes_competencias": Arquivo(
        {"area": 150, "profissao": 150, "competencia": 150}, ("area", "profissao", "competencia"),
        """SELECT a.name, p.name, s.name FROM profession_skills v
           JOIN professions p ON p.id = v.profession_id JOIN career_areas a ON a.id = p.career_area_id
           JOIN skills s ON s.id = v.skill_id"""),
    "cursos": Arquivo({"instituicao": 200, "url": "https", "titulo": 255, "descricao": "texto",
                       "duracao_minutos": "positiva", "gratuito": "verdadeiro", "certificado": "certificado",
                       "data_limite_inscricao": "data_opcional", "idioma": "idioma_opcional",
                       "data_verificacao": "data_opcional"},
                      ("instituicao", "url"), "SELECT institution, access_url FROM courses"),
    "cursos_competencias": Arquivo(
        {"instituicao": 200, "url": "https", "competencia": 150}, ("instituicao", "url", "competencia"),
        """SELECT c.institution, c.access_url, s.name FROM course_skills v
           JOIN courses c ON c.id = v.course_id JOIN skills s ON s.id = v.skill_id"""),
    "perguntas": Arquivo({"pergunta": "codigo", "texto": 500, "ordem": "ordem", "ativa": "booleano"},
                        ("pergunta",), "SELECT code FROM guidance_questions"),
    "alternativas": Arquivo(
        {"pergunta": "codigo", "alternativa": "codigo", "texto": 300, "ordem": "ordem"},
        ("pergunta", "alternativa"),
        "SELECT p.code, a.code FROM guidance_options a JOIN guidance_questions p ON p.id = a.question_id"),
    "pontuacoes": Arquivo(
        {"pergunta": "codigo", "alternativa": "codigo", "area": 150, "pontos": "peso"},
        ("pergunta", "alternativa", "area"),
        """SELECT p.code, o.code, a.name FROM guidance_option_weights w
           JOIN guidance_options o ON o.id = w.option_id JOIN guidance_questions p ON p.id = o.question_id
           JOIN career_areas a ON a.id = w.career_area_id"""),
}


def consultar_catalogo():
    consultas = {nome: arquivo.consulta for nome, arquivo in ARQUIVOS.items()}
    consultas.update(areas="SELECT name FROM career_areas",
                     profissoes="""SELECT a.name, p.name FROM professions p
                                  JOIN career_areas a ON a.id = p.career_area_id""",
                     ativas="SELECT code FROM guidance_questions WHERE active",
                     pontuacoes_detalhe="""SELECT p.code, o.code, a.name, w.points FROM guidance_option_weights w
                                           JOIN guidance_options o ON o.id = w.option_id
                                           JOIN guidance_questions p ON p.id = o.question_id
                                           JOIN career_areas a ON a.id = w.career_area_id""",
                     cursos_sem_duracao="SELECT institution, access_url FROM courses WHERE duration_minutes IS NULL")
    chaves = {nome: len(arquivo.chave) for nome, arquivo in ARQUIVOS.items()}
    chaves.update(areas=1, profissoes=2, ativas=1, pontuacoes_detalhe=4, cursos_sem_duracao=2)
    campos = []
    for nome, consulta in consultas.items():
        colunas = ", ".join(f"c{i}" for i in range(chaves[nome]))
        campos.append(f"'{nome}', (SELECT COALESCE(json_agg(json_build_array({colunas})), '[]'::json) "
                      f"FROM ({consulta}) AS registros({colunas}))")
    raiz = Path(__file__).resolve().parents[1]
    leitura = subprocess.run(
        ["docker", "compose", "exec", "-T", "postgres", "sh", "-c",
         'PGCLIENTENCODING=UTF8 exec psql -X -qAt -v ON_ERROR_STOP=1 -U "$POSTGRES_USER" -d "$POSTGRES_DB"'],
        cwd=raiz, input="SELECT json_build_object(" + ",\n".join(campos) + ");\n", capture_output=True,
        encoding="utf-8", check=True,
    )
    return json.loads(leitura.stdout)


def campo_valido(valor, tipo):
    if tipo == "data_opcional":
        if not valor:
            return True
        try:
            return date.fromisoformat(valor).isoformat() == valor
        except ValueError:
            return False
    if tipo == "idioma_opcional":
        return not valor or (len(valor) <= 20 and "\0" not in valor)
    if not valor or "\0" in valor:
        return False
    if isinstance(tipo, int):
        return len(valor) <= tipo
    if tipo == "texto":
        return True
    if tipo == "codigo":
        return bool(re.fullmatch(r"[a-z0-9][a-z0-9_-]{0,79}", valor))
    if tipo == "https":
        try:
            url = urlsplit(valor)
            nome = (url.hostname or "").encode("idna").decode("ascii")
            rotulos = nome.rstrip(".").split(".")
            return (not any(c.isspace() or ord(c) < 32 for c in valor)
                    and url.scheme == "https" and len(rotulos) > 1
                    and all(re.fullmatch(r"[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?", rotulo, re.I)
                            for rotulo in rotulos)
                    and url.port in (None, 443) and url.username is None and url.password is None
                    and "\\" not in valor)
        except (ValueError, UnicodeError):
            return False
    if tipo == "booleano":
        return valor in ("true", "false")
    if tipo == "verdadeiro":
        return valor == "true"
    if tipo == "certificado":
        return valor in CERTIFICADOS_VALIDOS
    if not re.fullmatch(r"-?[0-9]{1,10}", valor):
        return False
    minimo = {"inteiro": -2147483648, "ordem": 0, "positiva": 1, "peso": 0}[tipo]
    maximo = 3 if tipo == "peso" else 2147483647
    return minimo <= int(valor) <= maximo


def ler_lote(pasta):
    lote = {}
    erros = []
    for nome, arquivo in ARQUIVOS.items():
        caminho = pasta / f"{nome}.csv"
        lote[nome] = []
        try:
            with caminho.open(encoding="utf-8-sig", newline="") as fluxo:
                leitor = csv.reader(fluxo, strict=True)
                cabecalho = next(leitor, None)
                esperado = list(arquivo.campos)
                legado_7 = nome == "cursos" and cabecalho == esperado[:-3]
                legado_8 = nome == "cursos" and cabecalho == esperado[:-2]
                if cabecalho != esperado and not legado_7 and not legado_8:
                    erros.append(f"{caminho.name}:1: cabeçalho esperado: {','.join(arquivo.campos)}")
                    continue
                for valores in leitor:
                    if not valores:
                        continue
                    posicao = f"{caminho.name}:{leitor.line_num}"
                    if len(valores) != len(cabecalho):
                        erros.append(f"{posicao}: quantidade de campos inválida")
                        continue
                    campos = dict(zip(cabecalho, map(str.strip, valores)))
                    if legado_7:
                        campos["data_limite_inscricao"] = ""
                    if legado_7 or legado_8:
                        campos["idioma"] = ""
                        campos["data_verificacao"] = ""
                    invalidos = [campo for campo, tipo in arquivo.campos.items()
                                 if not campo_valido(campos[campo], tipo)]
                    if invalidos:
                        erros.append(f"{posicao}: campos inválidos: {', '.join(invalidos)}")
                    else:
                        lote[nome].append((posicao, campos))
        except (OSError, UnicodeError, csv.Error) as erro:
            erros.append(f"{caminho.name}: {erro}")
    return lote, erros


def validar_lote(lote, catalogo, definitivo=False):
    erros = []
    chaves = {nome: set(map(tuple, valores)) for nome, valores in catalogo.items()}
    for nome, arquivo in ARQUIVOS.items():
        normalizar = lambda chave: tuple(valor if campo == "url" else valor.casefold()
                                        for campo, valor in zip(arquivo.chave, chave))
        vistas = {normalizar(chave) for chave in chaves[nome]}
        for posicao, campos in lote[nome]:
            chave = tuple(campos[campo] for campo in arquivo.chave)
            if normalizar(chave) in vistas:
                erros.append(f"{posicao}: registro duplicado: {chave}")
            vistas.add(normalizar(chave))
            chaves[nome].add(chave)

    referencias = {
        "sinonimos": [("competencias", ("competencia",))],
        "profissoes_competencias": [("profissoes", ("area", "profissao")), ("competencias", ("competencia",))],
        "cursos_competencias": [("cursos", ("instituicao", "url")), ("competencias", ("competencia",))],
        "alternativas": [("perguntas", ("pergunta",))],
        "pontuacoes": [("alternativas", ("pergunta", "alternativa")), ("areas", ("area",))],
    }
    for nome, vinculos in referencias.items():
        for posicao, campos in lote[nome]:
            for destino, colunas in vinculos:
                chave = tuple(campos[coluna] for coluna in colunas)
                if chave not in chaves[destino]:
                    erros.append(f"{posicao}: referência inexistente em {destino}: {chave}")

    alternativas_por_pergunta = Counter(pergunta for pergunta, _ in chaves["alternativas"])
    novas_ativas = [(posicao, campos["pergunta"]) for posicao, campos in lote["perguntas"]
                    if campos["ativa"] == "true"]
    ativas = chaves["ativas"] | {(codigo,) for _, codigo in novas_ativas}
    for codigo, in sorted(ativas):
        quantidade = alternativas_por_pergunta[codigo]
        if quantidade != ALTERNATIVAS_POR_PERGUNTA:
            erros.append(
                f"alternativas.csv: pergunta ativa {codigo}: {quantidade} alternativas, esperadas {ALTERNATIVAS_POR_PERGUNTA}"
            )
    if (ativas or definitivo) and len(ativas) != TOTAL_PERGUNTAS_ATIVAS:
        erros.append(f"perguntas.csv: esperadas {TOTAL_PERGUNTAS_ATIVAS} perguntas ativas, encontradas {len(ativas)}")
    total_alternativas_ativas = sum(alternativas_por_pergunta[codigo] for codigo, in ativas)
    if (ativas or definitivo) and total_alternativas_ativas != TOTAL_ALTERNATIVAS_ATIVAS:
        erros.append(
            f"alternativas.csv: esperadas {TOTAL_ALTERNATIVAS_ATIVAS} alternativas no conjunto ativo, "
            f"encontradas {total_alternativas_ativas}"
        )

    competencias_por_profissao = Counter(chave[:2] for chave in chaves["profissoes_competencias"])
    for area, profissao in sorted(chaves["profissoes"]):
        quantidade = competencias_por_profissao[area, profissao]
        if quantidade > 5 or (definitivo and quantidade != 5):
            erros.append(f"profissoes_competencias.csv: {area} / {profissao}: {quantidade} competências, esperadas 5")
    if definitivo:
        for nome, esperado in (("areas", 8), ("profissoes", 80), ("profissoes_competencias", 400)):
            if len(chaves[nome]) != esperado:
                erros.append(f"{nome}: esperados {esperado} registros, encontrados {len(chaves[nome])}")
    return erros


def literal(valor):
    # Evita que textos fornecidos ao CSV sejam interpretados como placeholders pelo Flyway.
    return "'" + valor.replace("'", "''").replace("${", "$' || '{") + "'"


def gerar_sql(lote):
    linhas = ["-- Gerado por scripts/importar_catalogo.py a partir de um lote aprovado.",
              "SET LOCAL standard_conforming_strings = on;"]
    for nome in ARQUIVOS:
        if nome == "cursos" and lote[nome]:
            # A chave natural de curso ainda não tem restrição de unicidade no esquema.
            linhas.append("LOCK TABLE courses IN SHARE ROW EXCLUSIVE MODE;")
        for posicao, campos in lote[nome]:
            valor = lambda campo: literal(campos[campo])
            def id_competencia():
                return f"(SELECT id FROM skills WHERE name = {valor('competencia')})"

            def id_pergunta():
                return f"(SELECT id FROM guidance_questions WHERE code = {valor('pergunta')})"

            def id_curso():
                return (f"(SELECT id FROM courses WHERE institution = {valor('instituicao')}"
                        f" AND access_url = {valor('url')})")

            linhas.append(f"-- {posicao}")
            if nome == "competencias":
                linhas.append(f"INSERT INTO skills (name) VALUES ({valor('competencia')});")
            elif nome == "sinonimos":
                linhas.append(f"INSERT INTO skill_synonyms (skill_id, name) VALUES ({id_competencia()}, {valor('sinonimo')});")
            elif nome == "profissoes_competencias":
                profissao = (f"(SELECT p.id FROM professions p JOIN career_areas a ON a.id = p.career_area_id"
                             f" WHERE a.name = {valor('area')} AND p.name = {valor('profissao')})")
                linhas.append(f"INSERT INTO profession_skills (profession_id, skill_id) VALUES ({profissao}, {id_competencia()});")
            elif nome == "cursos":
                duracao = int(campos["duracao_minutos"])
                # CASE provoca erro de restrição se o curso já existir na base de destino.
                titulo = f"CASE WHEN {id_curso()} IS NULL THEN {valor('titulo')} ELSE NULL END"
                colunas = "institution, access_url, title, description, duration_minutes, is_free, certificate_type"
                valores = f"{valor('instituicao')}, {valor('url')}, {titulo}, {valor('descricao')}, {duracao}, true, {valor('certificado')}"
                if campos["data_limite_inscricao"]:
                    colunas += ", enrollment_deadline"
                    valores += f", DATE {valor('data_limite_inscricao')}"
                if campos["idioma"]:
                    colunas += ", language"
                    valores += f", {valor('idioma')}"
                if campos["data_verificacao"]:
                    colunas += ", last_verified_at"
                    valores += f", DATE {valor('data_verificacao')}"
                linhas.append(f"INSERT INTO courses ({colunas}) VALUES ({valores});")
            elif nome == "cursos_competencias":
                linhas.append(f"INSERT INTO course_skills (course_id, skill_id) VALUES ({id_curso()}, {id_competencia()});")
            elif nome == "perguntas":
                linhas.append(f"INSERT INTO guidance_questions (code, prompt, display_order) "
                              f"VALUES ({valor('pergunta')}, {valor('texto')}, {int(campos['ordem'])});")
            elif nome == "alternativas":
                linhas.append("INSERT INTO guidance_options (question_id, code, label, display_order) "
                              f"VALUES ({id_pergunta()}, {valor('alternativa')}, {valor('texto')}, {int(campos['ordem'])});")
            elif nome == "pontuacoes":
                opcao = (f"(SELECT id FROM guidance_options WHERE question_id = {id_pergunta()}"
                         f" AND code = {valor('alternativa')})")
                area = f"(SELECT id FROM career_areas WHERE name = {valor('area')})"
                linhas.append("INSERT INTO guidance_option_weights (option_id, career_area_id, points) "
                              f"VALUES ({opcao}, {area}, {int(campos['pontos'])});")
    for _, campos in lote["perguntas"]:
        if campos["ativa"] == "true":
            linhas.append(f"UPDATE guidance_questions SET active = true WHERE code = {literal(campos['pergunta'])};")
    return "\n".join(linhas) + "\n"


def analisar_distribuicao_pesos(lote, catalogo):
    """Calcula a distribuição informativa de pesos por área no conjunto de perguntas ativas."""
    areas = sorted({area for (area,) in catalogo.get("areas", [])})
    ativas = {codigo for (codigo,) in catalogo.get("ativas", [])}
    ativas |= {campos["pergunta"] for _, campos in lote.get("perguntas", []) if campos["ativa"] == "true"}

    alternativas_por_pergunta = {codigo: set() for codigo in ativas}
    for pergunta, alternativa in catalogo.get("alternativas", []):
        if pergunta in alternativas_por_pergunta:
            alternativas_por_pergunta[pergunta].add(alternativa)
    for _, campos in lote.get("alternativas", []):
        if campos["pergunta"] in alternativas_por_pergunta:
            alternativas_por_pergunta[campos["pergunta"]].add(campos["alternativa"])

    pesos = {}
    for pergunta, alternativa, area, pontos in catalogo.get("pontuacoes_detalhe", []):
        pesos[(pergunta, alternativa, area)] = int(pontos)
    for _, campos in lote.get("pontuacoes", []):
        pesos[(campos["pergunta"], campos["alternativa"], campos["area"])] = int(campos["pontos"])

    por_area = []
    for area in areas:
        perguntas_positivas = 0
        alternativas_positivas = 0
        minimo = 0
        maximo = 0
        for pergunta in sorted(ativas):
            opcoes = sorted(alternativas_por_pergunta[pergunta])
            if not opcoes:
                continue
            valores = [pesos.get((pergunta, opcao, area), 0) for opcao in opcoes]
            positivas = sum(1 for v in valores if v > 0)
            if positivas > 0:
                perguntas_positivas += 1
            alternativas_positivas += positivas
            minimo += min(valores)
            maximo += max(valores)
        por_area.append({
            "area": area,
            "perguntas_com_pontuacao": perguntas_positivas,
            "alternativas_positivas": alternativas_positivas,
            "minimo_alcancavel": minimo,
            "maximo_alcancavel": maximo,
        })

    areas_sem_pontuacao = [item["area"] for item in por_area if item["maximo_alcancavel"] <= 0]
    observacoes = []
    if areas_sem_pontuacao:
        observacoes.append(
            "Áreas sem possibilidade de pontuação positiva: " + ", ".join(areas_sem_pontuacao)
        )
    if por_area and ativas:
        maximos = [item["maximo_alcancavel"] for item in por_area]
        perguntas_area = [item["perguntas_com_pontuacao"] for item in por_area]
        alternativas_area = [item["alternativas_positivas"] for item in por_area]
        if min(maximos) != max(maximos):
            observacoes.append(
                f"Amplitude de pontuação máxima entre áreas: de {min(maximos)} a {max(maximos)} pontos."
            )
        if min(perguntas_area) != max(perguntas_area):
            observacoes.append(
                f"Cobertura de perguntas por área: de {min(perguntas_area)} a {max(perguntas_area)} perguntas."
            )
        if min(alternativas_area) != max(alternativas_area):
            observacoes.append(
                f"Alternativas com pontuação positiva por área: de {min(alternativas_area)} a {max(alternativas_area)}."
            )

    return {
        "total_perguntas_ativas": len(ativas),
        "areas": por_area,
        "areas_sem_pontuacao": areas_sem_pontuacao,
        "observacoes": observacoes,
    }


def formatar_relatorio_distribuicao(relatorio):
    linhas = [
        f"Relatório de distribuição dos pesos ({relatorio['total_perguntas_ativas']} perguntas ativas):",
        "Área | Perguntas (>0) | Alternativas (>0) | Mínimo | Máximo",
    ]
    for item in relatorio["areas"]:
        linhas.append(
            f"{item['area']} | {item['perguntas_com_pontuacao']} | {item['alternativas_positivas']} | "
            f"{item['minimo_alcancavel']} | {item['maximo_alcancavel']}"
        )
    if relatorio["observacoes"]:
        linhas.append("Observações informativas (sem limite matemático obrigatório):")
        for obs in relatorio["observacoes"]:
            linhas.append(f"- {obs}")
    return "\n".join(linhas)


def executar():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("lote", type=Path, help="diretório com os oito arquivos CSV")
    parser.add_argument("--migration", type=Path, help="gera uma nova migration após validar")
    parser.add_argument("--definitivo", action="store_true", help="exige cobertura final de áreas, profissões, competências e perguntas")
    parser.add_argument("--relatorio", action="store_true", help="exibe o relatório informativo de distribuição de pesos por área")
    args = parser.parse_args()
    lote, erros = ler_lote(args.lote)
    catalogo = None
    if any(lote.values()) or args.definitivo or args.relatorio:
        catalogo = consultar_catalogo()
        erros += validar_lote(lote, catalogo, definitivo=args.definitivo)
    if erros:
        print("\n".join(erros), file=sys.stderr)
        return 1
    total = sum(map(len, lote.values()))
    if catalogo and catalogo.get("cursos_sem_duracao"):
        print(
            f"Aviso: há {len(catalogo['cursos_sem_duracao'])} curso(s) anterior(es) sem carga horária no banco; "
            "eles foram preservados sem preenchimento artificial.",
            file=sys.stderr,
        )
    if args.migration:
        if not total:
            parser.error("o lote está vazio")
        if not re.fullmatch(r"V[1-9][0-9]*__[A-Za-z0-9_]+\.sql", args.migration.name):
            parser.error("use o nome Flyway V<numero>__descricao.sql")
        versao = args.migration.name.split("__", 1)[0]
        if any(args.migration.parent.glob(f"{versao}__*.sql")):
            parser.error(f"já existe uma migration com a versão {versao} no diretório indicado")
        with args.migration.open("x", encoding="utf-8", newline="\n") as destino:
            destino.write(gerar_sql(lote))
        print(f"Migration gerada: {args.migration}")
    if catalogo and (args.relatorio or args.definitivo):
        print(formatar_relatorio_distribuicao(analisar_distribuicao_pesos(lote, catalogo)))
    print(f"Lote válido: {total} registro(s).")
    return 0


if __name__ == "__main__":
    try:
        sys.exit(executar())
    except (OSError, ValueError, subprocess.CalledProcessError) as erro:
        print(f"Não foi possível validar o lote: {erro}", file=sys.stderr)
        sys.exit(1)
