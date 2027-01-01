import { HttpErrorResponse } from '@angular/common/http';
import { Component, DestroyRef, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { finalize, of, switchMap } from 'rxjs';
import { Icone } from '../compartilhado/icone';
import { ApiHistoricoProfissional, ItemCatalogo } from '../perfil/history-api';
import { ApiPerfil } from '../perfil/profile-api';
import { montarBuscasExternas } from './busca-externa';
import { CartaoCurso } from './cartao-curso';
import { EstadoInscricaoCurso } from './estado-inscricao-curso';
import {
  Curso,
  CursoEstudo,
  ApiCapacitacao,
  EstimativaPlano,
  FiltrosCursos,
  ModalidadeVaga,
  Oportunidade,
  PreviaPlano,
  ResumoPlanoEstudos,
  StatusCursoEstudo,
  formatarCargaHoraria,
  formatarDataCivil,
  rotuloCertificado,
  rotuloStatusCursoEstudo,
} from './learning-api';

type OrdenacaoVagas = 'RELEVANCIA' | 'RECENTES' | 'ANTIGAS';

interface CursoRecomendadoUnico {
  id: number;
  title: string;
  institution: string;
  durationMinutes: number | null;
  accessUrl: string;
  certificateType: Curso['certificateType'];
  enrollmentDeadline: string | null;
  enrollmentOpen: boolean;
  skillNames: string[];
}

@Component({
  imports: [ReactiveFormsModule, CartaoCurso, RouterLink],
  styles: `
    .grade-filtros-cursos {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 0.75rem;
    }
    .campo-busca-largo {
      grid-column: 1 / -1;
    }
    .busca-competencia-inline {
      display: grid;
      gap: 0.4rem;
    }
    @media (max-width: 42rem) {
      .grade-filtros-cursos {
        grid-template-columns: minmax(0, 1fr);
      }
      .campo-busca-largo {
        grid-column: auto;
      }
    }
  `,
  template: `
    <header class="cabecalho-pagina">
      <h1>Cursos gratuitos</h1>
      <p>
        Cursos com acesso gratuito. Pesquise por nome, palavra-chave ou tecnologia, filtre por
        competência ou instituição e adicione cursos diretamente ao seu plano de estudos. As
        condições das ofertas externas podem mudar e devem ser confirmadas na instituição de origem.
      </p>
    </header>
    <div class="empilhado">
      <form class="painel" [formGroup]="filtros" (ngSubmit)="filtrar()">
        <div class="grade-filtros-cursos">
          <div class="campo campo-busca-largo">
            <label for="busca-cursos">Buscar por nome do curso, palavra-chave ou tecnologia</label>
            <input
              id="busca-cursos"
              type="search"
              formControlName="busca"
              maxlength="120"
              placeholder="Ex.: Python, Excel, logística, comunicação, lógica…"
            />
          </div>
          <div class="campo">
            <label for="busca-competencia-curso">Filtrar por competência</label>
            <div class="busca-competencia-inline">
              <input
                id="busca-competencia-curso"
                type="search"
                [formControl]="buscaCompetencia"
                maxlength="100"
                placeholder="Pesquisar competência (ex.: SQL, vendas…)"
                (input)="pesquisarCompetencias()"
              />
              <select
                id="filtro-curso"
                aria-label="Selecionar competência"
                formControlName="competencia"
              >
                <option [ngValue]="null">Todas as competências</option>
                @for (item of competencias(); track item.id) {
                  <option [ngValue]="item.id">{{ item.name }}</option>
                }
              </select>
            </div>
          </div>
          <div class="campo">
            <label for="filtro-instituicao">Instituição</label>
            <select id="filtro-instituicao" formControlName="instituicao">
              <option [ngValue]="null">Todas as instituições</option>
              @for (inst of instituicoes(); track inst) {
                <option [ngValue]="inst">{{ inst }}</option>
              }
            </select>
          </div>
          <div class="campo">
            <label for="filtro-certificado">Certificado</label>
            <select id="filtro-certificado" formControlName="certificadoGratuito">
              <option [ngValue]="false">Todos os tipos</option>
              <option [ngValue]="true">Somente certificado gratuito</option>
            </select>
          </div>
          <div class="campo">
            <label for="filtro-disponibilidade">Disponibilidade</label>
            <select id="filtro-disponibilidade" formControlName="somenteAbertos">
              <option [ngValue]="true">Somente inscrições abertas</option>
              <option [ngValue]="false">Todas as ofertas (inclui encerradas)</option>
            </select>
          </div>
        </div>
        <div class="acoes">
          <button type="submit" [disabled]="loading()">Aplicar filtros</button>
          <button class="secundario" type="button" [disabled]="loading()" (click)="limparFiltros()">
            Limpar filtros
          </button>
          @if (maisCompetencias()) {
            <button
              class="secundario"
              type="button"
              [disabled]="carregandoCompetencias()"
              (click)="carregarCompetencias()"
            >
              Carregar mais competências
            </button>
          }
          <a class="link-acao" routerLink="/plano">Ir para meu plano de estudos</a>
        </div>
        @if (carregandoCompetencias()) {
          <p role="status">Carregando competências…</p>
        }
        @if (erroCompetencias()) {
          <p role="alert">{{ erroCompetencias() }}</p>
        }
      </form>
      @if (mensagemPlano()) {
        <p class="aviso sucesso" role="status">
          {{ mensagemPlano() }}
          @if (mostrarLinkPlano()) {
            <a routerLink="/plano">Ver no meu plano</a>
          }
        </p>
      }
      @if (erroPlano()) {
        <p role="alert">{{ erroPlano() }}</p>
      }
      @if (loading()) {
        <p role="status">Carregando cursos…</p>
      }
      @if (error()) {
        <p role="alert">{{ error() }}</p>
      }
      @if (!loading() && !error() && total() !== null) {
        <p class="aviso" role="status">
          @if (total() === 0) {
            Nenhuma oferta encontrada.
          } @else if (filtroAplicado().availableOnly === false) {
            <strong>{{ total() }}</strong>
            {{ total() === 1 ? 'oferta cadastrada' : 'ofertas cadastradas' }} (incluindo encerradas)
            em <strong>{{ instituicoesExibidas() }}</strong>
            {{ instituicoesExibidas() === 1 ? 'instituição' : 'instituições' }}.
          } @else {
            <strong>{{ total() }}</strong>
            {{ total() === 1 ? 'oferta gratuita' : 'ofertas gratuitas' }} em
            <strong>{{ instituicoesExibidas() }}</strong>
            {{ instituicoesExibidas() === 1 ? 'instituição' : 'instituições' }}.
          }
        </p>
      }
      @if (!loading() && !error() && courses().length === 0) {
        <p class="painel">
          {{
            haFiltroAtivo()
              ? 'Nenhum curso gratuito encontrado para os filtros selecionados.'
              : 'Nenhum curso gratuito disponível no momento.'
          }}
        </p>
      }
      <ul class="grade-cards">
        @for (course of courses(); track course.id) {
          <li>
            <app-cartao-curso
              [curso]="course"
              [mostrarAcaoPlano]="true"
              [noPlano]="cursosNoPlano().has(course.id)"
              [statusPlano]="cursosNoPlano().get(course.id) ?? null"
              [salvandoPlano]="adicionandoCursoId() === course.id"
              (adicionarAoPlano)="adicionarAoPlano($event)"
              (removerDoPlano)="removerDoPlano($event)"
            />
          </li>
        }
      </ul>
      <div class="acoes">
        @if (page() > 0) {
          <button
            class="secundario"
            type="button"
            [disabled]="loading()"
            (click)="carregar(page() - 1)"
          >
            Anterior
          </button>
        }
        @if (hasNext()) {
          <button type="button" [disabled]="loading()" (click)="carregar(page() + 1)">
            Próxima
          </button>
        }
      </div>
    </div>
  `,
})
export class PaginaCursos {
  private readonly api = inject(ApiCapacitacao);
  private readonly catalogo = inject(ApiHistoricoProfissional);
  private readonly destruicao = inject(DestroyRef);
  private paginaCompetencias = 0;
  private termoCompetenciaAtual = '';
  protected readonly buscaCompetencia = new FormControl('', { nonNullable: true });
  protected readonly filtros = new FormGroup({
    busca: new FormControl('', { nonNullable: true }),
    competencia: new FormControl<number | null>(null),
    instituicao: new FormControl<string | null>(null),
    certificadoGratuito: new FormControl(false, { nonNullable: true }),
    somenteAbertos: new FormControl(true, { nonNullable: true }),
  });
  protected readonly competencias = signal<ItemCatalogo[]>([]);
  protected readonly instituicoes = signal<string[]>([]);
  protected readonly maisCompetencias = signal(false);
  protected readonly carregandoCompetencias = signal(false);
  protected readonly erroCompetencias = signal('');
  protected readonly cursosNoPlano = signal<Map<number, StatusCursoEstudo>>(new Map());
  protected readonly adicionandoCursoId = signal<number | null>(null);
  protected readonly mensagemPlano = signal('');
  protected readonly mostrarLinkPlano = signal(true);
  protected readonly erroPlano = signal('');
  protected readonly filtroAplicado = signal<FiltrosCursos>({
    skillId: null,
    institution: null,
    freeCertificate: false,
    availableOnly: true,
    query: null,
  });
  protected readonly haFiltroAtivo = computed(() => {
    const f = this.filtroAplicado();
    return Boolean(
      f.skillId || f.institution || f.freeCertificate || f.availableOnly === false || f.query,
    );
  });
  protected readonly courses = signal<Curso[]>([]);
  protected readonly total = signal<number | null>(null);
  protected readonly totalInstituicoesFiltradas = signal<number | null>(null);
  protected readonly instituicoesExibidas = computed(
    () => this.totalInstituicoesFiltradas() ?? this.instituicoes().length,
  );
  protected readonly page = signal(0);
  protected readonly hasNext = signal(false);
  protected readonly loading = signal(false);
  protected readonly error = signal('');

  constructor() {
    this.carregar(0);
    this.carregarCompetencias();
    this.carregarInstituicoes(true);
    this.carregarPlanoEstudos();
  }

  private carregarPlanoEstudos(): void {
    this.api
      .consultarPlanoEstudos()
      .pipe(takeUntilDestroyed(this.destruicao))
      .subscribe({
        next: (resumo) => this.atualizarMapaPlano(resumo),
        error: () => {},
      });
  }

  private atualizarMapaPlano(resumo: ResumoPlanoEstudos): void {
    const mapa = new Map<number, StatusCursoEstudo>();
    for (const c of resumo.courses) {
      mapa.set(c.courseId, c.status);
    }
    this.cursosNoPlano.set(mapa);
  }

  protected adicionarAoPlano(curso: Curso): void {
    if (this.adicionandoCursoId() !== null) return;
    this.adicionandoCursoId.set(curso.id);
    this.mensagemPlano.set('');
    this.erroPlano.set('');
    this.api
      .adicionarCursoPlanoEstudos(curso.id)
      .pipe(
        takeUntilDestroyed(this.destruicao),
        finalize(() => this.adicionandoCursoId.set(null)),
      )
      .subscribe({
        next: (resumo) => {
          this.atualizarMapaPlano(resumo);
          this.mostrarLinkPlano.set(true);
          this.mensagemPlano.set(`"${curso.title}" foi adicionado ao seu plano de estudos.`);
        },
        error: (erro: HttpErrorResponse) => {
          this.erroPlano.set(
            erro.error?.detail ?? 'Não foi possível adicionar o curso ao seu plano de estudos.',
          );
        },
      });
  }

  protected removerDoPlano(curso: Curso): void {
    if (this.adicionandoCursoId() !== null) return;
    this.adicionandoCursoId.set(curso.id);
    this.mensagemPlano.set('');
    this.erroPlano.set('');
    this.api
      .removerCursoPlanoEstudos(curso.id)
      .pipe(
        takeUntilDestroyed(this.destruicao),
        finalize(() => this.adicionandoCursoId.set(null)),
      )
      .subscribe({
        next: (resumo) => {
          this.atualizarMapaPlano(resumo);
          this.mostrarLinkPlano.set(false);
          this.mensagemPlano.set(`"${curso.title}" foi removido do seu plano de estudos.`);
        },
        error: (erro: HttpErrorResponse) => {
          this.erroPlano.set(
            erro.error?.detail ?? 'Não foi possível remover o curso do seu plano de estudos.',
          );
        },
      });
  }

  protected pesquisarCompetencias(): void {
    this.termoCompetenciaAtual = this.buscaCompetencia.value.trim();
    this.paginaCompetencias = 0;
    this.competencias.set([]);
    this.carregarCompetencias();
  }

  private carregarInstituicoes(somenteAbertos: boolean): void {
    this.api
      .listarInstituicoes(somenteAbertos)
      .pipe(takeUntilDestroyed(this.destruicao))
      .subscribe({
        next: ({ items }) => {
          this.instituicoes.set(items);
          const selecionada = this.filtros.controls.instituicao.value;
          if (selecionada && !items.includes(selecionada)) {
            this.filtros.controls.instituicao.setValue(null);
          }
        },
        error: () => {},
      });
  }

  protected carregarCompetencias(): void {
    this.carregandoCompetencias.set(true);
    this.erroCompetencias.set('');
    this.catalogo
      .listarCompetenciasCatalogo(this.paginaCompetencias, this.termoCompetenciaAtual)
      .pipe(
        takeUntilDestroyed(this.destruicao),
        finalize(() => this.carregandoCompetencias.set(false)),
      )
      .subscribe({
        next: ({ items, hasNext }) => {
          this.competencias.update((anteriores) => [...anteriores, ...items]);
          this.maisCompetencias.set(hasNext);
          this.paginaCompetencias++;
        },
        error: () =>
          this.erroCompetencias.set('Não foi possível carregar as competências para o filtro.'),
      });
  }

  protected filtrar(): void {
    const somenteAbertos = this.filtros.controls.somenteAbertos.value;
    if (somenteAbertos !== (this.filtroAplicado().availableOnly !== false)) {
      this.carregarInstituicoes(somenteAbertos);
    }
    const termo = this.filtros.controls.busca.value.trim();
    this.carregar(0, {
      skillId: this.filtros.controls.competencia.value,
      institution: this.filtros.controls.instituicao.value,
      freeCertificate: this.filtros.controls.certificadoGratuito.value,
      availableOnly: somenteAbertos,
      query: termo || null,
    });
  }

  protected limparFiltros(): void {
    const mudouDisponibilidade = this.filtroAplicado().availableOnly === false;
    this.filtros.reset({
      busca: '',
      competencia: null,
      instituicao: null,
      certificadoGratuito: false,
      somenteAbertos: true,
    });
    if (this.buscaCompetencia.value) {
      this.buscaCompetencia.reset('');
      this.pesquisarCompetencias();
    }
    if (mudouDisponibilidade) {
      this.carregarInstituicoes(true);
    }
    this.carregar(0, {
      skillId: null,
      institution: null,
      freeCertificate: false,
      availableOnly: true,
      query: null,
    });
  }

  protected carregar(page: number, filtros = this.filtroAplicado()): void {
    if (this.loading()) return;
    this.error.set('');
    this.loading.set(true);
    this.api
      .listarCursos(page, filtros)
      .pipe(
        takeUntilDestroyed(this.destruicao),
        finalize(() => this.loading.set(false)),
      )
      .subscribe({
        next: ({ items, hasNext, total, institutionCount }) => {
          this.courses.set(items);
          this.total.set(total ?? items.length);
          this.totalInstituicoesFiltradas.set(institutionCount ?? null);
          this.hasNext.set(hasNext);
          this.page.set(page);
          this.filtroAplicado.set(filtros);
        },
        error: () => this.error.set('Não foi possível carregar os cursos.'),
      });
  }
}

@Component({
  imports: [RouterLink, ReactiveFormsModule, EstadoInscricaoCurso],
  styles: `
    .resumo-plano {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: var(--esp-3);
      align-items: stretch;
    }
    .resumo-plano > .painel {
      display: flex;
      flex-direction: column;
    }
    .resumo-plano .rodape-card {
      margin-top: auto;
      padding-top: 0.6rem;
    }
    .indicadores-estudos {
      display: grid;
      grid-template-columns: repeat(4, minmax(0, 1fr));
      gap: var(--esp-2);
      margin: 0.75rem 0;
    }
    .indicador-estudo {
      background: var(--fundo);
      border: 1px solid var(--borda);
      border-radius: var(--raio-p);
      padding: 0.75rem 0.9rem;
      display: grid;
      gap: 0.15rem;
    }
    .indicador-estudo strong {
      font-size: 1.45rem;
      color: var(--roxo);
      line-height: 1.1;
    }
    .indicador-estudo.concluido strong {
      color: var(--verde);
    }
    .indicador-estudo span {
      font-size: 0.85rem;
      color: var(--suave);
    }
    .lista-cursos-salvos {
      list-style: none;
      padding: 0;
      margin: 0.85rem 0 0;
      display: grid;
      gap: 0.85rem;
    }
    .card-curso-salvo {
      background: var(--fundo);
      border: 1px solid var(--borda);
      border-radius: var(--raio-p);
      padding: 0.95rem 1.05rem;
      display: grid;
      gap: 0.65rem;
    }
    .card-curso-salvo.concluido {
      border-color: var(--verde-borda);
    }
    .topo-curso-salvo {
      display: flex;
      flex-wrap: wrap;
      justify-content: space-between;
      align-items: flex-start;
      gap: 0.6rem;
    }
    .controles-curso-salvo {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 0.65rem;
    }
    .controles-curso-salvo select {
      width: auto;
      min-width: 11rem;
      min-height: 2.35rem;
      padding: 0.35rem 0.65rem;
      font-size: 0.9rem;
    }
    .convite-curriculo {
      background: var(--lilas);
      border: 1px solid var(--violeta);
      border-radius: var(--raio-p);
      padding: 0.95rem 1.05rem;
      display: grid;
      gap: 0.7rem;
    }
    .grade-curriculo-curso {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 0.65rem;
    }
    .barra-salvar-plano {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 0.75rem;
      margin-top: 0.85rem;
      padding-top: 0.85rem;
      border-top: 1px solid var(--borda);
    }
    .lista-competencias-plano {
      list-style: none;
      padding: 0;
      margin: 0.75rem 0 0;
      display: grid;
      gap: 1.15rem;
    }
    .item-competencia {
      padding-bottom: 1.15rem;
      border-bottom: 1px solid var(--borda);
      display: grid;
      gap: 0.65rem;
    }
    .item-competencia:last-child {
      padding-bottom: 0;
      border-bottom: 0;
    }
    .item-competencia h3 {
      margin: 0;
      font-size: 1.05rem;
      color: var(--roxo);
    }
    .lista-cursos-competencia {
      list-style: none;
      padding: 0;
      margin: 0;
      display: grid;
      gap: 0.55rem;
    }
    .curso-plano {
      background: var(--fundo);
      border: 1px solid var(--borda);
      border-radius: var(--raio-p);
      padding: 0.8rem 0.95rem;
      display: flex;
      align-items: flex-start;
      gap: 0.75rem;
      transition: border-color 150ms ease;
    }
    .curso-plano:has(input:checked) {
      border-color: var(--roxo);
      background: var(--lilas);
    }
    .curso-plano-corpo {
      min-width: 0;
      flex: 1;
      display: grid;
      gap: 0.45rem;
    }
    .curso-plano-check {
      margin-top: 0.2rem;
      cursor: pointer;
    }
    .etiquetas-curso {
      display: flex;
      flex-wrap: wrap;
      gap: 0.4rem;
      align-items: center;
    }
    .lista-confirmadas {
      list-style: none;
      padding: 0;
      margin: 0.5rem 0 0;
      display: flex;
      flex-wrap: wrap;
      gap: 0.5rem;
    }
    .aviso-sem-curso {
      margin: 0;
      color: var(--suave);
      font-size: 0.95rem;
      padding: 0.65rem 0.85rem;
      background: var(--fundo);
      border-radius: var(--raio-p);
    }
    @media (max-width: 48rem) {
      .resumo-plano,
      .grade-curriculo-curso {
        grid-template-columns: minmax(0, 1fr);
      }
      .indicadores-estudos {
        grid-template-columns: repeat(2, minmax(0, 1fr));
      }
    }
  `,
  template: `
    <header class="cabecalho-pagina">
      <h1>Meu plano de desenvolvimento</h1>
      <p>
        Monte e salve seu plano de estudos selecionando os cursos gratuitos abaixo ou pelo catálogo,
        acompanhe o andamento de cada curso e gerencie suas metas. Concluir um curso não conclui
        metas nem altera suas competências automaticamente — você mantém controle total.
      </p>
    </header>

    <div class="empilhado">
      <section class="painel" aria-labelledby="titulo-meus-cursos">
        <div class="cabecalho-linha">
          <div>
            <h2 id="titulo-meus-cursos">Meus cursos selecionados</h2>
            <p class="texto-suave">
              Cursos salvos no seu planejamento (incluindo os adicionados em Cursos gratuitos). Cada
              curso é contabilizado uma única vez, mesmo quando atende a mais de uma competência.
            </p>
          </div>
          <a class="link-acao" routerLink="/cursos">Explorar Cursos gratuitos</a>
        </div>

        @if (mensagemEstudos()) {
          <p class="aviso sucesso" role="status">{{ mensagemEstudos() }}</p>
        }
        @if (erroEstudos()) {
          <p role="alert">{{ erroEstudos() }}</p>
        }

        @if (planoEstudos(); as estudos) {
          @if (estudos.summary.totalCourses === 0) {
            <p class="aviso-sem-curso">
              Você ainda não salvou cursos no seu plano de estudos. Marque os cursos desejados na
              seção abaixo e clique em <strong>Salvar meu plano de estudos</strong>, ou adicione
              cursos diretamente em <a routerLink="/cursos">Cursos gratuitos</a>.
            </p>
          } @else {
            <div class="indicadores-estudos">
              <div class="indicador-estudo">
                <strong>{{ estudos.summary.totalCourses }}</strong>
                <span>Cursos selecionados</span>
              </div>
              <div class="indicador-estudo">
                <strong>{{ estudos.summary.notStartedCount }}</strong>
                <span>Não iniciados</span>
              </div>
              <div class="indicador-estudo">
                <strong>{{ estudos.summary.inProgressCount }}</strong>
                <span>Em andamento</span>
              </div>
              <div class="indicador-estudo concluido">
                <strong>{{ estudos.summary.completedCount }}</strong>
                <span>Concluídos ({{ estudos.summary.completionPercent }}%)</span>
              </div>
            </div>

            <div class="cabecalho-linha">
              <label for="progresso-cursos-plano">Progresso dos cursos</label>
              <strong>{{ estudos.summary.completionPercent }}%</strong>
            </div>
            <progress
              id="progresso-cursos-plano"
              [value]="estudos.summary.completionPercent"
              max="100"
            ></progress>

            <p class="texto-suave" style="margin-top: 0.65rem">
              Carga horária total:
              <strong>{{ formatarCargaHoraria(estudos.summary.totalMinutes) }}</strong> · Concluídos:
              <strong>{{ formatarCargaHoraria(estudos.summary.completedMinutes) }}</strong> ·
              Restante estimada:
              <strong>{{ formatarCargaHoraria(estudos.summary.remainingMinutes) }}</strong>
              @if (estudos.summary.estimatedRemainingWeeks !== null) {
                · Estimativa restante:
                <strong>{{ estudos.summary.estimatedRemainingWeeks }} semana(s)</strong>
              } @else if (estudos.summary.weeklyLearningHours === null) {
                · <a routerLink="/perfil">Informe horas semanais no perfil</a> para estimar semanas.
              }
            </p>
            @if (estudos.summary.remainingDurationIncomplete) {
              <p class="texto-suave">
                Algum curso ainda não concluído não informa a carga horária oficial; a estimativa
                considera apenas as durações conhecidas.
              </p>
            }

            <ul class="lista-cursos-salvos" aria-label="Cursos salvos no plano de estudos">
              @for (curso of estudos.courses; track curso.courseId) {
                <li class="card-curso-salvo" [class.concluido]="curso.status === 'CONCLUIDO'">
                  <div class="topo-curso-salvo">
                    <div>
                      <a [href]="curso.accessUrl" target="_blank" rel="noopener noreferrer"
                        ><strong>{{ curso.title }}</strong></a
                      >
                      · <span class="texto-suave">{{ curso.institution }}</span>
                      <div class="etiquetas-curso" style="margin-top: 0.35rem">
                        <span
                          class="rotulo"
                          [class.sucesso]="curso.status === 'CONCLUIDO'"
                          [class.alerta]="curso.status === 'EM_ANDAMENTO'"
                        >
                          {{ rotuloStatusCursoEstudo(curso.status) }}
                        </span>
                        <span class="rotulo">{{
                          formatarCargaHoraria(curso.durationMinutes)
                        }}</span>
                        <span
                          class="rotulo"
                          [class.sucesso]="curso.certificateType === 'GRATUITO'"
                        >
                          {{ rotuloCertificado(curso.certificateType) }}
                        </span>
                        <app-estado-inscricao-curso
                          [dataLimite]="curso.enrollmentDeadline"
                          [aberta]="curso.enrollmentOpen"
                        />
                        @if (curso.addedToResume) {
                          <span class="rotulo sucesso">No meu currículo</span>
                        }
                      </div>
                    </div>
                  </div>

                  @if (curso.enrollmentOpen === false) {
                    <p class="texto-suave" style="margin: 0">
                      Inscrições encerradas na instituição de origem. Seu curso permanece preservado
                      no histórico e você pode continuar acompanhando o andamento normalmente.
                    </p>
                  }

                  @if (confirmandoRemocaoId() === curso.courseId) {
                    <div class="aviso-sem-curso" role="region" aria-label="Confirmar remoção de curso">
                      <p style="margin: 0 0 0.5rem">
                        Este curso já possui progresso registrado ({{
                          rotuloStatusCursoEstudo(curso.status)
                        }}). Deseja removê-lo do seu plano de estudos?
                      </p>
                      <div class="acoes">
                        <button
                          type="button"
                          class="perigo"
                          [disabled]="salvandoEstudos()"
                          (click)="confirmarRemocaoCurso(curso.courseId)"
                        >
                          Confirmar remoção
                        </button>
                        <button
                          type="button"
                          class="secundario"
                          [disabled]="salvandoEstudos()"
                          (click)="confirmandoRemocaoId.set(null)"
                        >
                          Cancelar
                        </button>
                      </div>
                    </div>
                  } @else {
                    <div class="controles-curso-salvo">
                      <label [for]="'status-curso-' + curso.courseId">Status:</label>
                      <select
                        [id]="'status-curso-' + curso.courseId"
                        [value]="curso.status"
                        [disabled]="salvandoEstudos()"
                        (change)="alterarStatusCurso(curso, $any($event.target).value)"
                      >
                        <option value="NAO_INICIADO">Não iniciado</option>
                        <option value="EM_ANDAMENTO">Em andamento</option>
                        <option value="CONCLUIDO">Concluído</option>
                      </select>
                      @if (curso.status === 'CONCLUIDO' && !curso.addedToResume) {
                        <button
                          type="button"
                          class="secundario"
                          [disabled]="salvandoEstudos()"
                          (click)="abrirFormularioCurriculo(curso)"
                        >
                          Adicionar ao meu currículo
                        </button>
                      }
                      <button
                        type="button"
                        class="secundario"
                        [disabled]="salvandoEstudos()"
                        (click)="solicitarRemocaoCurso(curso)"
                      >
                        Remover do plano
                      </button>
                    </div>
                  }

                  @if (conviteCurriculoCursoId() === curso.courseId && !curso.addedToResume) {
                    <div
                      class="convite-curriculo"
                      role="region"
                      aria-label="Adicionar curso concluído ao currículo"
                    >
                      @if (!editandoCurriculoCurso()) {
                        <p style="margin: 0">
                          <strong
                            >Parabéns! Você concluiu este curso. Deseja adicioná-lo ao seu
                            currículo?</strong
                          >
                        </p>
                        <p class="texto-suave" style="margin: 0">
                          Você poderá revisar todos os dados antes da inclusão. Nenhum certificado ou
                          link de credencial será inventado automaticamente.
                        </p>
                        <div class="acoes">
                          <button type="button" (click)="abrirFormularioCurriculo(curso)">
                            Adicionar ao meu currículo
                          </button>
                          <button
                            type="button"
                            class="secundario"
                            (click)="dispensarConviteCurriculo()"
                          >
                            Agora não
                          </button>
                        </div>
                      } @else {
                        <form [formGroup]="formCurriculoCurso" (ngSubmit)="confirmarInclusaoCurriculo(curso)">
                          <p style="margin: 0 0 0.5rem">
                            <strong>Revisar curso antes de incluir no Meu currículo</strong>
                          </p>
                          <div class="grade-curriculo-curso">
                            <div class="campo">
                              <label [for]="'cur-nome-' + curso.courseId">Nome do curso</label>
                              <input
                                [id]="'cur-nome-' + curso.courseId"
                                formControlName="name"
                                maxlength="180"
                                required
                              />
                            </div>
                            <div class="campo">
                              <label [for]="'cur-inst-' + curso.courseId">Instituição</label>
                              <input
                                [id]="'cur-inst-' + curso.courseId"
                                formControlName="institution"
                                maxlength="150"
                              />
                            </div>
                            <div class="campo">
                              <label [for]="'cur-horas-' + curso.courseId"
                                >Carga horária em horas (opcional)</label
                              >
                              <input
                                [id]="'cur-horas-' + curso.courseId"
                                type="number"
                                min="1"
                                max="10000"
                                formControlName="workloadHours"
                              />
                            </div>
                            <div class="campo">
                              <label [for]="'cur-data-' + curso.courseId"
                                >Data de conclusão (opcional)</label
                              >
                              <input
                                [id]="'cur-data-' + curso.courseId"
                                type="date"
                                formControlName="completedOn"
                              />
                            </div>
                          </div>
                          @if (erroCurriculoCurso()) {
                            <p role="alert">{{ erroCurriculoCurso() }}</p>
                          }
                          <div class="acoes" style="margin-top: 0.65rem">
                            <button type="submit" [disabled]="salvandoCurriculoCurso()">
                              {{
                                salvandoCurriculoCurso()
                                  ? 'Adicionando…'
                                  : 'Confirmar inclusão no currículo'
                              }}
                            </button>
                            <button
                              type="button"
                              class="secundario"
                              [disabled]="salvandoCurriculoCurso()"
                              (click)="dispensarConviteCurriculo()"
                            >
                              Agora não
                            </button>
                          </div>
                        </form>
                      }
                    </div>
                  }
                </li>
              }
            </ul>
          }
        } @else if (carregandoEstudos()) {
          <p role="status">Carregando seus cursos selecionados…</p>
        }
      </section>

      @if (preview(); as plan) {
        <div class="resumo-plano">
          <section class="painel">
            <h2>Objetivo profissional</h2>
            <p class="rotulo">{{ plan.target.name }}</p>
            @if (plan.target.weeklyLearningHours === null) {
              <p class="texto-suave">Disponibilidade semanal ainda não informada.</p>
            } @else {
              <p>
                Disponibilidade semanal: <strong>{{ plan.target.weeklyLearningHours }} h</strong>
              </p>
            }
            <p class="rodape-card">
              <a routerLink="/perfil">Ajustar objetivo ou horas no perfil</a>
            </p>
          </section>
          <section class="painel">
            <h2>Estimativa da seleção atual</h2>
            <p class="texto-suave">
              A estimativa considera apenas os cursos selecionados abaixo com carga horária
              conhecida. Clique em <strong>Salvar meu plano de estudos</strong> para preservar sua
              seleção.
            </p>
            @if (!plan.courses.length) {
              <p>
                Ainda não existem cursos gratuitos associados para estimar o tempo de estudo. Suas
                competências e metas continuam disponíveis normalmente.
              </p>
            } @else if (selecionados().size === 0) {
              <p>Marque cursos abaixo para montar seu plano de estudos e estimar a duração.</p>
            } @else if (estimativa(); as resultado) {
              @if (resultado.totalMinutes === null) {
                <p role="status">
                  Algum curso selecionado não informa a carga horária; não é possível estimar o
                  total.
                </p>
              } @else {
                <p class="aviso sucesso" role="status">
                  Carga horária total: {{ formatarCargaHoraria(resultado.totalMinutes) }}.
                  @if (resultado.estimatedWeeks !== null) {
                    Estimativa: {{ resultado.estimatedWeeks }} semana(s).
                  }
                </p>
                @if (resultado.estimatedWeeks === null) {
                  <p>Informe sua disponibilidade semanal no perfil para estimar as semanas.</p>
                }
              }
            }
            @if (erroEstimativa()) {
              <p role="alert">{{ erroEstimativa() }}</p>
            }
          </section>
        </div>

        <section class="painel">
          <h2>Metas do plano</h2>
          @if (plan.goals.length === 0) {
            <p class="texto-suave">Nenhuma meta associada à profissão desejada.</p>
            <div class="acoes">
              @if (plan.missingSkills.length) {
                <button type="button" [disabled]="gerando()" (click)="gerarMetas()">
                  Criar metas das competências a desenvolver
                </button>
              }
              <a class="link-acao" routerLink="/metas">Acompanhar metas profissionais</a>
            </div>
            @if (erroGeracao()) {
              <p role="alert">{{ erroGeracao() }}</p>
            }
          } @else {
            <ul class="lista-simples">
              @for (goal of plan.goals; track goal.id) {
                <li class="linha-lista">
                  <span>{{ goal.title }}</span>
                  @if (goal.completedAt) {
                    <span class="rotulo sucesso">Concluída</span>
                  } @else {
                    <span class="rotulo">Pendente</span>
                  }
                </li>
              }
            </ul>
            <p style="margin-top: 0.85rem">
              <a class="link-acao" routerLink="/metas">Acompanhar metas profissionais</a>
            </p>
          }
        </section>

        <section class="painel">
          <h2>Competências já informadas para essa profissão</h2>
          @if (plan.existingSkills.length === 0) {
            <p class="texto-suave">Nenhuma competência correspondente informada.</p>
          } @else {
            <ul class="lista-confirmadas">
              @for (skill of plan.existingSkills; track skill.id) {
                <li class="rotulo sucesso">{{ skill.name }}</li>
              }
            </ul>
          }
        </section>

        <section class="painel">
          <div class="cabecalho-linha">
            <div>
              <h2>Competências a desenvolver</h2>
              <p class="texto-suave">
                Cada curso recomendado aparece uma única vez abaixo, indicando todas as competências
                que ele atende. Marque os cursos desejados e salve seu plano de estudos.
              </p>
            </div>
            @if (cursosRecomendadosUnicos().length > 0) {
              <button
                type="button"
                [disabled]="salvandoEstudos()"
                (click)="salvarPlanoEstudos()"
              >
                {{ salvandoEstudos() ? 'Salvando…' : 'Salvar meu plano de estudos' }}
              </button>
            }
          </div>
          @if (plan.missingSkills.length === 0) {
            <p>Todas as competências do catálogo para essa profissão foram informadas.</p>
          } @else {
            <ul class="lista-confirmadas" aria-label="Competências pendentes da profissão">
              @for (skill of plan.missingSkills; track skill.id) {
                <li class="rotulo">{{ skill.name }}</li>
              }
            </ul>

            @if (competenciasSemCursosAbertos().length > 0) {
              <div class="empilhado" style="margin-top: 0.85rem">
                @for (skill of competenciasSemCursosAbertos(); track skill.id) {
                  <p class="aviso-sem-curso">
                    <strong>{{ skill.name }}:</strong>
                    @if (plan.skillsWithExpiredOffers?.includes(skill.id)) {
                      As ofertas gratuitas cadastradas anteriormente para esta competência estão com
                      inscrições encerradas no momento. Sua meta continua preservada.
                    } @else {
                      Ainda não existem cursos gratuitos disponíveis para esta competência. Você
                      ainda pode gerar e acompanhar a meta correspondente.
                    }
                  </p>
                }
              </div>
            }

            @if (competenciasComOfertaEncerradaEAlternativa().length > 0) {
              <p class="aviso-sem-curso" style="margin-top: 0.85rem">
                Alguma oferta anterior para
                <strong>{{ competenciasComOfertaEncerradaEAlternativa().join(', ') }}</strong>
                encerrou inscrições. Confira abaixo as alternativas gratuitas atualmente abertas.
              </p>
            }

            @if (cursosRecomendadosUnicos().length > 0) {
              <h3 style="margin: 1rem 0 0.5rem; font-size: 1.05rem; color: var(--roxo)">
                Cursos gratuitos recomendados ({{ cursosRecomendadosUnicos().length }})
              </h3>
              <ul class="lista-cursos-competencia" aria-label="Cursos gratuitos recomendados">
                @for (course of cursosRecomendadosUnicos(); track course.id) {
                  <li class="curso-plano">
                    <input
                      class="curso-plano-check"
                      type="checkbox"
                      [attr.aria-label]="'Selecionar ' + course.title + ' para o plano de estudos'"
                      [checked]="selecionados().has(course.id)"
                      [disabled]="course.enrollmentOpen === false && !selecionados().has(course.id)"
                      (change)="alternarCurso(course.id)"
                    />
                    <div class="curso-plano-corpo">
                      <div>
                        <a [href]="course.accessUrl" target="_blank" rel="noopener noreferrer"
                          ><strong>{{ course.title }}</strong></a
                        >
                        · <span class="texto-suave">{{ course.institution }}</span>
                      </div>
                      <div class="etiquetas-curso">
                        <span class="rotulo sucesso">Curso gratuito</span>
                        <span class="rotulo">{{
                          formatarCargaHoraria(course.durationMinutes)
                        }}</span>
                        <span
                          class="rotulo"
                          [class.sucesso]="course.certificateType === 'GRATUITO'"
                        >
                          {{ rotuloCertificado(course.certificateType) }}
                        </span>
                        <app-estado-inscricao-curso
                          [dataLimite]="course.enrollmentDeadline"
                          [aberta]="course.enrollmentOpen"
                        />
                        @if (statusSalvoDoCurso(course.id); as statusSalvo) {
                          <span class="rotulo sucesso">
                            No meu plano · {{ rotuloStatusCursoEstudo(statusSalvo) }}
                          </span>
                        }
                      </div>
                      <div class="etiquetas-curso" aria-label="Competências atendidas por este curso">
                        <span class="texto-suave">Competências atendidas:</span>
                        @for (comp of course.skillNames; track comp) {
                          <span class="rotulo">{{ comp }}</span>
                        }
                      </div>
                    </div>
                  </li>
                }
              </ul>
            }

            @if (cursosRecomendadosUnicos().length > 0) {
              <div class="barra-salvar-plano">
                <span class="texto-suave">
                  {{ selecionados().size }} curso(s) marcado(s) na prévia.
                </span>
                <button
                  type="button"
                  [disabled]="salvandoEstudos()"
                  (click)="salvarPlanoEstudos()"
                >
                  {{ salvandoEstudos() ? 'Salvando…' : 'Salvar meu plano de estudos' }}
                </button>
              </div>
            }
          }
        </section>
      } @else if (error()) {
        <section class="painel">
          <p [attr.role]="indisponivel() ? null : 'alert'">{{ error() }}</p>
          <p><a routerLink="/perfil">Abrir perfil</a></p>
        </section>
      } @else {
        <p role="status">Carregando a prévia do plano…</p>
      }
    </div>
  `,
})
export class PaginaPlano {
  protected readonly rotuloCertificado = rotuloCertificado;
  protected readonly rotuloStatusCursoEstudo = rotuloStatusCursoEstudo;
  protected readonly formatarCargaHoraria = formatarCargaHoraria;
  protected readonly preview = signal<PreviaPlano | null>(null);
  protected readonly planoEstudos = signal<ResumoPlanoEstudos | null>(null);
  protected readonly carregandoEstudos = signal(false);
  protected readonly salvandoEstudos = signal(false);
  protected readonly mensagemEstudos = signal('');
  protected readonly erroEstudos = signal('');
  protected readonly confirmandoRemocaoId = signal<number | null>(null);
  protected readonly conviteCurriculoCursoId = signal<number | null>(null);
  protected readonly editandoCurriculoCurso = signal(false);
  protected readonly salvandoCurriculoCurso = signal(false);
  protected readonly erroCurriculoCurso = signal('');
  protected readonly error = signal('');
  protected readonly indisponivel = signal(false);
  protected readonly selecionados = signal(new Set<number>());
  protected readonly estimativa = signal<EstimativaPlano | null>(null);
  protected readonly erroEstimativa = signal('');
  protected readonly gerando = signal(false);
  protected readonly erroGeracao = signal('');
  protected readonly formCurriculoCurso = new FormGroup({
    name: new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.maxLength(180)] }),
    institution: new FormControl('', { nonNullable: true, validators: [Validators.maxLength(150)] }),
    workloadHours: new FormControl<number | null>(null),
    completedOn: new FormControl('', { nonNullable: true }),
  });
  private readonly api = inject(ApiCapacitacao);
  private readonly destruicao = inject(DestroyRef);

  constructor() {
    this.api
      .consultarPlano()
      .pipe(takeUntilDestroyed(this.destruicao))
      .subscribe({
        next: (plan) => {
          this.preview.set(plan);
          this.sincronizarMarcacoesDaPrevia();
        },
        error: (error: HttpErrorResponse) => {
          this.indisponivel.set(error.status === 409);
          this.error.set(error.error?.detail ?? 'Não foi possível carregar o plano.');
        },
      });

    this.carregarPlanoEstudos();
  }

  private carregarPlanoEstudos(): void {
    this.carregandoEstudos.set(true);
    this.api
      .consultarPlanoEstudos()
      .pipe(
        takeUntilDestroyed(this.destruicao),
        finalize(() => this.carregandoEstudos.set(false)),
      )
      .subscribe({
        next: (resumo) => {
          this.planoEstudos.set(resumo);
          this.sincronizarMarcacoesDaPrevia();
        },
        error: () => this.erroEstudos.set('Não foi possível carregar os cursos selecionados.'),
      });
  }

  private sincronizarMarcacoesDaPrevia(): void {
    const plan = this.preview();
    const estudos = this.planoEstudos();
    if (!plan || !estudos) return;
    const idsPrevia = new Set(plan.courses.map((c) => c.id));
    const marcados = new Set<number>();
    for (const c of estudos.courses) {
      if (idsPrevia.has(c.courseId)) {
        marcados.add(c.courseId);
      }
    }
    this.selecionados.set(marcados);
    if (marcados.size > 0) {
      this.recalcularEstimativa([...marcados]);
    } else {
      this.estimativa.set(null);
    }
  }

  protected alternarCurso(id: number): void {
    this.mensagemEstudos.set('');
    this.erroEstudos.set('');
    this.selecionados.update((anteriores) => {
      const proximos = new Set(anteriores);
      if (!proximos.delete(id)) proximos.add(id);
      return proximos;
    });
    this.estimativa.set(null);
    this.erroEstimativa.set('');
    const ids = [...this.selecionados()];
    if (ids.length === 0) return;
    this.recalcularEstimativa(ids);
  }

  private recalcularEstimativa(ids: number[]): void {
    this.api
      .estimarPlano(ids)
      .pipe(takeUntilDestroyed(this.destruicao))
      .subscribe({
        next: (resultado) => {
          if (
            ids.length === this.selecionados().size &&
            ids.every((i) => this.selecionados().has(i))
          ) {
            this.estimativa.set(resultado);
          }
        },
        error: () => this.erroEstimativa.set('Não foi possível estimar o tempo de estudo.'),
      });
  }

  protected salvarPlanoEstudos(): void {
    if (this.salvandoEstudos()) return;
    this.salvandoEstudos.set(true);
    this.mensagemEstudos.set('');
    this.erroEstudos.set('');

    // Preserva cursos adicionados pelo catalogo /cursos fora da previa da profissao atual
    const idsPrevia = new Set((this.preview()?.courses ?? []).map((c) => c.id));
    const preservadosForaDaPrevia = (this.planoEstudos()?.courses ?? [])
      .map((c) => c.courseId)
      .filter((id) => !idsPrevia.has(id));
    const idsFinais = [...new Set([...preservadosForaDaPrevia, ...this.selecionados()])];

    this.api
      .salvarPlanoEstudos(idsFinais)
      .pipe(
        takeUntilDestroyed(this.destruicao),
        finalize(() => this.salvandoEstudos.set(false)),
      )
      .subscribe({
        next: (resumo) => {
          this.planoEstudos.set(resumo);
          this.sincronizarMarcacoesDaPrevia();
          this.mensagemEstudos.set('Plano de estudos salvo com sucesso.');
        },
        error: (erro: HttpErrorResponse) => {
          this.erroEstudos.set(
            erro.error?.detail ?? 'Não foi possível salvar seu plano de estudos.',
          );
        },
      });
  }

  protected alterarStatusCurso(curso: CursoEstudo, novoStatus: StatusCursoEstudo): void {
    if (this.salvandoEstudos() || curso.status === novoStatus) return;
    this.salvandoEstudos.set(true);
    this.mensagemEstudos.set('');
    this.erroEstudos.set('');
    this.api
      .atualizarStatusCursoEstudo(curso.courseId, novoStatus)
      .pipe(
        takeUntilDestroyed(this.destruicao),
        finalize(() => this.salvandoEstudos.set(false)),
      )
      .subscribe({
        next: (resumo) => {
          this.planoEstudos.set(resumo);
          this.mensagemEstudos.set(
            `Status de "${curso.title}" atualizado para ${rotuloStatusCursoEstudo(novoStatus)}.`,
          );
          if (novoStatus === 'CONCLUIDO' && !curso.addedToResume) {
            this.conviteCurriculoCursoId.set(curso.courseId);
            this.editandoCurriculoCurso.set(false);
            this.erroCurriculoCurso.set('');
          } else if (this.conviteCurriculoCursoId() === curso.courseId) {
            this.dispensarConviteCurriculo();
          }
        },
        error: (erro: HttpErrorResponse) => {
          this.erroEstudos.set(
            erro.error?.detail ?? 'Não foi possível atualizar o status do curso.',
          );
        },
      });
  }

  protected solicitarRemocaoCurso(curso: CursoEstudo): void {
    if (this.salvandoEstudos()) return;
    this.mensagemEstudos.set('');
    this.erroEstudos.set('');
    if (curso.status !== 'NAO_INICIADO') {
      this.confirmandoRemocaoId.set(curso.courseId);
      return;
    }
    this.confirmarRemocaoCurso(curso.courseId);
  }

  protected confirmarRemocaoCurso(courseId: number): void {
    if (this.salvandoEstudos()) return;
    this.salvandoEstudos.set(true);
    this.mensagemEstudos.set('');
    this.erroEstudos.set('');
    this.api
      .removerCursoPlanoEstudos(courseId)
      .pipe(
        takeUntilDestroyed(this.destruicao),
        finalize(() => this.salvandoEstudos.set(false)),
      )
      .subscribe({
        next: (resumo) => {
          this.confirmandoRemocaoId.set(null);
          if (this.conviteCurriculoCursoId() === courseId) {
            this.dispensarConviteCurriculo();
          }
          this.planoEstudos.set(resumo);
          this.sincronizarMarcacoesDaPrevia();
          this.mensagemEstudos.set('Curso removido do seu plano de estudos.');
        },
        error: (erro: HttpErrorResponse) => {
          this.erroEstudos.set(erro.error?.detail ?? 'Não foi possível remover o curso do plano.');
        },
      });
  }

  protected abrirFormularioCurriculo(curso: CursoEstudo): void {
    this.conviteCurriculoCursoId.set(curso.courseId);
    this.editandoCurriculoCurso.set(true);
    this.erroCurriculoCurso.set('');
    const horas =
      curso.durationMinutes != null && curso.durationMinutes >= 60
        ? Math.round(curso.durationMinutes / 60)
        : null;
    const hojeIso = new Date().toISOString().slice(0, 10);
    this.formCurriculoCurso.setValue({
      name: curso.title,
      institution: curso.institution,
      workloadHours: horas,
      completedOn: curso.completedAt ? curso.completedAt.slice(0, 10) : hojeIso,
    });
  }

  protected dispensarConviteCurriculo(): void {
    this.conviteCurriculoCursoId.set(null);
    this.editandoCurriculoCurso.set(false);
    this.erroCurriculoCurso.set('');
  }

  protected confirmarInclusaoCurriculo(curso: CursoEstudo): void {
    if (this.salvandoCurriculoCurso() || this.formCurriculoCurso.invalid) {
      this.erroCurriculoCurso.set('Informe o nome do curso antes de confirmar.');
      return;
    }
    this.salvandoCurriculoCurso.set(true);
    this.erroCurriculoCurso.set('');
    const { name, institution, workloadHours, completedOn } = this.formCurriculoCurso.getRawValue();
    this.api
      .adicionarCursoAoCurriculo(curso.courseId, {
        name: name.trim(),
        institution: institution.trim() || null,
        workloadHours: workloadHours ? Number(workloadHours) : null,
        completedOn: completedOn || null,
      })
      .pipe(
        takeUntilDestroyed(this.destruicao),
        finalize(() => this.salvandoCurriculoCurso.set(false)),
      )
      .subscribe({
        next: () => {
          this.dispensarConviteCurriculo();
          this.mensagemEstudos.set(
            `"${name.trim()}" foi adicionado à seção de cursos e certificações do seu currículo.`,
          );
          this.carregarPlanoEstudos();
        },
        error: (erro: HttpErrorResponse) => {
          this.erroCurriculoCurso.set(
            erro.error?.detail ?? 'Não foi possível adicionar o curso ao currículo.',
          );
        },
      });
  }

  protected gerarMetas(): void {
    if (this.gerando()) return;
    this.gerando.set(true);
    this.erroGeracao.set('');
    this.api.gerarPlano().subscribe({
      next: (plan) => {
        this.preview.set(plan);
        this.gerando.set(false);
      },
      error: () => {
        this.erroGeracao.set('Não foi possível criar as metas do plano.');
        this.gerando.set(false);
      },
    });
  }

  protected readonly cursosRecomendadosUnicos = computed<CursoRecomendadoUnico[]>(() => {
    const plan = this.preview();
    if (!plan) return [];
    const nomeCompetencia = new Map(plan.missingSkills.map((s) => [s.id, s.name]));
    const porCurso = new Map<number, CursoRecomendadoUnico>();
    for (const c of plan.courses) {
      const nomeSkill = nomeCompetencia.get(c.skillId);
      const existente = porCurso.get(c.id);
      if (existente) {
        if (nomeSkill && !existente.skillNames.includes(nomeSkill)) {
          existente.skillNames.push(nomeSkill);
        }
      } else {
        porCurso.set(c.id, {
          id: c.id,
          title: c.title,
          institution: c.institution,
          durationMinutes: c.durationMinutes,
          accessUrl: c.accessUrl,
          certificateType: c.certificateType,
          enrollmentDeadline: c.enrollmentDeadline,
          enrollmentOpen: c.enrollmentOpen,
          skillNames: nomeSkill ? [nomeSkill] : [],
        });
      }
    }
    return [...porCurso.values()];
  });

  protected readonly competenciasSemCursosAbertos = computed(() => {
    const plan = this.preview();
    if (!plan) return [];
    const skillsComCurso = new Set(plan.courses.map((c) => c.skillId));
    return plan.missingSkills.filter((s) => !skillsComCurso.has(s.id));
  });

  protected readonly competenciasComOfertaEncerradaEAlternativa = computed(() => {
    const plan = this.preview();
    if (!plan || !plan.skillsWithExpiredOffers?.length) return [];
    const skillsComCurso = new Set(plan.courses.map((c) => c.skillId));
    const encerradas = new Set(plan.skillsWithExpiredOffers);
    return plan.missingSkills
      .filter((s) => encerradas.has(s.id) && skillsComCurso.has(s.id))
      .map((s) => s.name);
  });

  protected statusSalvoDoCurso(courseId: number): StatusCursoEstudo | null {
    return this.planoEstudos()?.courses.find((c) => c.courseId === courseId)?.status ?? null;
  }

  protected cursosDaCompetencia(plan: PreviaPlano, skillId: number) {
    return plan.courses.filter((course) => course.skillId === skillId);
  }
}

@Component({
  imports: [ReactiveFormsModule, Icone, RouterLink],
  styles: `
    .campos-busca,
    .portais {
      display: grid;
      gap: var(--esp-3);
      grid-template-columns: repeat(auto-fit, minmax(min(100%, 14rem), 1fr));
    }
    .portais {
      list-style: none;
      padding: 0;
    }
    .portais h3 {
      margin-block: 0 var(--esp-2);
    }
  `,
  template: `
    <header class="cabecalho-pagina">
      <h1>Oportunidades de emprego</h1>
      <p>Encontre vagas para o seu objetivo profissional.</p>
    </header>
    <div class="empilhado">
      <section class="painel" aria-labelledby="titulo-portais">
        <h2 id="titulo-portais">Busca em portais de emprego</h2>
        <p>A consulta e a candidatura acontecem no site externo. Cada link abre em uma nova aba.</p>
        <div class="campos-busca">
          <div class="campo">
            <label for="termo-vagas">Profissão ou termo de pesquisa</label>
            <input id="termo-vagas" [formControl]="termoPesquisa" />
          </div>
          <div class="campo">
            <label for="job-location">Cidade ou região (opcional nos portais)</label>
            <input id="job-location" [formControl]="location" maxlength="150" />
          </div>
        </div>
        @if (semProfissao() && !buscasExternas().length) {
          <p><a routerLink="/perfil">Escolha seu objetivo profissional no perfil</a> ou informe um termo de pesquisa acima.</p>
        }
        @if (buscasExternas().length) {
          <ul class="portais">
            @for (portal of buscasExternas(); track portal.nome) {
              <li class="painel">
                <h3>{{ portal.nome }}</h3>
                <a class="link-acao" [href]="portal.url" target="_blank" rel="noopener noreferrer">
                  Buscar no {{ portal.nome }} <app-icone nome="externa" />
                </a>
              </li>
            }
          </ul>
        }
      </section>
      <section class="painel" aria-labelledby="titulo-busca-jooble">
        <h2 id="titulo-busca-jooble">Vagas da Jooble no Protagoniza</h2>
        <p>
          Esta consulta utiliza o termo informado acima (ou a profissão salva no perfil). Para vagas
          remotas, a cidade ou região é opcional; nas demais modalidades, informe uma cidade ou
          região.
        </p>
        <div class="campos-busca">
          <div class="campo">
            <label for="modalidade-vagas">Modalidade de trabalho</label>
            <select id="modalidade-vagas" [formControl]="modalidade">
              <option value="TODAS">Todas</option>
              <option value="REMOTO">Remoto</option>
              <option value="HIBRIDO">Híbrido</option>
              <option value="PRESENCIAL">Presencial</option>
            </select>
          </div>
          <div class="campo">
            <label for="ordenacao-vagas">Ordenar resultados desta página</label>
            <select id="ordenacao-vagas" [formControl]="ordenacao">
              <option value="RELEVANCIA">Relevância (padrão do provedor)</option>
              <option value="RECENTES">Mais recentes primeiro</option>
              <option value="ANTIGAS">Mais antigas primeiro</option>
            </select>
          </div>
        </div>
        @if (modalidadeAtual() !== 'TODAS') {
          <p class="texto-suave">
            O filtro de modalidade é aproximado por palavra-chave no provedor externo e pode incluir
            resultados aproximados.
          </p>
        }
        <button id="buscar-vagas-jooble" type="button" [disabled]="pending()" (click)="buscar()">
          Buscar vagas da Jooble
        </button>
      </section>
      @if (pending()) {
        <p role="status">Buscando oportunidades…</p>
      }
      @if (error()) {
        <section class="painel">
          @if (provedorIndisponivel()) {
            <h2>Provedor indisponível</h2>
          }
          <p role="alert">{{ error() }}</p>
          @if (provedorIndisponivel() && podeTentarNovamente()) {
            <button type="button" class="secundario" [disabled]="pending()" (click)="tentarNovamente()">
              Tentar novamente
            </button>
          }
        </section>
      }
      @if (matches(); as items) {
        <p class="aviso" role="status">
          <strong>{{ reportedTotal() }}</strong>
          {{ reportedTotal() === 1 ? 'vaga reportada' : 'vagas reportadas' }} pelo provedor ·
          <strong>{{ vagasExibidas().length }}</strong>
          {{ vagasExibidas().length === 1 ? 'exibida' : 'exibidas' }} nesta página.
          @if (ordenacaoAtual() !== 'RELEVANCIA') {
            <span class="texto-suave">
              (Ordenação aplicada apenas à página atual, sem novas consultas ao provedor.)
            </span>
          }
        </p>
        @if (items.length === 0) {
          <p class="painel">Nenhuma vaga disponível para esta consulta.</p>
        }
        <ul class="grade-cards">
          @for (job of vagasExibidas(); track job.listingUrl + $index) {
            <li class="painel">
              <h2>
                <a [href]="job.listingUrl" target="_blank" rel="noopener noreferrer">{{ job.title }}</a>
              </h2>
              @if (job.company || job.location) {
                <p class="texto-suave">
                  @if (job.company) {
                    <span>{{ job.company }}</span>
                  }
                  @if (job.location) {
                    @if (job.company) {
                      <span aria-hidden="true"> · </span>
                    }
                    <span>{{ job.location }}</span>
                  }
                </p>
              }
              @if (job.description) {
                <p>{{ job.description }}</p>
              }
              @if (job.salary) {
                <p><strong>Remuneração:</strong> {{ job.salary }}</p>
              }
              @if (job.publishedAt) {
                <p class="texto-suave"><strong>Atualizada em:</strong> {{ formatarDataCivil(job.publishedAt) }}</p>
              }
              <a class="link-acao" [href]="job.listingUrl" target="_blank" rel="noopener noreferrer"
                >Ver oportunidade <app-icone nome="externa"
              /></a>
            </li>
          }
        </ul>
        @if (page() > 1) {
          <button type="button" [disabled]="pending()" (click)="navegar(page() - 1)">
            Anterior
          </button>
        }
        @if (hasNext()) {
          <button type="button" [disabled]="pending()" (click)="navegar(page() + 1)">
            Próxima
          </button>
        }
      }
    </div>
  `,
})
export class PaginaOportunidades {
  protected readonly formatarDataCivil = formatarDataCivil;
  private readonly api = inject(ApiCapacitacao);
  private readonly destruicao = inject(DestroyRef);
  protected readonly termoPesquisa = new FormControl('', { nonNullable: true });
  protected readonly semProfissao = signal(false);
  protected readonly location = new FormControl('', {
    nonNullable: true,
    validators: [Validators.maxLength(150)],
  });
  protected readonly modalidade = new FormControl<ModalidadeVaga>('TODAS', { nonNullable: true });
  protected readonly ordenacao = new FormControl<OrdenacaoVagas>('RELEVANCIA', {
    nonNullable: true,
  });
  private readonly termoAtual = toSignal(this.termoPesquisa.valueChanges, { initialValue: '' });
  private readonly localAtual = toSignal(this.location.valueChanges, { initialValue: '' });
  protected readonly modalidadeAtual = toSignal(this.modalidade.valueChanges, {
    initialValue: 'TODAS' as ModalidadeVaga,
  });
  protected readonly ordenacaoAtual = toSignal(this.ordenacao.valueChanges, {
    initialValue: 'RELEVANCIA' as OrdenacaoVagas,
  });
  protected readonly buscasExternas = computed(() =>
    montarBuscasExternas(this.termoAtual(), this.localAtual()),
  );
  protected readonly matches = signal<Oportunidade[] | null>(null);
  protected readonly reportedTotal = signal(0);
  protected readonly vagasExibidas = computed(() => {
    const lista = this.matches();
    if (!lista) return [];
    const ordem = this.ordenacaoAtual();
    if (ordem === 'RELEVANCIA') return lista;
    return lista
      .map((item, indice) => ({ item, indice }))
      .sort((a, b) => {
        const dataA = a.item.publishedAt?.trim() ?? '';
        const dataB = b.item.publishedAt?.trim() ?? '';
        if (!dataA && !dataB) return a.indice - b.indice;
        if (!dataA) return 1;
        if (!dataB) return -1;
        const cmp = dataA.localeCompare(dataB);
        if (cmp === 0) return a.indice - b.indice;
        return ordem === 'RECENTES' ? -cmp : cmp;
      })
      .map((x) => x.item);
  });
  protected readonly pending = signal(false);
  protected readonly error = signal('');
  protected readonly provedorIndisponivel = signal(false);
  protected readonly page = signal(1);
  protected readonly hasNext = signal(false);
  private localizacaoConsultada = '';
  private termoConsultado = '';
  private modalidadeConsultada: ModalidadeVaga = 'TODAS';
  private profissaoDoPerfil = '';
  protected readonly podeTentarNovamente = signal(false);
  private ultimaLocalizacaoTentada = '';
  private ultimoTermoTentado = '';
  private ultimaModalidadeTentada: ModalidadeVaga = 'TODAS';
  private ultimaPaginaTentada = 1;

  constructor() {
    const catalogo = inject(ApiHistoricoProfissional);
    inject(ApiPerfil)
      .consultar()
      .pipe(
        switchMap(({ desiredCareerAreaId, desiredProfessionId }) =>
          desiredCareerAreaId && desiredProfessionId
            ? catalogo.localizarNomeProfissao(desiredCareerAreaId, desiredProfessionId)
            : of(undefined),
        ),
        takeUntilDestroyed(this.destruicao),
      )
      .subscribe({
        next: (nome) => {
          this.semProfissao.set(!nome);
          this.profissaoDoPerfil = nome ?? '';
          if (nome && this.termoPesquisa.pristine) this.termoPesquisa.setValue(nome);
        },
        error: () => this.semProfissao.set(true),
      });
  }

  protected buscar(): void {
    if (this.pending()) return;
    const location = this.location.value.trim();
    const modality = this.modalidade.value;
    if (this.location.invalid || (!location && modality !== 'REMOTO')) {
      this.provedorIndisponivel.set(false);
      this.error.set('Informe a cidade ou região.');
      return;
    }
    this.matches.set(null);
    const termo = this.termoPesquisa.value.trim();
    const palavraChave = termo && termo !== this.profissaoDoPerfil ? termo : '';
    this.consultar(location, 1, palavraChave, modality);
  }

  protected navegar(page: number): void {
    this.consultar(
      this.localizacaoConsultada,
      page,
      this.termoConsultado,
      this.modalidadeConsultada,
    );
  }

  protected tentarNovamente(): void {
    if (this.pending() || !this.podeTentarNovamente()) return;
    this.consultar(
      this.ultimaLocalizacaoTentada,
      this.ultimaPaginaTentada,
      this.ultimoTermoTentado,
      this.ultimaModalidadeTentada,
    );
  }

  private consultar(
    location: string,
    page: number,
    keywords: string,
    modality: ModalidadeVaga,
  ): void {
    this.ultimaLocalizacaoTentada = location;
    this.ultimoTermoTentado = keywords;
    this.ultimaModalidadeTentada = modality;
    this.ultimaPaginaTentada = page;
    this.podeTentarNovamente.set(Boolean(location) || modality === 'REMOTO');
    this.error.set('');
    this.provedorIndisponivel.set(false);
    this.pending.set(true);
    this.api
      .buscarOportunidades(location, page, keywords, modality)
      .pipe(
        takeUntilDestroyed(this.destruicao),
        finalize(() => this.pending.set(false)),
      )
      .subscribe({
        next: ({ items, reportedTotal, hasNext }) => {
          this.localizacaoConsultada = location;
          this.termoConsultado = keywords;
          this.modalidadeConsultada = modality;
          this.reportedTotal.set(reportedTotal ?? items.length);
          this.matches.set(items);
          this.page.set(page);
          this.hasNext.set(hasNext);
        },
        error: (error: HttpErrorResponse) => {
          this.provedorIndisponivel.set(error.status === 503 || error.status === 502);
          this.error.set(error.error?.detail ?? 'A consulta não pôde ser realizada.');
        },
      });
  }
}
