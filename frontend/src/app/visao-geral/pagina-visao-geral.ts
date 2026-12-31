import { HttpErrorResponse } from '@angular/common/http';
import { Component, DestroyRef, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { Observable } from 'rxjs';
import {
  ApiCapacitacao,
  PreviaPlano,
  ResumoPlanoEstudos,
  formatarCargaHoraria,
} from '../capacitacao/learning-api';
import { EstadoInscricaoCurso } from '../capacitacao/estado-inscricao-curso';
import { Icone } from '../compartilhado/icone';
import { ApiMetas, Meta, ProgressoMetas } from '../metas/goals-api';
import { ApiHistoricoProfissional } from '../perfil/history-api';
import { ApiPerfil, Perfil } from '../perfil/profile-api';

export const CHAVE_ORIENTACAO_INICIAL = 'protagoniza.boasVindasDispensada';

@Component({
  imports: [RouterLink, Icone, EstadoInscricaoCurso],
  styles: `
    .grade-visao {
      display: grid;
      gap: var(--esp-3);
      grid-template-columns: repeat(2, minmax(0, 1fr));
      align-items: stretch;
    }
    .grade-visao > .painel {
      display: flex;
      flex-direction: column;
    }
    .rodape-visao {
      margin-top: auto;
      padding-top: 0.75rem;
    }
    .acoes-faixa {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: var(--esp-3);
    }
    .botao-reabrir-guia:not(.botao-sair) {
      background: rgba(255, 255, 255, 0.16);
      border-color: rgba(255, 255, 255, 0.35);
      color: #ffffff;
      min-height: 2.3rem;
      padding: 0.35rem 0.85rem;
      font-size: 0.88rem;
    }
    .botao-reabrir-guia:not(.botao-sair):hover {
      background: rgba(255, 255, 255, 0.26);
      border-color: rgba(255, 255, 255, 0.55);
      color: #ffffff;
      box-shadow: none;
    }
    .boas-vindas {
      border-left: 4px solid var(--roxo-acao);
      display: grid;
      gap: var(--esp-2);
    }
    .resumo-plataforma {
      padding: var(--esp-2) var(--esp-3);
      border-radius: var(--raio-p);
      background: var(--lilas);
      display: grid;
      gap: 0.35rem;
    }
    @media (max-width: 42rem) {
      .grade-visao {
        grid-template-columns: minmax(0, 1fr);
      }
    }
  `,
  template: `
    <div class="empilhado">
      <header class="faixa-visao">
        <p>Visão geral</p>
        <h1>{{ perfil() ? 'Olá, ' + perfil()?.name : 'Minha área profissional' }}</h1>
        <div class="acoes-faixa">
          <a class="link-acao" routerLink="/perfil">Meu perfil <app-icone nome="seta" /></a>
          @if (orientacaoDispensada()) {
            <button
              type="button"
              class="botao-reabrir-guia"
              (click)="reabrirOrientacaoInicial()"
            >
              <app-icone nome="ajuda" /> Ver orientação inicial
            </button>
          }
        </div>
      </header>

      @if (!orientacaoDispensada()) {
        <section class="painel boas-vindas" aria-labelledby="boas-vindas-titulo">
          <div class="cabecalho-linha">
            <div>
              <span class="rotulo">Orientação inicial opcional</span>
              <h2 id="boas-vindas-titulo">Bem-vinda ao Protagoniza! Por onde você quer começar?</h2>
            </div>
            <button
              type="button"
              class="secundario"
              (click)="dispensarOrientacaoInicial()"
            >
              Dispensar
            </button>
          </div>
          <p class="texto-suave">
            Você pode usar os recursos no seu ritmo e em qualquer ordem — sem etapas obrigatórias.
          </p>
          @if (detalhesPlataformaAbertos()) {
            <div class="resumo-plataforma">
              <strong>O que você encontra aqui:</strong>
              <span>1. Descubra áreas e profissões na Orientação profissional (24 perguntas).</span>
              <span>2. Monte seu plano com cursos gratuitos verificados e acompanhe suas metas.</span>
              <span>3. Analise ou crie seu currículo em PDF e busque oportunidades de emprego.</span>
            </div>
          }
          <div class="acoes">
            <button
              type="button"
              class="secundario"
              [attr.aria-expanded]="detalhesPlataformaAbertos()"
              (click)="alternarDetalhesPlataforma()"
            >
              Conhecer a plataforma
            </button>
            <a class="botao secundario" routerLink="/como-usar">Acessar o tutorial</a>
            <a class="botao" routerLink="/orientacao">Começar agora</a>
          </div>
        </section>
      }

      <div class="grade-visao">
        <section class="painel">
          <span class="icone-painel"><app-icone nome="orientacao" /></span>
          <h2>Objetivo profissional</h2>
          @if (perfil(); as dados) {
            @if (dados.employmentSituation; as situacao) {
              <p>{{ situacoes[situacao] }}</p>
            }
            @if (profissao(); as nome) {
              <p class="rotulo">{{ nome }}</p>
              <p class="rodape-visao">
                <a class="link-acao" routerLink="/plano"
                  >Abrir meu plano <app-icone nome="seta"
                /></a>
              </p>
            } @else if (!dados.desiredProfessionId) {
              <p class="texto-suave">
                Escolha uma profissão no perfil ou explore as áreas pela orientação profissional.
              </p>
              <p class="rodape-visao">
                <a class="link-acao" routerLink="/orientacao"
                  >Explorar profissões <app-icone nome="seta"
                /></a>
              </p>
            } @else if (profissaoFalhou()) {
              <p role="alert">Não foi possível carregar o nome da profissão.</p>
            } @else {
              <p role="status">Carregando profissão…</p>
            }
          } @else if (falhas().has('perfil')) {
            <p role="alert">Não foi possível carregar o perfil.</p>
          } @else {
            <p role="status">Carregando perfil…</p>
          }
        </section>
        <section class="painel">
          <span class="icone-painel verde"><app-icone nome="meta" /></span>
          <h2>Progresso das metas</h2>
          @if (progresso(); as resumo) {
            <div class="cabecalho-linha">
              <label for="progresso-visao"
                >{{ resumo.completed }} de {{ resumo.total }} metas concluídas ({{
                  resumo.total - resumo.completed
                }}
                pendentes)</label
              >
              <strong>{{ resumo.percent }}%</strong>
            </div>
            <progress id="progresso-visao" [value]="resumo.percent" max="100"></progress>
            <p class="rodape-visao">
              <a class="link-acao" routerLink="/metas"
                >Acompanhar minhas metas <app-icone nome="seta"
              /></a>
            </p>
          } @else if (falhas().has('progresso')) {
            <p role="alert">Não foi possível carregar o progresso.</p>
          } @else {
            <p role="status">Carregando progresso…</p>
          }
        </section>
      </div>
      <div class="grade-visao">
        <section class="painel" aria-labelledby="titulo-resumo-estudos">
          <span class="icone-painel"><app-icone nome="curso" /></span>
          <h2 id="titulo-resumo-estudos">Acompanhamento de estudos</h2>
          @if (planoEstudos(); as estudos) {
            @if (estudos.summary.totalCourses === 0) {
              <p class="texto-suave">
                Você ainda não salvou cursos no seu plano de estudos. Explore o catálogo gratuito ou
                selecione cursos recomendados no seu plano.
              </p>
              <p class="rodape-visao">
                <a class="link-acao" routerLink="/plano"
                  >Continuar meus estudos <app-icone nome="seta"
                /></a>
              </p>
            } @else {
              <div class="cabecalho-linha">
                <label for="progresso-estudos-visao"
                  >{{ estudos.summary.completedCount }} de {{ estudos.summary.totalCourses }}
                  curso(s) concluído(s)</label
                >
                <strong>{{ estudos.summary.completionPercent }}%</strong>
              </div>
              <progress
                id="progresso-estudos-visao"
                [value]="estudos.summary.completionPercent"
                max="100"
              ></progress>
              <p class="texto-suave">
                Selecionados: <strong>{{ estudos.summary.totalCourses }}</strong> · Em andamento:
                <strong>{{ estudos.summary.inProgressCount }}</strong> · Concluídos:
                <strong>{{ estudos.summary.completedCount }}</strong>
              </p>
              <p class="texto-suave">
                Carga horária concluída:
                <strong>{{ formatarCargaHoraria(estudos.summary.completedMinutes) }}</strong>
              </p>
              <p class="rodape-visao">
                <a class="link-acao" routerLink="/plano"
                  >Continuar meus estudos <app-icone nome="seta"
                /></a>
              </p>
            }
          } @else if (falhas().has('estudos')) {
            <p role="alert">Não foi possível carregar o acompanhamento de estudos.</p>
          } @else {
            <p role="status">Carregando estudos…</p>
          }
        </section>
        <section class="painel">
          <span class="icone-painel"><app-icone nome="plano" /></span>
          <h2>Meu desenvolvimento</h2>
          @if (plano(); as previa) {
            <h3>Competências a desenvolver</h3>
            <ul class="lista-simples">
              @for (competencia of previa.missingSkills.slice(0, 4); track competencia.id) {
                <li>{{ competencia.name }}</li>
              } @empty {
                <li class="texto-suave">Nenhuma lacuna identificada no catálogo.</li>
              }
            </ul>
            <h3>Cursos relacionados</h3>
            <ul class="lista-simples">
              @for (curso of cursos(); track curso.id) {
                <li>
                  <a [href]="curso.accessUrl" target="_blank" rel="noopener noreferrer">{{
                    curso.title
                  }}</a><br /><small class="texto-suave">{{ curso.institution }}</small>
                  <app-estado-inscricao-curso
                    [dataLimite]="curso.enrollmentDeadline"
                    [aberta]="curso.enrollmentOpen"
                  />
                </li>
              } @empty {
                <li class="texto-suave">Nenhum curso relacionado disponível.</li>
              }
            </ul>
            <p class="rodape-visao">
              <a class="link-acao" routerLink="/plano">Ver meu plano <app-icone nome="seta" /></a>
            </p>
          } @else if (motivoPlano()) {
            <p [attr.role]="falhas().has('plano') ? 'alert' : null">{{ motivoPlano() }}</p>
            <p class="rodape-visao">
              <a class="link-acao" routerLink="/plano"
                >Abrir plano de desenvolvimento <app-icone nome="seta"
              /></a>
            </p>
          } @else {
            <p role="status">Carregando plano…</p>
          }
        </section>
      </div>
      <div class="grade-visao">
        <section class="painel">
          <span class="icone-painel verde"><app-icone nome="meta" /></span>
          <h2>Metas pendentes</h2>
          @if (pendencias(); as metas) {
            <ul class="lista-simples">
              @for (meta of metas; track meta.id) {
                <li>{{ meta.title }}</li>
              }
            </ul>
            @if (metas.length === 0) {
              <p class="texto-suave">
                {{
                  haMaisMetas()
                    ? 'As metas recentes estão concluídas. Consulte a lista completa.'
                    : 'Nenhuma meta pendente.'
                }}
              </p>
            }
            <p class="rodape-visao">
              <a class="link-acao" routerLink="/metas"
                >Ver minhas metas <app-icone nome="seta"
              /></a>
            </p>
          } @else if (falhas().has('metas')) {
            <p role="alert">Não foi possível carregar as metas.</p>
          } @else {
            <p role="status">Carregando metas…</p>
          }
        </section>
      </div>
    </div>
  `,
})
export class PaginaVisaoGeral {
  private readonly destruicao = inject(DestroyRef);
  private readonly catalogo = inject(ApiHistoricoProfissional);
  protected readonly formatarCargaHoraria = formatarCargaHoraria;
  protected readonly orientacaoDispensada = signal(PaginaVisaoGeral.lerOrientacaoDispensada());
  protected readonly detalhesPlataformaAbertos = signal(false);
  protected readonly perfil = signal<Perfil | null>(null);
  protected readonly nomeProfissao = signal('');
  protected readonly profissaoFalhou = signal(false);
  protected readonly progresso = signal<ProgressoMetas | null>(null);
  protected readonly plano = signal<PreviaPlano | null>(null);
  protected readonly planoEstudos = signal<ResumoPlanoEstudos | null>(null);
  protected readonly motivoPlano = signal('');
  protected readonly pendencias = signal<Meta[] | null>(null);
  protected readonly haMaisMetas = signal(false);
  protected readonly falhas = signal(new Set<string>());
  protected readonly profissao = computed(() => this.plano()?.target.name || this.nomeProfissao());
  protected readonly cursos = computed(() =>
    [...new Map(this.plano()?.courses.map((curso) => [curso.id, curso])).values()].slice(0, 3),
  );
  protected readonly situacoes = {
    FIRST_JOB: 'Primeiro emprego',
    RETURNING_TO_WORK: 'Recolocação na mesma área',
    CAREER_TRANSITION: 'Transição de carreira',
  };

  constructor() {
    const metas = inject(ApiMetas);
    this.observar('perfil', inject(ApiPerfil).consultar(), (perfil) => {
      this.perfil.set(perfil);
      if (perfil.desiredCareerAreaId && perfil.desiredProfessionId) {
        this.carregarProfissao(perfil.desiredCareerAreaId, perfil.desiredProfessionId);
      }
    });
    this.observar('progresso', metas.consultarProgresso(), (resumo) => this.progresso.set(resumo));
    this.observar('metas', metas.listar(0), ({ items, hasNext }) => {
      this.pendencias.set(items.filter((meta) => !meta.completedAt).slice(0, 4));
      this.haMaisMetas.set(hasNext);
    });
    const capacitacao = inject(ApiCapacitacao);
    this.observar('plano', capacitacao.consultarPlano(), (plano) =>
      this.plano.set(plano),
    );
    this.observar('estudos', capacitacao.consultarPlanoEstudos(), (estudos) =>
      this.planoEstudos.set(estudos),
    );
  }

  private observar<T>(secao: string, pedido: Observable<T>, receber: (valor: T) => void): void {
    pedido.pipe(takeUntilDestroyed(this.destruicao)).subscribe({
      next: receber,
      error: (erro: HttpErrorResponse) => {
        if (secao === 'plano') {
          this.motivoPlano.set(
            erro.status === 409
              ? (erro.error?.detail ?? 'O plano ainda não está disponível.')
              : 'Não foi possível carregar a prévia do plano.',
          );
          if (erro.status === 409) return;
        }
        this.falhas.update((falhas) => new Set(falhas).add(secao));
      },
    });
  }

  protected alternarDetalhesPlataforma(): void {
    this.detalhesPlataformaAbertos.update((aberto) => !aberto);
  }

  protected dispensarOrientacaoInicial(): void {
    this.orientacaoDispensada.set(true);
    this.detalhesPlataformaAbertos.set(false);
    try {
      window.localStorage.setItem(CHAVE_ORIENTACAO_INICIAL, '1');
    } catch {
      // Ignora indisponibilidade de storage.
    }
  }

  protected reabrirOrientacaoInicial(): void {
    this.orientacaoDispensada.set(false);
    try {
      window.localStorage.removeItem(CHAVE_ORIENTACAO_INICIAL);
    } catch {
      // Ignora indisponibilidade de storage.
    }
  }

  private static lerOrientacaoDispensada(): boolean {
    try {
      return window.localStorage.getItem(CHAVE_ORIENTACAO_INICIAL) === '1';
    } catch {
      return false;
    }
  }

  private carregarProfissao(areaId: number, profissaoId: number): void {
    this.catalogo.localizarNomeProfissao(areaId, profissaoId)
      .pipe(takeUntilDestroyed(this.destruicao))
      .subscribe({
        next: (nome) => (nome ? this.nomeProfissao.set(nome) : this.profissaoFalhou.set(true)),
        error: () => this.profissaoFalhou.set(true),
      });
  }
}
