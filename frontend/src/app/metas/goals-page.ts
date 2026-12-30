import { HttpErrorResponse } from '@angular/common/http';
import {
  Component,
  DestroyRef,
  ElementRef,
  Injector,
  afterNextRender,
  computed,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { Observable, finalize, forkJoin } from 'rxjs';
import { Icone } from '../compartilhado/icone';
import { ApiMetas, Meta, ProgressoMetas } from './goals-api';

export type FiltroMetas = 'TODAS' | 'PENDENTES' | 'CONCLUIDAS';

const ITENS_INICIAIS_SECAO = 20;

export function ordenarMetasPendentesPrimeiro(metas: Meta[]): Meta[] {
  return [...metas].sort((a, b) => {
    const aConcluida = a.completedAt !== null ? 1 : 0;
    const bConcluida = b.completedAt !== null ? 1 : 0;
    if (aConcluida !== bConcluida) {
      return aConcluida - bConcluida;
    }
    return b.id - a.id;
  });
}

@Component({
  imports: [ReactiveFormsModule, RouterLink, Icone],
  styles: `
    .resumo-metricas {
      display: grid;
      grid-template-columns: repeat(3, minmax(0, 1fr));
      gap: var(--esp-3);
      margin-bottom: var(--esp-3);
    }
    .metrica {
      display: grid;
      gap: 0.15rem;
    }
    .metrica-valor {
      font-size: clamp(1.55rem, 3vw, 2rem);
      font-weight: 750;
      line-height: 1.1;
      letter-spacing: -0.03em;
    }
    .metrica-valor.total {
      color: var(--roxo);
    }
    .metrica-valor.pendente {
      color: var(--alerta-texto);
    }
    .metrica-valor.concluida {
      color: var(--verde);
    }
    .metrica-rotulo {
      font-size: 0.9rem;
      color: var(--suave);
    }
    .progresso-linha {
      display: flex;
      justify-content: space-between;
      align-items: baseline;
      gap: var(--esp-2);
      margin-bottom: 0.45rem;
    }
    .progresso-percentual {
      font-weight: 750;
      color: var(--verde-texto);
    }
    .mensagem-incentivo {
      margin: 0.65rem 0 0;
      color: var(--suave);
      font-size: 0.95rem;
    }
    .barra-filtros {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: var(--esp-2);
    }
    .filtros-grupo {
      display: flex;
      flex-wrap: wrap;
      gap: 0.5rem;
    }
    .filtro-botao:not(.botao-sair) {
      min-height: 2.35rem;
      padding: 0.4rem 0.9rem;
      font-size: 0.875rem;
    }
    .filtro-botao.ativo:not(.botao-sair) {
      background: var(--roxo-acao);
      border-color: var(--roxo-acao);
      color: var(--texto-sobre-roxo);
    }
    .secao-metas {
      display: grid;
      gap: var(--esp-3);
    }
    .cabecalho-secao {
      display: flex;
      align-items: flex-start;
      justify-content: space-between;
      gap: var(--esp-2);
      flex-wrap: wrap;
    }
    .cabecalho-secao h2 {
      margin: 0 0 0.25rem;
    }
    .cabecalho-secao p {
      margin: 0;
    }
    .lista-cards-metas {
      list-style: none;
      padding: 0;
      margin: 0;
      display: grid;
      gap: 0.85rem;
    }
    .card-meta {
      background: var(--branco);
      border: 1px solid var(--borda);
      border-radius: var(--raio);
      padding: 1.1rem 1.25rem;
      box-shadow: var(--sombra);
      display: grid;
      gap: 0.85rem;
      transition:
        border-color 150ms ease,
        box-shadow 150ms ease;
    }
    .card-meta:hover {
      border-color: var(--violeta);
    }
    .card-meta.concluida {
      border-color: var(--verde-borda);
    }
    .card-meta-topo {
      display: flex;
      align-items: flex-start;
      justify-content: space-between;
      gap: var(--esp-2);
    }
    .card-meta-identidade {
      display: flex;
      align-items: flex-start;
      gap: 0.85rem;
      min-width: 0;
      flex: 1;
    }
    .card-meta-identidade .icone-painel {
      margin-bottom: 0;
    }
    .card-meta-texto {
      min-width: 0;
      display: grid;
      gap: 0.2rem;
    }
    .card-meta-titulo {
      font-size: 1.02rem;
      font-weight: 700;
      color: var(--texto);
      line-height: 1.35;
    }
    .card-meta-subtitulo {
      font-size: 0.88rem;
      color: var(--suave);
    }
    .rotulo.pendente {
      background: var(--alerta-fundo);
      color: var(--alerta-texto);
      white-space: nowrap;
      flex-shrink: 0;
    }
    .rotulo.sucesso {
      white-space: nowrap;
      flex-shrink: 0;
    }
    .card-meta-acoes {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: var(--esp-2);
    }
    .card-meta-acoes.inicio {
      justify-content: flex-start;
    }
    .confirmacao-conclusao {
      background: var(--fundo);
      border: 1px solid var(--borda);
      border-radius: var(--raio-p);
      padding: 0.85rem 1rem;
      display: grid;
      gap: 0.7rem;
    }
    .confirmacao-conclusao p {
      margin: 0;
      font-size: 0.93rem;
      color: var(--texto);
    }
    .painel-formulario-meta {
      border-color: var(--violeta);
      background: var(--branco);
    }
    .contador-caracteres {
      font-size: 0.82rem;
      color: var(--suave);
      justify-self: end;
    }
    .lista-exemplos {
      display: flex;
      flex-wrap: wrap;
      gap: 0.45rem;
      list-style: none;
      padding: 0;
      margin: 0.5rem 0 0;
    }
    .divisor-secao {
      border: 0;
      border-top: 1px solid var(--borda);
      margin: var(--esp-2) 0;
    }
    @media (max-width: 42rem) {
      .resumo-metricas {
        grid-template-columns: repeat(3, minmax(0, 1fr));
        gap: var(--esp-2);
      }
      .card-meta {
        padding: 1rem;
      }
      .card-meta-acoes {
        flex-direction: column;
        align-items: stretch;
      }
      .card-meta-acoes > * {
        width: 100%;
      }
      .card-meta-acoes .botao,
      .card-meta-acoes button {
        width: 100%;
      }
    }
    @media (max-width: 24rem) {
      .resumo-metricas {
        grid-template-columns: minmax(0, 1fr);
      }
    }
  `,
  template: `
    <header class="cabecalho-pagina">
      <h1>Minhas metas</h1>
      <p>
        Acompanhe sua evolução e organize seus próximos passos profissionais. A conclusão de cada
        meta é registrada por você quando sentir que concluiu o objetivo.
      </p>
    </header>

    <div class="empilhado">
      @if (progress(); as summary) {
        <section class="painel" aria-labelledby="titulo-progresso">
          <h2 id="titulo-progresso">Meu progresso</h2>
          <div class="resumo-metricas">
            <div class="metrica">
              <span class="metrica-valor total">{{ summary.total }}</span>
              <span class="metrica-rotulo">Total de metas</span>
            </div>
            <div class="metrica">
              <span class="metrica-valor pendente">{{ pendentesTotal() }}</span>
              <span class="metrica-rotulo">Pendentes</span>
            </div>
            <div class="metrica">
              <span class="metrica-valor concluida">{{ summary.completed }}</span>
              <span class="metrica-rotulo">Concluídas</span>
            </div>
          </div>
          <div class="progresso-linha">
            <label for="goal-progress">Progresso geral</label>
            <span class="progresso-percentual">{{ summary.percent }}%</span>
          </div>
          <progress id="goal-progress" [value]="summary.percent" max="100">
            {{ summary.percent }}%
          </progress>
          <p class="mensagem-incentivo">{{ mensagemIncentivo() }}</p>
        </section>
      }

      @if (carregando()) {
        <p role="status">Carregando metas…</p>
      }
      @if (error()) {
        <p role="alert">{{ error() }}</p>
      }
      @if (confirmacao()) {
        <p class="aviso sucesso" role="status">{{ confirmacao() }}</p>
      }

      @if (!carregando() && todasMetas().length > 0) {
        <div class="barra-filtros">
          <div class="filtros-grupo" role="group" aria-label="Filtrar metas por situação">
            <button
              type="button"
              class="secundario filtro-botao"
              [class.ativo]="filtro() === 'TODAS'"
              [attr.aria-pressed]="filtro() === 'TODAS'"
              (click)="definirFiltro('TODAS')"
            >
              Todas ({{ todasMetas().length }})
            </button>
            <button
              type="button"
              class="secundario filtro-botao"
              [class.ativo]="filtro() === 'PENDENTES'"
              [attr.aria-pressed]="filtro() === 'PENDENTES'"
              (click)="definirFiltro('PENDENTES')"
            >
              Pendentes ({{ contagemPendentesCarregadas() }})
            </button>
            <button
              type="button"
              class="secundario filtro-botao"
              [class.ativo]="filtro() === 'CONCLUIDAS'"
              [attr.aria-pressed]="filtro() === 'CONCLUIDAS'"
              (click)="definirFiltro('CONCLUIDAS')"
            >
              Concluídas ({{ contagemConcluidasCarregadas() }})
            </button>
          </div>
        </div>
      }

      <section class="secao-metas" aria-labelledby="titulo-metas-plano">
        <div class="cabecalho-secao">
          <div>
            <h2 id="titulo-metas-plano">Metas do meu plano</h2>
            <p class="texto-suave">
              Competências que você precisa desenvolver para alcançar seu objetivo profissional.
            </p>
          </div>
          <a class="link-acao" routerLink="/plano">
            Consultar meu plano <app-icone nome="seta" />
          </a>
        </div>

        @if (!carregando() && metasPlanoTotais().length === 0) {
          <div class="painel">
            <p class="texto-suave">
              Você ainda não gerou metas a partir do seu plano de desenvolvimento. No plano, você
              visualiza as competências faltantes (inclusive as que ainda não têm cursos
              disponíveis) e cria suas metas de evolução.
            </p>
            <a class="botao secundario" routerLink="/plano">Abrir meu plano de desenvolvimento</a>
          </div>
        } @else if (!carregando() && metasPlanoFiltradas().length === 0) {
          <p class="painel texto-suave">
            Nenhuma meta do plano encontrada para o filtro selecionado.
          </p>
        } @else if (metasPlanoVisiveis().length > 0) {
          <ul class="lista-cards-metas" aria-label="Lista de metas do plano de desenvolvimento">
            @for (goal of metasPlanoVisiveis(); track goal.id) {
              <li class="card-meta" [class.concluida]="goal.completedAt !== null">
                <div class="card-meta-topo">
                  <div class="card-meta-identidade">
                    <span class="icone-painel"><app-icone nome="curso" /></span>
                    <div class="card-meta-texto">
                      <strong class="card-meta-titulo">{{ goal.title }}</strong>
                      <span class="card-meta-subtitulo">Meta do plano de desenvolvimento</span>
                    </div>
                  </div>
                  @if (goal.completedAt) {
                    <span class="rotulo sucesso">Concluída</span>
                  } @else {
                    <span class="rotulo pendente">Pendente</span>
                  }
                </div>

                @if (!goal.completedAt) {
                  @if (confirmandoConclusaoId() === goal.id) {
                    <div
                      class="confirmacao-conclusao"
                      role="region"
                      aria-label="Confirmar conclusão da meta"
                    >
                      <p>
                        Deseja marcar esta meta como concluída? Atualmente, essa ação não pode ser
                        desfeita.
                      </p>
                      <div class="acoes">
                        <button
                          type="button"
                          [disabled]="salvando()"
                          (click)="confirmarConclusao(goal)"
                        >
                          Confirmar conclusão
                        </button>
                        <button
                          type="button"
                          class="secundario"
                          [disabled]="salvando()"
                          (click)="cancelarConclusao()"
                        >
                          Cancelar
                        </button>
                      </div>
                    </div>
                  } @else {
                    <div class="card-meta-acoes inicio">
                      <a class="botao secundario" routerLink="/plano">Consultar meu plano</a>
                      <button
                        type="button"
                        [disabled]="salvando()"
                        (click)="solicitarConclusao(goal)"
                      >
                        Marcar como concluída<span class="sr-only"> {{ goal.title }}</span>
                      </button>
                    </div>
                  }
                }
              </li>
            }
          </ul>
          @if (metasPlanoFiltradas().length > limitePlano()) {
            <div>
              <button
                type="button"
                class="secundario"
                (click)="mostrarMaisPlano()"
              >
                Mostrar mais metas do plano ({{
                  metasPlanoFiltradas().length - limitePlano()
                }} restantes)
              </button>
            </div>
          }
        }
      </section>

      <hr class="divisor-secao" />

      <section class="secao-metas" aria-labelledby="titulo-metas-pessoais">
        <div class="cabecalho-secao">
          <div>
            <h2 id="titulo-metas-pessoais">Minhas metas pessoais</h2>
            <p class="texto-suave">Organize os objetivos que você definiu para sua carreira.</p>
          </div>
          <button
            type="button"
            [disabled]="salvando()"
            [attr.aria-expanded]="formularioAberto() && !editing()"
            (click)="abrirNovaMeta()"
          >
            <app-icone nome="mais" /> Nova meta
          </button>
        </div>

        @if (formularioAberto()) {
          <form
            class="painel painel-formulario-meta"
            (submit)="$event.preventDefault(); salvar()"
            aria-labelledby="titulo-formulario-meta"
          >
            <h3 id="titulo-formulario-meta">
              {{ editing() ? 'Editar meta pessoal' : 'Nova meta pessoal' }}
            </h3>
            <div class="campo">
              <label for="goal-title">Título da meta</label>
              <input
                #campoTitulo
                id="goal-title"
                [formControl]="title"
                maxlength="255"
                placeholder="Ex.: Atualizar meu currículo"
                required
              />
              <span class="contador-caracteres">{{ title.value.length }}/255</span>
            </div>
            @if (erroFormulario()) {
              <p role="alert">{{ erroFormulario() }}</p>
            }
            <div class="acoes">
              <button type="submit" [disabled]="salvando()">
                {{ salvando() ? 'Salvando…' : 'Salvar meta' }}
              </button>
              <button
                class="secundario"
                type="button"
                [disabled]="salvando()"
                (click)="fecharFormulario()"
              >
                Cancelar
              </button>
            </div>
          </form>
        }

        @if (!carregando() && metasPessoaisTotais().length === 0) {
          <div class="painel">
            <p class="texto-suave">
              Você ainda não cadastrou metas pessoais. Que tal começar com um objetivo prático para
              sua carreira? Exemplos ilustrativos:
            </p>
            <ul class="lista-exemplos" aria-label="Exemplos ilustrativos de metas pessoais">
              <li class="rotulo">Atualizar meu currículo</li>
              <li class="rotulo">Preparar-me para entrevistas</li>
              <li class="rotulo">Melhorar meu perfil no LinkedIn</li>
              <li class="rotulo">Estudar inglês</li>
            </ul>
          </div>
        } @else if (!carregando() && metasPessoaisFiltradas().length === 0) {
          <p class="painel texto-suave">
            Nenhuma meta pessoal encontrada para o filtro selecionado.
          </p>
        } @else if (metasPessoaisVisiveis().length > 0) {
          <ul class="lista-cards-metas" aria-label="Lista de metas pessoais">
            @for (goal of metasPessoaisVisiveis(); track goal.id) {
              <li class="card-meta" [class.concluida]="goal.completedAt !== null">
                <div class="card-meta-topo">
                  <div class="card-meta-texto">
                    <strong class="card-meta-titulo">{{ goal.title }}</strong>
                    <span class="card-meta-subtitulo">Meta pessoal</span>
                  </div>
                  @if (goal.completedAt) {
                    <span class="rotulo sucesso">Concluída</span>
                  } @else {
                    <span class="rotulo pendente">Pendente</span>
                  }
                </div>

                @if (confirmandoConclusaoId() === goal.id) {
                  <div
                    class="confirmacao-conclusao"
                    role="region"
                    aria-label="Confirmar conclusão da meta"
                  >
                    <p>
                      Deseja marcar esta meta como concluída? Atualmente, essa ação não pode ser
                      desfeita.
                    </p>
                    <div class="acoes">
                      <button
                        type="button"
                        [disabled]="salvando()"
                        (click)="confirmarConclusao(goal)"
                      >
                        Confirmar conclusão
                      </button>
                      <button
                        type="button"
                        class="secundario"
                        [disabled]="salvando()"
                        (click)="cancelarConclusao()"
                      >
                        Cancelar
                      </button>
                    </div>
                  </div>
                } @else {
                  <div class="card-meta-acoes">
                    <button
                      class="secundario"
                      type="button"
                      [disabled]="salvando()"
                      (click)="editar(goal)"
                    >
                      <app-icone nome="editar" /> Editar<span class="sr-only"> {{ goal.title }}</span>
                    </button>
                    @if (!goal.completedAt) {
                      <button
                        type="button"
                        [disabled]="salvando()"
                        (click)="solicitarConclusao(goal)"
                      >
                        Marcar como concluída<span class="sr-only"> {{ goal.title }}</span>
                      </button>
                    }
                  </div>
                }
              </li>
            }
          </ul>
          @if (metasPessoaisFiltradas().length > limitePessoais()) {
            <div>
              <button
                type="button"
                class="secundario"
                (click)="mostrarMaisPessoais()"
              >
                Mostrar mais metas pessoais ({{
                  metasPessoaisFiltradas().length - limitePessoais()
                }} restantes)
              </button>
            </div>
          }
        }
      </section>
    </div>
  `,
})
export class PaginaMetas {
  private readonly api = inject(ApiMetas);
  private readonly destruicao = inject(DestroyRef);
  private readonly injector = inject(Injector);
  private readonly campoTitulo = viewChild<ElementRef<HTMLInputElement>>('campoTitulo');

  protected readonly todasMetas = signal<Meta[]>([]);
  protected readonly progress = signal<ProgressoMetas | null>(null);
  protected readonly filtro = signal<FiltroMetas>('TODAS');
  protected readonly formularioAberto = signal(false);
  protected readonly editing = signal<Meta | null>(null);
  protected readonly confirmandoConclusaoId = signal<number | null>(null);
  protected readonly limitePlano = signal(ITENS_INICIAIS_SECAO);
  protected readonly limitePessoais = signal(ITENS_INICIAIS_SECAO);
  protected readonly carregando = signal(false);
  protected readonly salvando = signal(false);
  protected readonly error = signal('');
  protected readonly erroFormulario = signal('');
  protected readonly confirmacao = signal('');

  protected readonly title = new FormControl('', {
    nonNullable: true,
    validators: [Validators.required, Validators.maxLength(255)],
  });

  protected readonly pendentesTotal = computed(() => {
    const resumo = this.progress();
    return resumo ? Math.max(0, resumo.total - resumo.completed) : 0;
  });

  protected readonly contagemPendentesCarregadas = computed(
    () => this.todasMetas().filter((m) => m.completedAt === null).length,
  );

  protected readonly contagemConcluidasCarregadas = computed(
    () => this.todasMetas().filter((m) => m.completedAt !== null).length,
  );

  protected readonly mensagemIncentivo = computed(() => {
    const resumo = this.progress();
    if (!resumo || resumo.total === 0) {
      return 'Comece criando uma meta pessoal ou gere metas a partir do seu plano de desenvolvimento.';
    }
    if (resumo.completed === 0) {
      return resumo.total === 1
        ? 'Você tem 1 meta pendente. Dê o primeiro passo hoje!'
        : `Você tem ${resumo.total} metas pendentes. Escolha uma para dar o primeiro passo!`;
    }
    if (resumo.completed >= resumo.total) {
      return resumo.total === 1
        ? 'Parabéns! Você concluiu sua meta (100%). Continue definindo novos objetivos!'
        : `Parabéns! Você concluiu todas as ${resumo.total} metas (100%). Continue definindo novos objetivos!`;
    }
    return `Você concluiu ${resumo.completed} de ${resumo.total} metas. Continue avançando!`;
  });

  protected readonly metasPlanoTotais = computed(() =>
    ordenarMetasPendentesPrimeiro(this.todasMetas().filter((m) => m.developmentPlanId !== null)),
  );

  protected readonly metasPessoaisTotais = computed(() =>
    ordenarMetasPendentesPrimeiro(this.todasMetas().filter((m) => m.developmentPlanId === null)),
  );

  protected readonly metasPlanoFiltradas = computed(() =>
    this.aplicarFiltro(this.metasPlanoTotais()),
  );

  protected readonly metasPessoaisFiltradas = computed(() =>
    this.aplicarFiltro(this.metasPessoaisTotais()),
  );

  protected readonly metasPlanoVisiveis = computed(() =>
    this.metasPlanoFiltradas().slice(0, this.limitePlano()),
  );

  protected readonly metasPessoaisVisiveis = computed(() =>
    this.metasPessoaisFiltradas().slice(0, this.limitePessoais()),
  );

  constructor() {
    this.carregar();
  }

  protected carregar(): void {
    this.error.set('');
    this.carregando.set(true);
    forkJoin({ list: this.api.listarTodas(), progress: this.api.consultarProgresso() })
      .pipe(
        takeUntilDestroyed(this.destruicao),
        finalize(() => this.carregando.set(false)),
      )
      .subscribe({
        next: ({ list, progress }) => {
          this.todasMetas.set(list.items);
          this.progress.set(progress);
        },
        error: () => this.error.set('Não foi possível carregar as metas.'),
      });
  }

  protected definirFiltro(novoFiltro: FiltroMetas): void {
    this.filtro.set(novoFiltro);
    this.limitePlano.set(ITENS_INICIAIS_SECAO);
    this.limitePessoais.set(ITENS_INICIAIS_SECAO);
    this.confirmandoConclusaoId.set(null);
  }

  protected mostrarMaisPlano(): void {
    this.limitePlano.update((atual) => atual + ITENS_INICIAIS_SECAO);
  }

  protected mostrarMaisPessoais(): void {
    this.limitePessoais.update((atual) => atual + ITENS_INICIAIS_SECAO);
  }

  protected abrirNovaMeta(): void {
    if (this.salvando()) return;
    this.confirmacao.set('');
    this.erroFormulario.set('');
    this.confirmandoConclusaoId.set(null);
    this.editing.set(null);
    this.title.reset('');
    this.formularioAberto.set(true);
    this.focarCampoTitulo();
  }

  protected editar(goal: Meta): void {
    if (this.salvando() || goal.developmentPlanId !== null) return;
    this.confirmacao.set('');
    this.erroFormulario.set('');
    this.confirmandoConclusaoId.set(null);
    this.editing.set(goal);
    this.title.setValue(goal.title);
    this.formularioAberto.set(true);
    this.focarCampoTitulo();
  }

  protected fecharFormulario(): void {
    if (this.salvando()) return;
    this.formularioAberto.set(false);
    this.editing.set(null);
    this.erroFormulario.set('');
    this.title.reset('');
  }

  protected salvar(): void {
    if (this.salvando()) return;
    this.confirmacao.set('');
    this.erroFormulario.set('');
    const tituloLimpo = this.title.value.trim();
    if (!tituloLimpo) {
      this.erroFormulario.set('Informe o título da meta.');
      this.focarCampoTitulo();
      return;
    }
    if (tituloLimpo.length > 255) {
      this.erroFormulario.set('O título da meta pode ter no máximo 255 caracteres.');
      this.focarCampoTitulo();
      return;
    }
    const atual = this.editing();
    this.executarMutacao(
      atual ? this.api.renomear(atual.id, tituloLimpo) : this.api.criar(tituloLimpo),
      atual ? 'Meta atualizada com sucesso.' : 'Meta salva com sucesso.',
      true,
    );
  }

  protected solicitarConclusao(goal: Meta): void {
    if (this.salvando() || goal.completedAt !== null) return;
    this.confirmacao.set('');
    this.error.set('');
    this.confirmandoConclusaoId.set(goal.id);
  }

  protected cancelarConclusao(): void {
    if (this.salvando()) return;
    this.confirmandoConclusaoId.set(null);
  }

  protected confirmarConclusao(goal: Meta): void {
    if (this.salvando() || goal.completedAt !== null) return;
    this.executarMutacao(this.api.concluir(goal.id), 'Meta marcada como concluída.', false);
  }

  private executarMutacao(
    request: Observable<Meta>,
    mensagemSucesso: string,
    fecharFormAoConcluir: boolean,
  ): void {
    this.error.set('');
    this.erroFormulario.set('');
    this.confirmacao.set('');
    this.salvando.set(true);
    request
      .pipe(
        takeUntilDestroyed(this.destruicao),
        finalize(() => this.salvando.set(false)),
      )
      .subscribe({
        next: () => {
          this.confirmacao.set(mensagemSucesso);
          this.confirmandoConclusaoId.set(null);
          if (fecharFormAoConcluir) {
            this.formularioAberto.set(false);
            this.editing.set(null);
            this.title.reset('');
          }
          this.carregar();
        },
        error: (erro: HttpErrorResponse) => {
          const detalhe =
            erro.error?.detail ??
            (fecharFormAoConcluir
              ? 'Não foi possível salvar a meta. Tente novamente.'
              : 'Não foi possível concluir a meta. Tente novamente.');
          if (fecharFormAoConcluir) {
            // Preserva o formulário aberto e o texto digitado em falhas temporárias ou renovação de sessão.
            this.erroFormulario.set(detalhe);
          } else {
            this.error.set(detalhe);
          }
        },
      });
  }

  private aplicarFiltro(metas: Meta[]): Meta[] {
    const f = this.filtro();
    if (f === 'PENDENTES') {
      return metas.filter((m) => m.completedAt === null);
    }
    if (f === 'CONCLUIDAS') {
      return metas.filter((m) => m.completedAt !== null);
    }
    return metas;
  }

  private focarCampoTitulo(): void {
    afterNextRender(() => this.campoTitulo()?.nativeElement.focus(), {
      injector: this.injector,
    });
  }
}
