import { Component, inject, signal } from '@angular/core';
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { Observable, finalize, forkJoin } from 'rxjs';
import { Meta, ProgressoMetas, ApiMetas } from './goals-api';

@Component({
  imports: [ReactiveFormsModule],
  template: `
    <header class="cabecalho-pagina"><h1>Minhas metas</h1></header>
    <div class="empilhado">
      @if (progress(); as summary) {
        <section class="painel">
          <h2>Progresso</h2>
          <label for="goal-progress"
            >{{ summary.completed }} de {{ summary.total }} metas concluídas ({{
              summary.percent
            }}%)</label
          >
          <progress id="goal-progress" [value]="summary.percent" max="100">
            {{ summary.percent }}%
          </progress>
        </section>
      }
      <div class="grade-dupla">
        <form class="painel" (submit)="$event.preventDefault(); salvar()">
          <h2>{{ editing() ? 'Editar meta' : 'Criar meta pessoal' }}</h2>
          <label for="goal-title">{{
            editing() ? 'Editar título da meta' : 'Título da nova meta'
          }}</label>
          <input id="goal-title" [formControl]="title" maxlength="255" required />
          <button type="submit" [disabled]="pending()">
            {{ editing() ? 'Salvar edição' : 'Adicionar meta' }}
          </button>
          @if (editing()) {
            <button class="secundario" type="button" (click)="cancelarEdicao()">
              Cancelar edição
            </button>
          }
        </form>
        <section class="painel">
          <h2>Metas cadastradas</h2>
          @if (pending()) {
            <p role="status">Aguarde…</p>
          }
          @if (error()) {
            <p role="alert">{{ error() }}</p>
          }
          @if (confirmacao()) {
            <p class="aviso sucesso" role="status">{{ confirmacao() }}</p>
          }
          @if (!pending() && !error() && goals().length === 0) {
            <p>Nenhuma meta cadastrada.</p>
          }
          <ul class="lista-metas">
            @for (goal of goals(); track goal.id) {
              <li>
                <div>
                  <strong>{{ goal.title }}</strong>
                  <div class="acoes">
                    @if (goal.completedAt) {
                      <span class="rotulo sucesso">Concluída</span>
                    } @else {
                      <span class="rotulo">Pendente</span>
                    }
                    @if (goal.developmentPlanId !== null) {
                      <span class="texto-suave">Do plano</span>
                    }
                  </div>
                </div>
                <div class="acoes">
                  @if (goal.developmentPlanId === null) {
                    <button
                      class="secundario"
                      type="button"
                      (click)="editar(goal)"
                      [disabled]="pending()"
                    >
                      Editar<span class="sr-only"> {{ goal.title }}</span>
                    </button>
                  }
                  @if (!goal.completedAt) {
                    <button type="button" (click)="concluir(goal)" [disabled]="pending()">
                      Concluir<span class="sr-only"> {{ goal.title }}</span>
                    </button>
                  }
                </div>
              </li>
            }
          </ul>
          @if (page() > 0) {
            <button type="button" (click)="carregar(page() - 1)" [disabled]="pending()">
              Anterior
            </button>
          }
          @if (hasNext()) {
            <button type="button" (click)="carregar(page() + 1)" [disabled]="pending()">
              Próxima
            </button>
          }
        </section>
      </div>
    </div>
  `,
})
export class PaginaMetas {
  private readonly api = inject(ApiMetas);
  protected readonly goals = signal<Meta[]>([]);
  protected readonly progress = signal<ProgressoMetas | null>(null);
  protected readonly title = new FormControl('', {
    nonNullable: true,
    validators: [Validators.required, Validators.maxLength(255)],
  });
  protected readonly editing = signal<Meta | null>(null);
  protected readonly page = signal(0);
  protected readonly hasNext = signal(false);
  protected readonly pending = signal(false);
  protected readonly error = signal('');
  protected readonly confirmacao = signal('');

  constructor() {
    this.carregar(0);
  }

  protected carregar(page: number): void {
    this.error.set('');
    this.pending.set(true);
    forkJoin({ list: this.api.listar(page), progress: this.api.consultarProgresso() })
      .pipe(finalize(() => this.pending.set(false)))
      .subscribe({
        next: ({ list, progress }) => {
          this.page.set(page);
          this.hasNext.set(list.hasNext);
          this.goals.set(list.items);
          this.progress.set(progress);
        },
        error: () => this.error.set('Não foi possível carregar as metas.'),
      });
  }

  protected editar(goal: Meta): void {
    this.confirmacao.set('');
    this.editing.set(goal);
    this.title.setValue(goal.title);
  }

  protected cancelarEdicao(): void {
    this.editing.set(null);
    this.title.reset();
  }

  protected salvar(): void {
    this.confirmacao.set('');
    const title = this.title.value.trim();
    if (this.title.invalid || !title) {
      this.error.set('Informe o título da meta.');
      return;
    }
    const current = this.editing();
    this.atualizarMeta(
      current ? this.api.renomear(current.id, title) : this.api.criar(title),
      current ? this.page() : 0,
      'Meta salva.',
    );
  }

  protected concluir(goal: Meta): void {
    this.atualizarMeta(this.api.concluir(goal.id), this.page(), 'Meta concluída.');
  }

  private atualizarMeta(request: Observable<Meta>, page: number, mensagem: string): void {
    this.error.set('');
    this.confirmacao.set('');
    this.pending.set(true);
    request.subscribe({
      next: () => {
        this.confirmacao.set(mensagem);
        this.cancelarEdicao();
        this.carregar(page);
      },
      error: () => {
        this.pending.set(false);
        this.error.set('Não foi possível salvar a meta.');
      },
    });
  }
}
