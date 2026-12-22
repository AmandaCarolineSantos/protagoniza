import { HttpErrorResponse } from '@angular/common/http';
import { Component, DestroyRef, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { distinctUntilChanged, finalize, Subscription } from 'rxjs';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { SituacaoProfissional, Perfil, ApiPerfil } from './profile-api';
import { ItemCatalogo, ApiHistoricoProfissional } from './history-api';

@Component({
  imports: [ReactiveFormsModule, RouterLink],
  styles: `
    .campo-curto input {
      max-width: 14rem;
    }
    .link-orientacao {
      margin-top: 1rem;
      margin-bottom: 0;
    }
  `,
  template: `
    <header class="cabecalho-pagina">
      <h1>Meu perfil</h1>
      @if (profile(); as current) {
        <p>{{ current.email }}</p>
      }
    </header>
    @if (profile(); as current) {
      @if (sugestaoAplicada() && !saved()) {
        <p class="aviso" role="status">
          Confira a profissão trazida da orientação e salve o perfil se desejar mantê-la.
        </p>
      }
      <form [formGroup]="form" (ngSubmit)="salvar()">
        <section class="painel" aria-labelledby="dados-perfil">
          <h2 id="dados-perfil">Informações pessoais</h2>
          <div class="grade-formulario">
            <div class="campo">
              <label for="profile-name">Nome</label>
              <input
                id="profile-name"
                formControlName="name"
                autocomplete="name"
                maxlength="150"
                required
              />
            </div>
          </div>
        </section>
        <section class="painel" aria-labelledby="dados-carreira">
          <h2 id="dados-carreira">Objetivo profissional</h2>
          <div class="grade-formulario">
            <div class="campo toda-linha">
              <label for="situation">Situação profissional (opcional)</label>
              <select id="situation" formControlName="employmentSituation">
                <option [ngValue]="null">Prefiro deixar em branco</option>
                <option value="FIRST_JOB">Primeiro emprego</option>
                <option value="RETURNING_TO_WORK">Recolocação na mesma área</option>
                <option value="CAREER_TRANSITION">Transição de carreira</option>
              </select>
            </div>
            @if (form.controls.employmentSituation.value === 'RETURNING_TO_WORK') {
              <div class="campo">
                <label for="months-away">Meses de afastamento (opcional)</label>
                <input id="months-away" type="number" formControlName="monthsAway" min="0" aria-describedby="meses-ajuda" />
                <small id="meses-ajuda">Deixe em branco se preferir. Informe 0 para registrar nenhum mês.</small>
              </div>
            }
            <div class="campo">
              <label for="previous-area">Área anterior (opcional)</label>
              <select id="previous-area" formControlName="previousCareerAreaId">
                <option [ngValue]="null">Sem seleção</option>
                @for (area of areas(); track area.id) {
                  <option [ngValue]="area.id">{{ area.name }}</option>
                }
              </select>
            </div>
            <div class="campo">
              <label for="desired-area">Área desejada (opcional)</label>
              <select id="desired-area" formControlName="desiredCareerAreaId">
                <option [ngValue]="null">Sem seleção</option>
                @for (area of areas(); track area.id) {
                  <option [ngValue]="area.id">{{ area.name }}</option>
                }
              </select>
            </div>
            @if (carregandoAreas()) {
              <p role="status" class="toda-linha">Carregando áreas…</p>
            }
            @if (moreAreas()) {
              <button type="button" [disabled]="carregandoAreas()" (click)="carregarAreas()">
                Carregar mais áreas
              </button>
            }
            @if (form.controls.desiredCareerAreaId.value) {
              <div class="campo">
                <label for="profession">Profissão desejada (opcional)</label>
                <select id="profession" formControlName="desiredProfessionId">
                  <option [ngValue]="null">Sem seleção</option>
                  @for (item of professions(); track item.id) {
                    <option [ngValue]="item.id">{{ item.name }}</option>
                  }
                </select>
                @if (carregandoProfissoes()) {
                  <small role="status">Carregando profissões…</small>
                }
                @if (moreProfessions()) {
                  <button
                    type="button"
                    [disabled]="carregandoProfissoes()"
                    (click)="carregarProfissoes()"
                  >
                    Carregar mais profissões
                  </button>
                }
              </div>
            }
          </div>
          <p class="link-orientacao"><a class="link-acao" routerLink="/orientacao">Explorar profissões pela orientação profissional</a></p>
        </section>
        <section class="painel campo campo-curto" aria-labelledby="dados-disponibilidade">
          <h2 id="dados-disponibilidade">Disponibilidade</h2>
          <label for="hours">Horas disponíveis por semana para capacitação (opcional)</label>
          <input id="hours" type="number" formControlName="weeklyLearningHours" min="0" max="168" />
        </section>
        <div class="acoes">
          <button type="submit" [disabled]="saving()">Salvar perfil</button>
          @if (saving()) {
            <span role="status">Salvando perfil…</span>
          }
        </div>
      </form>
      <section class="painel" aria-labelledby="dados-conta">
        <h2 id="dados-conta">Conta e privacidade</h2>
        <div class="acoes">
          <a routerLink="/privacidade">Aviso de privacidade</a>
          <a routerLink="/perfil/excluir-conta">Excluir minha conta</a>
        </div>
      </section>
    } @else if (!error()) {
      <p role="status">Carregando perfil…</p>
    }
    @if (error()) {
      <p role="alert">{{ error() }}</p>
    }
    @if (saved()) {
      <p class="aviso sucesso" role="status">Perfil salvo.</p>
    }
  `,
})
export class PaginaPerfil {
  private readonly api = inject(ApiPerfil);
  private readonly catalog = inject(ApiHistoricoProfissional);
  private readonly destruicao = inject(DestroyRef);
  private requisicaoProfissoes?: Subscription;
  private readonly inteiro = Validators.pattern(/^[0-9]+$/);
  private areaPage = 0;
  private professionPage = 0;
  protected readonly areas = signal<ItemCatalogo[]>([]);
  protected readonly professions = signal<ItemCatalogo[]>([]);
  protected readonly moreAreas = signal(false);
  protected readonly moreProfessions = signal(false);
  protected readonly carregandoAreas = signal(false);
  protected readonly carregandoProfissoes = signal(false);
  protected readonly profile = signal<Perfil | null>(null);
  protected readonly error = signal('');
  protected readonly saving = signal(false);
  protected readonly saved = signal(false);
  protected readonly sugestaoAplicada = signal(false);

  protected readonly form = new FormGroup({
    name: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.maxLength(150)],
    }),
    employmentSituation: new FormControl<SituacaoProfissional | null>(null),
    monthsAway: new FormControl<number | null>(null, [Validators.min(0), this.inteiro]),
    previousCareerAreaId: new FormControl<number | null>(null),
    desiredCareerAreaId: new FormControl<number | null>(null),
    desiredProfessionId: new FormControl<number | null>(null),
    weeklyLearningHours: new FormControl<number | null>(null, [
      Validators.min(0),
      Validators.max(168),
      this.inteiro,
    ]),
  });

  constructor() {
    const parametros = inject(ActivatedRoute).snapshot.queryParamMap;
    const areaSugerida = Number(parametros.get('areaSugerida'));
    const profissaoSugerida = Number(parametros.get('profissaoSugerida'));
    this.form.controls.desiredCareerAreaId.valueChanges
      .pipe(distinctUntilChanged(), takeUntilDestroyed(this.destruicao))
      .subscribe(() => this.alterarArea());
    this.api
      .consultar()
      .pipe(takeUntilDestroyed(this.destruicao))
      .subscribe({
        next: (profile) => {
          this.form.patchValue(profile, { emitEvent: false });
          if (
            Number.isSafeInteger(areaSugerida) &&
            areaSugerida > 0 &&
            Number.isSafeInteger(profissaoSugerida) &&
            profissaoSugerida > 0
          ) {
            this.form.patchValue(
              { desiredCareerAreaId: areaSugerida, desiredProfessionId: profissaoSugerida },
              { emitEvent: false },
            );
            this.sugestaoAplicada.set(true);
          }
          this.profile.set(profile);
          this.carregarAreas();
          this.carregarProfissoes();
        },
        error: () => this.error.set('Não foi possível carregar o perfil.'),
      });
  }

  protected carregarAreas(): void {
    if (this.carregandoAreas()) return;
    this.carregandoAreas.set(true);
    this.catalog
      .listarAreas(this.areaPage)
      .pipe(
        takeUntilDestroyed(this.destruicao),
        finalize(() => this.carregandoAreas.set(false)),
      )
      .subscribe({
        next: ({ items, hasNext }) => {
          this.areas.update((current) => [...current, ...items]);
          this.moreAreas.set(hasNext);
          this.areaPage++;
        },
        error: () => this.error.set('Não foi possível carregar as áreas profissionais.'),
      });
  }

  private alterarArea(): void {
    this.requisicaoProfissoes?.unsubscribe();
    this.form.controls.desiredProfessionId.setValue(null);
    this.professions.set([]);
    this.moreProfessions.set(false);
    this.professionPage = 0;
    this.carregarProfissoes();
  }

  protected carregarProfissoes(): void {
    const id = this.form.controls.desiredCareerAreaId.value;
    if (!id || this.carregandoProfissoes()) return;
    this.carregandoProfissoes.set(true);
    this.requisicaoProfissoes = this.catalog
      .listarProfissoes(id, this.professionPage)
      .pipe(
        takeUntilDestroyed(this.destruicao),
        finalize(() => this.carregandoProfissoes.set(false)),
      )
      .subscribe({
        next: ({ items, hasNext }) => {
          this.professions.update((current) => [...current, ...items]);
          this.moreProfessions.set(hasNext);
          this.professionPage++;
        },
        error: () => this.error.set('Não foi possível carregar as profissões.'),
      });
  }

  protected salvar(): void {
    if (this.saving()) return;
    this.saved.set(false);
    if (this.form.invalid) {
      this.error.set('Confira os campos do perfil.');
      return;
    }
    this.error.set('');
    this.saving.set(true);
    const values = this.form.getRawValue();
    this.api
      .salvar({
        ...values,
        monthsAway: values.employmentSituation === 'RETURNING_TO_WORK' ? values.monthsAway : null,
      })
      .pipe(
        takeUntilDestroyed(this.destruicao),
        finalize(() => this.saving.set(false)),
      )
      .subscribe({
        next: (profile) => {
          this.profile.set(profile);
          this.saved.set(true);
        },
        error: (error: HttpErrorResponse) =>
          this.error.set(error.error?.detail ?? 'Não foi possível salvar o perfil.'),
      });
  }
}
