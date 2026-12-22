import { HttpErrorResponse } from '@angular/common/http';
import { Component, DestroyRef, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { finalize } from 'rxjs';
import { Icone } from '../compartilhado/icone';
import { ItemCatalogo, ApiHistoricoProfissional } from './history-api';

@Component({
  imports: [ReactiveFormsModule, Icone],
  template: `
    <header class="cabecalho-pagina">
      <h1>Currículo e competências</h1>
      <p>
        Selecione competências manualmente ou analise seu currículo e revise as sugestões antes de
        salvar.
      </p>
    </header>
    <div class="empilhado">
      <section class="painel">
        <h2>Analisar currículo (opcional)</h2>
        <div class="area-upload">
          <span class="icone-painel"><app-icone nome="upload" /></span>
          <label for="resume">Selecionar currículo em PDF</label>
          <p id="regra-curriculo" class="texto-suave">
            Até 2 MiB e 10 páginas com texto selecionável. Usamos o arquivo durante a análise. O PDF original não é armazenado permanentemente.
          </p>
          <input
            #resume
            id="resume"
            type="file"
            accept="application/pdf,.pdf"
            aria-describedby="regra-curriculo"
            [disabled]="busy()"
          />
          <button
            type="button"
            [disabled]="busy() || !loaded()"
            (click)="analisar(resume.files?.item(0)); resume.value = ''"
          >
            Analisar PDF
          </button>
          @if (analisando()) {
            <p role="status">Processando currículo…</p>
          }
        </div>
        @if (suggestions(); as matches) {
          <h3>Sugestões do currículo</h3>
          @if (matches.length === 0) {
            <p>Nenhuma competência do catálogo foi encontrada no texto.</p>
          }
          @for (skill of matches; track skill.id) {
            <label class="check"
              ><input
                type="checkbox"
                [checked]="selected().has(skill.id)"
                [disabled]="busy() || (limiteAtingido() && !selected().has(skill.id))"
                (change)="alternarSelecao(skill)"
              />
              {{ skill.name }}</label
            >
          }
        }
      </section>
      <div class="grade-dupla">
        <section class="painel">
          <h2>Selecionar competências no catálogo</h2>
          <form (submit)="$event.preventDefault(); buscar()">
            <label for="busca-competencias">Nome ou sinônimo da competência</label>
            <input id="busca-competencias" type="search" [formControl]="busca" maxlength="150" />
            <button type="submit" [disabled]="!loaded() || busy()">Buscar</button>
          </form>
          @if (catalogoCarregado() && items().length === 0) {
            @if (buscaAplicada()) {
              <p role="status">Nenhuma competência encontrada para esta busca.</p>
            } @else {
              <p>O catálogo ainda não tem competências cadastradas.</p>
            }
          }
          @for (skill of items(); track skill.id) {
            <label class="check"
              ><input
                type="checkbox"
                [checked]="selected().has(skill.id)"
                [disabled]="!loaded() || busy() || (limiteAtingido() && !selected().has(skill.id))"
                (change)="alternarSelecao(skill)"
              />
              {{ skill.name }}</label
            >
          }
          @if (hasNext()) {
            <button type="button" [disabled]="busy()" (click)="carregarMais()">
              Carregar mais
            </button>
          }
        </section>
        <section class="painel">
          @if (loaded()) {
            <h2>Competências selecionadas ({{ selecionadas().length }})</h2>
            @if (limiteAtingido()) {
              <p role="status">Limite de 100 competências atingido.</p>
            }
            @if (selecionadas().length === 0) {
              <p>Nenhuma competência selecionada.</p>
            } @else {
              <ul class="lista-simples">
                @for (skill of selecionadas(); track skill.id) {
                  <li class="linha-lista">
                    {{ skill.name }}
                    <button
                      class="secundario"
                      type="button"
                      [disabled]="busy()"
                      (click)="alternarSelecao(skill)"
                    >
                      Remover<span class="sr-only"> {{ skill.name }}</span>
                    </button>
                  </li>
                }
              </ul>
            }
          }
          <p>
            <button type="button" [disabled]="!alterada() || busy()" (click)="salvar()">
              Salvar seleção
            </button>
          </p>
        </section>
      </div>
      @if ((busy() && !analisando()) || carregandoSelecao()) {
        <p role="status">Aguarde…</p>
      }
      @if (saved()) {
        <p class="aviso sucesso" role="status">Competências salvas.</p>
      }
    </div>
    @if (error()) {
      <p role="alert">{{ error() }}</p>
      @if (!loaded() && !carregandoSelecao()) {
        <button type="button" (click)="carregarSelecao()">Tentar novamente</button>
      }
    }
  `,
})
export class PaginaCompetencias {
  private readonly api = inject(ApiHistoricoProfissional);
  private readonly destruicao = inject(DestroyRef);
  private readonly salvas = signal<Set<number>>(new Set());
  private page = 0;
  protected readonly busca = new FormControl('', { nonNullable: true });
  protected readonly buscaAplicada = signal('');
  protected readonly items = signal<ItemCatalogo[]>([]);
  protected readonly suggestions = signal<ItemCatalogo[] | null>(null);
  protected readonly selected = signal(new Map<number, ItemCatalogo>());
  protected readonly selecionadas = computed(() => [...this.selected().values()]);
  protected readonly limiteAtingido = computed(() => this.selected().size >= 100);
  protected readonly alterada = computed(() => {
    const selecao = this.selected();
    const salvas = this.salvas();
    return selecao.size !== salvas.size || this.selecionadas().some(({ id }) => !salvas.has(id));
  });
  protected readonly carregandoSelecao = signal(false);
  protected readonly catalogoCarregado = signal(false);
  protected readonly loaded = signal(false);
  protected readonly busy = signal(false);
  protected readonly analisando = signal(false);
  protected readonly hasNext = signal(false);
  protected readonly saved = signal(false);
  protected readonly error = signal('');

  constructor() {
    this.carregarSelecao();
  }

  protected carregarSelecao(): void {
    this.error.set('');
    this.carregandoSelecao.set(true);
    this.api
      .consultarCompetenciasSelecionadas()
      .pipe(
        takeUntilDestroyed(this.destruicao),
        finalize(() => this.carregandoSelecao.set(false)),
      )
      .subscribe({
        next: ({ skillIds, items }) => {
          this.aplicarSelecaoSalva(skillIds, items);
          this.loaded.set(true);
          this.carregarMais();
        },
        error: () => this.error.set('Não foi possível carregar as competências informadas.'),
      });
  }

  protected buscar(): void {
    if (!this.loaded() || this.busy()) return;
    this.buscaAplicada.set(this.busca.value.trim());
    this.items.set([]);
    this.hasNext.set(false);
    this.catalogoCarregado.set(false);
    this.page = 0;
    this.carregarMais();
  }

  protected carregarMais(): void {
    this.error.set('');
    this.busy.set(true);
    this.api
      .listarCompetenciasCatalogo(this.page, this.buscaAplicada())
      .pipe(
        takeUntilDestroyed(this.destruicao),
        finalize(() => this.busy.set(false)),
      )
      .subscribe({
        next: ({ items, hasNext }) => {
          this.items.update((current) => [...current, ...items]);
          this.hasNext.set(hasNext);
          this.catalogoCarregado.set(true);
          this.page++;
        },
        error: () => this.error.set('Não foi possível carregar o catálogo de competências.'),
      });
  }

  protected alternarSelecao(skill: ItemCatalogo): void {
    const values = new Map(this.selected());
    if (values.has(skill.id)) {
      values.delete(skill.id);
    } else {
      if (values.size >= 100) {
        this.error.set('Selecione até 100 competências.');
        return;
      }
      values.set(skill.id, skill);
    }
    this.selected.set(values);
    this.error.set('');
    this.saved.set(false);
  }

  protected analisar(file: File | null | undefined): void {
    if (!file || file.size > 2 * 1024 * 1024) {
      this.error.set('Selecione um PDF de até 2 MB.');
      return;
    }
    this.error.set('');
    this.saved.set(false);
    this.suggestions.set(null);
    this.analisando.set(true);
    this.busy.set(true);
    this.api
      .analisarCurriculo(file)
      .pipe(
        takeUntilDestroyed(this.destruicao),
        finalize(() => {
          this.analisando.set(false);
          this.busy.set(false);
        }),
      )
      .subscribe({
        next: ({ skills }) => this.suggestions.set(skills),
        error: (error: HttpErrorResponse) =>
          this.error.set(error.status === 429
            ? 'Você atingiu o limite de envios. Aguarde um pouco e tente novamente.'
            : error.error?.detail ?? 'Não foi possível analisar o PDF.'),
      });
  }

  protected salvar(): void {
    if (!this.alterada() || this.busy()) return;
    this.error.set('');
    this.saved.set(false);
    this.busy.set(true);
    this.api
      .salvarCompetencias([...this.selected().keys()])
      .pipe(
        takeUntilDestroyed(this.destruicao),
        finalize(() => this.busy.set(false)),
      )
      .subscribe({
        next: ({ skillIds, items }) => {
          this.aplicarSelecaoSalva(skillIds, items);
          this.saved.set(true);
        },
        error: (error: HttpErrorResponse) =>
          this.error.set(error.error?.detail ?? 'Não foi possível salvar as competências.'),
      });
  }

  private aplicarSelecaoSalva(ids: number[], items: ItemCatalogo[]): void {
    this.salvas.set(new Set(ids));
    this.selected.set(new Map(items.map((skill) => [skill.id, skill])));
  }
}
