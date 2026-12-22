import csv
from pathlib import Path
from tempfile import TemporaryDirectory
import unittest

from scripts.importar_catalogo import (
    ARQUIVOS,
    analisar_distribuicao_pesos,
    formatar_relatorio_distribuicao,
    gerar_sql,
    ler_lote,
    literal,
    validar_lote,
)


def catalogo_de_teste():
    referencia = Path(__file__).resolve().parents[2] / "docs/catalogo/profissoes_cadastradas.csv"
    with referencia.open(encoding="utf-8-sig", newline="") as arquivo:
        leitor = csv.reader(arquivo)
        next(leitor)
        profissoes = list(leitor)
    return {**{nome: [] for nome in ARQUIVOS},
            "areas": [[area] for area in sorted({area for area, _ in profissoes})],
            "profissoes": profissoes, "ativas": [], "pontuacoes_detalhe": [], "cursos_sem_duracao": []}


def dados_de_teste():
    competencias = [f"Competência fictícia {letra}" for letra in "ABCDE"]
    perguntas = [f"teste{numero:02}" for numero in range(1, 25)]
    return {
        "competencias": [(competencia,) for competencia in competencias],
        "sinonimos": [("Competência fictícia A", "Termo Ficticio A")],
        "profissoes_competencias": [(area, profissao, habilidade)
            for area, profissao in catalogo_de_teste()["profissoes"]
            for habilidade in competencias],
        "cursos": [
            ("Instituição fictícia", "https://example.test/curso", "Curso fictício",
             "Exemplo, com apóstrofo d'água.\nSegunda linha.", "180", "true", "GRATUITO"),
            ("Instituição fictícia", "https://example.test/curso-cert-pago", "Curso com certificado pago",
             "Acesso gratuito com certificado pago", "90", "true", "PAGO"),
            ("Instituição fictícia", "https://example.test/curso-sem-cert", "Curso sem certificado",
             "Não oferece certificado", "60", "true", "NAO_OFERECE"),
            ("Instituição fictícia", "https://example.test/curso-cert-desconhecido", "Curso certificado não informado",
             "Classificação desconhecida", "45", "true", "NAO_INFORMADO"),
        ],
        "cursos_competencias": [
            ("Instituição fictícia", "https://example.test/curso", competencias[0]),
            ("Instituição fictícia", "https://example.test/curso", competencias[1]),
            ("Instituição fictícia", "https://example.test/curso-cert-pago", competencias[1]),
            ("Instituição fictícia", "https://example.test/curso-sem-cert", competencias[2]),
            ("Instituição fictícia", "https://example.test/curso-cert-desconhecido", competencias[3]),
        ],
        "perguntas": [(codigo, f"Pergunta fictícia {numero}", str(numero), "true")
                      for numero, codigo in enumerate(perguntas, 1)],
        "alternativas": [(codigo, letra, f"Alternativa fictícia {letra.upper()}", str(ordem))
                         for codigo in perguntas for ordem, letra in enumerate("abcd", 1)],
        "pontuacoes": [
            ("teste01", "a", "Educação", "3"),
            ("teste01", "a", "Recursos Humanos", "1"),
            ("teste02", "a", "Recursos Humanos", "2"),
            ("teste02", "a", "Tecnologia da Informação", "0"),
        ],
    }


def gravar_lote(pasta, dados):
    for nome, arquivo in ARQUIVOS.items():
        with (pasta / f"{nome}.csv").open("w", encoding="utf-8-sig", newline="") as destino:
            escritor = csv.writer(destino)
            escritor.writerow(arquivo.campos)
            for registro in dados.get(nome, []):
                if nome == "cursos" and len(registro) < len(arquivo.campos):
                    registro = (*registro, *([""] * (len(arquivo.campos) - len(registro))))
                escritor.writerow(registro)


class TesteImportacaoCatalogo(unittest.TestCase):
    def verificar_lote(self, dados, catalogo=None, definitivo=False):
        with TemporaryDirectory() as pasta:
            gravar_lote(Path(pasta), dados)
            lote, erros = ler_lote(Path(pasta))
        return lote, erros + validar_lote(lote, catalogo or catalogo_de_teste(), definitivo=definitivo)

    def test_valida_lote_e_gera_sql_reproduzivel(self):
        lote, erros = self.verificar_lote(dados_de_teste(), definitivo=True)
        self.assertEqual(erros, [])
        sql = gerar_sql(lote)
        self.assertEqual(sql, gerar_sql(lote))
        self.assertIn("d''água.\nSegunda linha.", sql)
        self.assertIn("certificate_type", sql)
        self.assertIn("'PAGO'", sql)
        self.assertIn("'NAO_OFERECE'", sql)
        self.assertIn("'NAO_INFORMADO'", sql)
        self.assertLess(sql.index("INSERT INTO guidance_option_weights"), sql.index("SET active = true"))

    def test_importa_prazo_opcional_e_rejeita_datas_impossiveis(self):
        dados = dados_de_teste()
        dados["cursos"][0] = (*dados["cursos"][0], "2026-12-31")
        lote, erros = self.verificar_lote(dados)
        self.assertEqual(erros, [])
        sql = gerar_sql(lote)
        self.assertEqual(sql.count("enrollment_deadline"), 1)
        self.assertIn("DATE '2026-12-31'", sql)
        dados["cursos"][0] = (*dados["cursos"][0][:-1], "2026-02-30")
        _, erros = self.verificar_lote(dados)
        self.assertIn("cursos.csv:3: campos inválidos: data_limite_inscricao", erros)

    def test_rejeita_duplicados_no_lote_e_no_catalogo(self):
        dados = dados_de_teste()
        dados["competencias"].append(("competência fictícia a",))
        catalogo = catalogo_de_teste()
        catalogo["competencias"] = [["Competência fictícia B"]]
        _, erros = self.verificar_lote(dados, catalogo)
        self.assertEqual(len([erro for erro in erros if "duplicado" in erro]), 2)

    def test_rejeita_duracao_ausente_ou_invalida_certificado_url_peso_e_referencias(self):
        dados = dados_de_teste()
        dados["cursos"] = [
            ("Instituição fictícia", "http://example.test", "Curso", "Descrição", "-3", "false", "INVALIDO"),
            ("Instituição fictícia", "https://example.test/sem-duracao", "Sem duração", "Descrição", "", "true", "GRATUITO"),
            ("Instituição fictícia", "https://example.test/duracao-zero", "Zero", "Descrição", "0", "true", "GRATUITO"),
        ]
        dados["pontuacoes"].append(("teste01", "b", "Educação", "-1"))
        dados["pontuacoes"].append(("teste01", "c", "Educação", "4"))
        dados["pontuacoes"].append(("teste01", "z", "Área inexistente", "2"))
        _, erros = self.verificar_lote(dados)
        texto = "\n".join(erros)
        self.assertIn("url, duracao_minutos, gratuito, certificado", texto)
        self.assertIn("cursos.csv:3: campos inválidos: duracao_minutos", texto)
        self.assertIn("cursos.csv:4: campos inválidos: duracao_minutos", texto)
        self.assertEqual(texto.count("campos inválidos: pontos"), 2)
        self.assertIn("referência inexistente em alternativas", texto)
        self.assertIn("referência inexistente em areas", texto)

    def test_rejeita_pergunta_ativa_com_quantidade_invalida_de_alternativas(self):
        dados = dados_de_teste()
        dados["alternativas"] = [item for item in dados["alternativas"] if not (item[0] == "teste24" and item[1] == "d")]
        _, erros = self.verificar_lote(dados, definitivo=True)
        texto = "\n".join(erros)
        self.assertIn("pergunta ativa teste24: 3 alternativas, esperadas 4", texto)
        self.assertIn("esperadas 96 alternativas no conjunto ativo, encontradas 95", texto)

    def test_rejeita_lote_definitivo_sem_competencias_ou_perguntas_suficientes(self):
        dados = dados_de_teste()
        dados["profissoes_competencias"].pop()
        dados["perguntas"][-1] = (*dados["perguntas"][-1][:3], "false")
        _, erros = self.verificar_lote(dados, definitivo=True)
        self.assertTrue(any("esperados 400 registros, encontrados 399" in erro for erro in erros))
        self.assertTrue(any("24 perguntas ativas, encontradas 23" in erro for erro in erros))

    def test_rejeita_profissao_com_mais_de_cinco_competencias(self):
        dados = dados_de_teste()
        dados["competencias"].append(("Competência extra fictícia",))
        area, profissao = catalogo_de_teste()["profissoes"][0]
        dados["profissoes_competencias"].append((area, profissao, "Competência extra fictícia"))
        _, erros = self.verificar_lote(dados)
        self.assertTrue(any("6 competências, esperadas 5" in erro for erro in erros))

    def test_gera_relatorio_informativo_de_distribuicao_de_pesos(self):
        lote, erros = self.verificar_lote(dados_de_teste(), definitivo=True)
        self.assertEqual(erros, [])
        relatorio = analisar_distribuicao_pesos(lote, catalogo_de_teste())
        self.assertEqual(relatorio["total_perguntas_ativas"], 24)
        por_area = {item["area"]: item for item in relatorio["areas"]}
        self.assertEqual(por_area["Educação"], {
            "area": "Educação",
            "perguntas_com_pontuacao": 1,
            "alternativas_positivas": 1,
            "minimo_alcancavel": 0,
            "maximo_alcancavel": 3,
        })
        self.assertEqual(por_area["Recursos Humanos"], {
            "area": "Recursos Humanos",
            "perguntas_com_pontuacao": 2,
            "alternativas_positivas": 2,
            "minimo_alcancavel": 0,
            "maximo_alcancavel": 3,
        })
        self.assertIn("Tecnologia da Informação", relatorio["areas_sem_pontuacao"])
        texto = formatar_relatorio_distribuicao(relatorio)
        self.assertIn("Relatório de distribuição dos pesos (24 perguntas ativas):", texto)
        self.assertIn("Observações informativas", texto)

    def test_importa_metadados_idioma_e_verificacao_mantendo_compatibilidade_legado(self):
        dados = dados_de_teste()
        dados["cursos"] = [
            (*dados["cursos"][0][:7], "2027-03-31", "pt-BR", "2026-12-22"),
        ]
        dados["cursos_competencias"] = [dados["cursos_competencias"][0]]
        lote, erros = self.verificar_lote(dados)
        self.assertEqual(erros, [])
        sql = gerar_sql(lote)
        self.assertIn("language", sql)
        self.assertIn("'pt-BR'", sql)
        self.assertIn("last_verified_at", sql)
        self.assertIn("DATE '2026-12-22'", sql)

        # Compatibilidade com CSV legado de 7 colunas (sem prazo, idioma e data_verificacao):
        with TemporaryDirectory() as pasta:
            gravar_lote(Path(pasta), dados)
            with (Path(pasta) / "cursos.csv").open("w", encoding="utf-8", newline="") as destino:
                escritor = csv.writer(destino)
                escritor.writerow(["instituicao", "url", "titulo", "descricao", "duracao_minutos", "gratuito", "certificado"])
                escritor.writerow(dados["cursos"][0][:7])
            lote_legado, erros_legado = ler_lote(Path(pasta))
        self.assertEqual(erros_legado, [])
        self.assertEqual(lote_legado["cursos"][0][1]["idioma"], "")
        self.assertEqual(lote_legado["cursos"][0][1]["data_verificacao"], "")

    def test_texto_com_caracteres_de_placeholder_continua_literal(self):
        self.assertEqual(literal("Texto ${exemplo} d'água"), "'Texto $' || '{exemplo} d''água'")
