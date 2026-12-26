import { HttpErrorResponse } from '@angular/common/http';
import { Component, DestroyRef, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { Observable } from 'rxjs';
import { ApiCapacitacao, PreviaPlano } from '../capacitacao/learning-api';
import { EstadoInscricaoCurso } from '../capacitacao/estado-inscricao-curso';
import { Icone } from '../compartilhado/icone';
import { ApiMetas, Meta, ProgressoMetas } from '../metas/goals-api';
import { ApiHistoricoProfissional } from '../perfil/history-api';
import { ApiPerfil, Perfil } from '../perfil/profile-api';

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
        <a class="link-acao" routerLink="/perfil">Meu perfil <app-icone nome="seta" /></a>
      </header>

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
  protected readonly perfil = signal<Perfil | null>(null);
  protected readonly nomeProfissao = signal('');
  protected readonly profissaoFalhou = signal(false);
  protected readonly progresso = signal<ProgressoMetas | null>(null);
  protected readonly plano = signal<PreviaPlano | null>(null);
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
    this.observar('plano', inject(ApiCapacitacao).consultarPlano(), (plano) =>
      this.plano.set(plano),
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

  private carregarProfissao(areaId: number, profissaoId: number): void {
    this.catalogo.localizarNomeProfissao(areaId, profissaoId)
      .pipe(takeUntilDestroyed(this.destruicao))
      .subscribe({
        next: (nome) => (nome ? this.nomeProfissao.set(nome) : this.profissaoFalhou.set(true)),
        error: () => this.profissaoFalhou.set(true),
      });
  }
}
