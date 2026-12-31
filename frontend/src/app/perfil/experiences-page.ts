import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Experiencia, ApiHistoricoProfissional } from './history-api';

@Component({
  imports: [ReactiveFormsModule],
  template: `
    <header class="cabecalho-pagina">
      <h1>Experiências profissionais</h1>
      <p>Esta seção é opcional, inclusive para quem busca o primeiro emprego.</p>
    </header>
    <div class="grade-dupla">
      <form class="painel" [formGroup]="form" (ngSubmit)="salvar()">
        <h2>{{ editing() ? 'Editar experiência' : 'Adicionar experiência' }}</h2>
        <label for="role">Cargo ou função</label>
        <input
          id="role"
          formControlName="role"
          maxlength="150"
          placeholder="Ex.: Analista Administrativa, Desenvolvedora Java"
          required
        />
        <label for="organization">Empresa ou organização (opcional)</label>
        <input
          id="organization"
          formControlName="organization"
          maxlength="150"
          placeholder="Ex.: Banco Exemplo, Hospital São Lucas"
        />
        <label for="from">Data de início (opcional)</label>
        <input id="from" formControlName="startedOn" type="date" />
        <label for="to">Data de término (opcional)</label>
        <input id="to" formControlName="endedOn" type="date" />
        <label for="description">Descrição (opcional)</label>
        <textarea id="description" formControlName="description" maxlength="4000"></textarea>
        <button type="submit" [disabled]="busy()">
          {{ editing() ? 'Salvar edição' : 'Adicionar experiência' }}
        </button>
        @if (editing()) {
          <button class="secundario" type="button" (click)="limpar()">Cancelar edição</button>
        }
      </form>
      <section class="painel">
        <h2>Experiências cadastradas</h2>
        @if (busy()) {
          <p role="status">Aguarde…</p>
        }
        @if (error()) {
          <p role="alert">{{ error() }}</p>
        }
        @if (salva()) {
          <p class="aviso sucesso" role="status">{{ mensagemSucesso() }}</p>
        }
        @if (!busy() && !error() && items().length === 0) {
          <p>Nenhuma experiência cadastrada.</p>
        }
        <ul class="lista-simples">
          @for (item of items(); track item.id) {
            <li class="linha-lista">
              <span
                ><strong>{{ item.role }}</strong>
                @if (item.organization) {
                  <span> · {{ item.organization }}</span>
                }
              </span>
              <div class="acoes">
                @if (confirmandoExclusaoId() === item.id) {
                  <button
                    type="button"
                    class="perigo"
                    [disabled]="busy()"
                    (click)="confirmarExclusao(item)"
                  >
                    Confirmar exclusão
                  </button>
                  <button
                    class="secundario"
                    type="button"
                    [disabled]="busy()"
                    (click)="confirmandoExclusaoId.set(null)"
                  >
                    Cancelar
                  </button>
                } @else {
                  <button class="secundario" type="button" [disabled]="busy()" (click)="editar(item)">
                    Editar<span class="sr-only"> {{ item.role }}</span>
                  </button>
                  <button
                    class="secundario"
                    type="button"
                    [disabled]="busy()"
                    (click)="solicitarExclusao(item)"
                  >
                    Excluir<span class="sr-only"> {{ item.role }}</span>
                  </button>
                }
              </div>
            </li>
          }
        </ul>
        @if (page() > 0) {
          <button type="button" [disabled]="busy()" (click)="carregar(page() - 1)">Anterior</button>
        }
        @if (hasNext()) {
          <button type="button" [disabled]="busy()" (click)="carregar(page() + 1)">Próxima</button>
        }
      </section>
    </div>
  `,
})
export class PaginaExperiencias {
  private readonly api = inject(ApiHistoricoProfissional);
  private readonly builder = inject(FormBuilder).nonNullable;
  protected readonly items = signal<Experiencia[]>([]);
  protected readonly editing = signal<Experiencia | null>(null);
  protected readonly busy = signal(false);
  protected readonly error = signal('');
  protected readonly salva = signal(false);
  protected readonly mensagemSucesso = signal('Experiência salva.');
  protected readonly confirmandoExclusaoId = signal<number | null>(null);
  protected readonly page = signal(0);
  protected readonly hasNext = signal(false);
  protected readonly form = this.builder.group({
    role: ['', [Validators.required, Validators.maxLength(150)]],
    organization: '',
    startedOn: '',
    endedOn: '',
    description: '',
  });

  constructor() {
    this.carregar(0);
  }

  protected carregar(page: number): void {
    this.error.set('');
    this.busy.set(true);
    this.api.listarExperiencias(page).subscribe({
      next: ({ items, hasNext }) => {
        this.items.set(items);
        this.hasNext.set(hasNext);
        this.page.set(page);
        this.busy.set(false);
      },
      error: () => {
        this.error.set('Não foi possível carregar as experiências.');
        this.busy.set(false);
      },
    });
  }

  protected editar(experience: Experiencia): void {
    this.salva.set(false);
    this.editing.set(experience);
    this.form.setValue({
      role: experience.role,
      organization: experience.organization ?? '',
      startedOn: experience.startedOn ?? '',
      endedOn: experience.endedOn ?? '',
      description: experience.description ?? '',
    });
  }

  protected limpar(): void {
    this.editing.set(null);
    this.form.reset();
  }

  protected solicitarExclusao(experience: Experiencia): void {
    this.salva.set(false);
    this.error.set('');
    this.confirmandoExclusaoId.set(experience.id);
  }

  protected confirmarExclusao(experience: Experiencia): void {
    this.error.set('');
    this.busy.set(true);
    this.api.removerExperiencia(experience.id).subscribe({
      next: () => {
        if (this.editing()?.id === experience.id) {
          this.limpar();
        }
        this.confirmandoExclusaoId.set(null);
        this.mensagemSucesso.set('Experiência excluída. Seu currículo refletirá a alteração.');
        this.salva.set(true);
        const proximaPagina = this.items().length === 1 && this.page() > 0 ? this.page() - 1 : this.page();
        this.carregar(proximaPagina);
      },
      error: (error: HttpErrorResponse) => {
        this.error.set(error.error?.detail ?? 'Não foi possível excluir a experiência.');
        this.busy.set(false);
      },
    });
  }

  protected salvar(): void {
    this.salva.set(false);
    if (this.form.invalid) {
      this.error.set('Informe o cargo ou função.');
      return;
    }
    this.error.set('');
    this.busy.set(true);
    const current = this.editing();
    const { role, organization, startedOn, endedOn, description } = this.form.getRawValue();
    this.api
      .salvarExperiencia(
        {
          role,
          organization: organization || null,
          startedOn: startedOn || null,
          endedOn: endedOn || null,
          description: description || null,
        },
        current?.id,
      )
      .subscribe({
        next: () => {
          this.mensagemSucesso.set('Experiência salva.');
          this.salva.set(true);
          this.limpar();
          this.carregar(current ? this.page() : 0);
        },
        error: (error: HttpErrorResponse) => {
          this.error.set(error.error?.detail ?? 'Não foi possível salvar a experiência.');
          this.busy.set(false);
        },
      });
  }
}
