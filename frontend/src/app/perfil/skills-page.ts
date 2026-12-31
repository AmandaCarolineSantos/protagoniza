import { HttpErrorResponse } from '@angular/common/http';
import { Component, DestroyRef, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormControl, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { finalize } from 'rxjs';
import { Icone } from '../compartilhado/icone';
import {
  ApiHistoricoProfissional,
  CompetenciaAnalisada,
  ConfiabilidadeDado,
  ItemCatalogo,
  ResultadoAnaliseCurriculo,
} from './history-api';

interface ExperienciaEditavel {
  selecionada: boolean;
  role: string;
  organization: string;
  startedOn: string;
  endedOn: string;
  empregoAtual: boolean;
  periodoTexto: string | null;
  description: string;
  confiabilidade: ConfiabilidadeDado;
  aviso: string | null;
  possivelDuplicidade: boolean;
  experienciaExistenteId: number | null;
  atualizarExistente: boolean;
}

@Component({
  imports: [ReactiveFormsModule, FormsModule, RouterLink, Icone],
  template: `
    <header class="cabecalho-pagina">
      <h1>Currículo e competências</h1>
      <p>
        Selecione competências manualmente ou analise seu currículo em PDF para revisar competências
        e importar experiências antes de salvar.
      </p>
    </header>
    <div class="empilhado">
      <section class="painel">
        <div class="cabecalho-secao-inline">
          <h2>Analisar currículo (opcional)</h2>
          <a class="botao secundario" routerLink="/curriculo">Abrir Meu currículo</a>
        </div>
        <div class="area-upload">
          <span class="icone-painel"><app-icone nome="upload" /></span>
          <label for="resume">Selecionar currículo em PDF</label>
          <p id="regra-curriculo" class="texto-suave">
            Até 2 MiB e 10 páginas com texto selecionável. Usamos o arquivo apenas durante a
            análise. O PDF original não é armazenado permanentemente.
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
          <div class="bloco-revisao-curriculo">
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

            @if (competenciasRevisao().length > 0) {
              <div class="aviso-revisao">
                <p><strong>Necessita de confirmação (contexto negativo ou interesse futuro):</strong></p>
                @for (item of competenciasRevisao(); track item.id) {
                  <label class="check">
                    <input
                      type="checkbox"
                      [checked]="selected().has(item.id)"
                      [disabled]="busy() || (limiteAtingido() && !selected().has(item.id))"
                      (change)="alternarSelecao({ id: item.id, name: item.name })"
                    />
                    {{ item.name }}
                    <span class="texto-suave"> — {{ item.observacao }}</span>
                  </label>
                }
              </div>
            }
          </div>
        }

        @if (analiseEstruturada(); as resultado) {
          <div class="bloco-revisao-curriculo" aria-label="Revisão estruturada do currículo">
            @if (resultado.avisos && resultado.avisos.length > 0) {
              <ul class="lista-simples">
                @for (aviso of resultado.avisos; track aviso) {
                  <li class="texto-suave">{{ aviso }}</li>
                }
              </ul>
            }

            @if (experienciasRevisao().length > 0) {
              <div class="secao-importacao-exp">
                <div class="cabecalho-secao-inline">
                  <h3>Experiências identificadas ({{ experienciasRevisao().length }})</h3>
                  <span class="texto-suave">Revise, edite e escolha quais importar para o seu perfil.</span>
                </div>

                @for (exp of experienciasRevisao(); track $index) {
                  <article class="cartao-revisao-exp">
                    <div class="cabecalho-cartao-exp">
                      <label class="check">
                        <input
                          type="checkbox"
                          [(ngModel)]="exp.selecionada"
                          [name]="'exp-sel-' + $index"
                        />
                        <strong>Importar esta experiência</strong>
                      </label>
                      <span class="selo-confiabilidade" [attr.data-nivel]="exp.confiabilidade">
                        {{ rotuloConfiabilidade(exp.confiabilidade) }}
                      </span>
                    </div>

                    @if (exp.aviso) {
                      <p class="texto-alerta-suave">{{ exp.aviso }}</p>
                    }
                    @if (exp.periodoTexto) {
                      <p class="texto-suave">Período encontrado no PDF: {{ exp.periodoTexto }}</p>
                    }
                    @if (exp.possivelDuplicidade && exp.experienciaExistenteId) {
                      <label class="check">
                        <input
                          type="checkbox"
                          [(ngModel)]="exp.atualizarExistente"
                          [name]="'exp-upd-' + $index"
                        />
                        Atualizar a experiência existente (desmarcado mantém a atual sem duplicar)
                      </label>
                    }

                    <div class="grade-campos-exp">
                      <div>
                        <label [for]="'exp-role-' + $index">Cargo ou função</label>
                        <input
                          [id]="'exp-role-' + $index"
                          type="text"
                          maxlength="150"
                          [(ngModel)]="exp.role"
                          [name]="'exp-role-' + $index"
                        />
                      </div>
                      <div>
                        <label [for]="'exp-org-' + $index">Empresa ou organização</label>
                        <input
                          [id]="'exp-org-' + $index"
                          type="text"
                          maxlength="150"
                          [(ngModel)]="exp.organization"
                          [name]="'exp-org-' + $index"
                        />
                      </div>
                    </div>
                    <div class="acoes-inline">
                      <button
                        type="button"
                        class="secundario"
                        (click)="inverterCargoEmpresa(exp)"
                      >
                        Inverter cargo e empresa
                      </button>
                    </div>
                    <div class="grade-campos-exp">
                      <div>
                        <label [for]="'exp-start-' + $index">Data de início</label>
                        <input
                          [id]="'exp-start-' + $index"
                          type="date"
                          [(ngModel)]="exp.startedOn"
                          [name]="'exp-start-' + $index"
                        />
                      </div>
                      <div>
                        <label [for]="'exp-end-' + $index">Data de término</label>
                        <input
                          [id]="'exp-end-' + $index"
                          type="date"
                          [disabled]="exp.empregoAtual"
                          [(ngModel)]="exp.endedOn"
                          [name]="'exp-end-' + $index"
                        />
                      </div>
                    </div>
                    <label class="check">
                      <input
                        type="checkbox"
                        [(ngModel)]="exp.empregoAtual"
                        [name]="'exp-atual-' + $index"
                        (change)="exp.empregoAtual && (exp.endedOn = '')"
                      />
                      Emprego atual
                    </label>
                    <label [for]="'exp-desc-' + $index">Descrição das atividades</label>
                    <textarea
                      [id]="'exp-desc-' + $index"
                      maxlength="4000"
                      rows="3"
                      [(ngModel)]="exp.description"
                      [name]="'exp-desc-' + $index"
                    ></textarea>
                  </article>
                }

                <div class="acoes-inline">
                  <button
                    type="button"
                    [disabled]="importandoExperiencias() || !haExperienciaSelecionada()"
                    (click)="importarExperienciasSelecionadas()"
                  >
                    Adicionar experiências selecionadas
                  </button>
                  <button
                    type="button"
                    class="secundario"
                    [disabled]="importandoExperiencias()"
                    (click)="cancelarImportacao()"
                  >
                    Cancelar importação
                  </button>
                </div>
              </div>
            }

            @if (mensagemImportacao()) {
              <p class="aviso sucesso" role="status">
                {{ mensagemImportacao() }}
                <a routerLink="/perfil/experiencias">Ver em Experiências profissionais</a>
              </p>
            }

            @if ((resultado.formacoes?.length ?? 0) > 0 || (resultado.idiomas?.length ?? 0) > 0 || (resultado.certificacoes?.length ?? 0) > 0) {
              <div class="resumo-outras-secoes">
                <h3>Outras informações identificadas no PDF</h3>
                @if (resultado.formacoes && resultado.formacoes.length > 0) {
                  <p>
                    <strong>Formação ({{ resultado.formacoes.length }}):</strong>
                    @for (f of resultado.formacoes; track $index) {
                      <span>{{ f.course || 'Curso' }}{{ f.institution ? ' — ' + f.institution : '' }}; </span>
                    }
                  </p>
                }
                @if (resultado.certificacoes && resultado.certificacoes.length > 0) {
                  <p>
                    <strong>Cursos e certificações ({{ resultado.certificacoes.length }}):</strong>
                    @for (c of resultado.certificacoes; track $index) {
                      <span>{{ c.name }}; </span>
                    }
                  </p>
                }
                @if (resultado.idiomas && resultado.idiomas.length > 0) {
                  <p>
                    <strong>Idiomas ({{ resultado.idiomas.length }}):</strong>
                    @for (l of resultado.idiomas; track $index) {
                      <span>{{ l.language }}{{ l.level ? ' (' + l.level + ')' : '' }}; </span>
                    }
                  </p>
                }
                <p class="texto-suave">
                  Você pode cadastrar e revisar sua formação, certificações e idiomas na área
                  <a routerLink="/curriculo">Meu currículo</a>.
                </p>
              </div>
            }
          </div>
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
  protected readonly analiseEstruturada = signal<ResultadoAnaliseCurriculo | null>(null);
  protected readonly competenciasRevisao = signal<CompetenciaAnalisada[]>([]);
  protected readonly experienciasRevisao = signal<ExperienciaEditavel[]>([]);
  protected readonly importandoExperiencias = signal(false);
  protected readonly mensagemImportacao = signal('');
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
    this.mensagemImportacao.set('');
    this.suggestions.set(null);
    this.analiseEstruturada.set(null);
    this.competenciasRevisao.set([]);
    this.experienciasRevisao.set([]);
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
        next: (resultado) => {
          this.suggestions.set(resultado.skills);
          this.analiseEstruturada.set(resultado);
          this.competenciasRevisao.set(
            (resultado.competenciasDetalhadas ?? []).filter((c) => c.confiabilidade === 'REVISAO'),
          );
          this.experienciasRevisao.set(
            (resultado.experiencias ?? []).map((exp) => ({
              selecionada: !exp.possivelDuplicidade,
              role: exp.role ?? '',
              organization: exp.organization ?? '',
              startedOn: exp.startedOn ?? '',
              endedOn: exp.endedOn ?? '',
              empregoAtual: exp.empregoAtual,
              periodoTexto: exp.periodoTexto,
              description: exp.description ?? '',
              confiabilidade: exp.confiabilidade,
              aviso: exp.aviso,
              possivelDuplicidade: exp.possivelDuplicidade,
              experienciaExistenteId: exp.experienciaExistenteId,
              atualizarExistente: false,
            })),
          );
        },
        error: (error: HttpErrorResponse) =>
          this.error.set(
            error.status === 429
              ? 'Você atingiu o limite de envios. Aguarde um pouco e tente novamente.'
              : error.error?.detail ?? 'Não foi possível analisar o PDF.',
          ),
      });
  }

  protected haExperienciaSelecionada(): boolean {
    return this.experienciasRevisao().some((exp) => exp.selecionada && exp.role.trim().length > 0);
  }

  protected importarExperienciasSelecionadas(): void {
    const escolhidas = this.experienciasRevisao().filter((exp) => exp.selecionada);
    if (escolhidas.length === 0) return;
    if (escolhidas.some((exp) => !exp.role.trim())) {
      this.error.set('Informe o cargo de todas as experiências selecionadas antes de importar.');
      return;
    }
    this.error.set('');
    this.mensagemImportacao.set('');
    this.importandoExperiencias.set(true);
    this.api
      .importarExperiencias(
        escolhidas.map((exp) => ({
          role: exp.role.trim(),
          organization: exp.organization.trim() || null,
          startedOn: exp.startedOn || null,
          endedOn: exp.empregoAtual ? null : exp.endedOn || null,
          description: exp.description.trim() || null,
          substituirId: exp.atualizarExistente ? exp.experienciaExistenteId : null,
        })),
      )
      .pipe(
        takeUntilDestroyed(this.destruicao),
        finalize(() => this.importandoExperiencias.set(false)),
      )
      .subscribe({
        next: ({ importadas, atualizadas, ignoradasPorDuplicidade }) => {
          const partes: string[] = [];
          if (importadas.length > 0) {
            partes.push(`${importadas.length} experiência(s) adicionada(s)/atualizada(s)`);
          }
          if (atualizadas > 0) {
            partes.push(`${atualizadas} atualizada(s)`);
          }
          if (ignoradasPorDuplicidade > 0) {
            partes.push(`${ignoradasPorDuplicidade} ignorada(s) por já existirem`);
          }
          this.mensagemImportacao.set(
            partes.length > 0 ? `Importação concluída: ${partes.join(', ')}.` : 'Nenhuma experiência nova foi adicionada.',
          );
          this.experienciasRevisao.set([]);
        },
        error: (error: HttpErrorResponse) =>
          this.error.set(error.error?.detail ?? 'Não foi possível importar as experiências selecionadas.'),
      });
  }

  protected cancelarImportacao(): void {
    this.experienciasRevisao.set([]);
    this.mensagemImportacao.set('');
  }

  protected inverterCargoEmpresa(exp: ExperienciaEditavel): void {
    const cargoAtual = exp.role;
    exp.role = exp.organization;
    exp.organization = cargoAtual;
  }

  protected rotuloConfiabilidade(nivel: ConfiabilidadeDado): string {
    switch (nivel) {
      case 'IDENTIFICADA':
        return 'Informação identificada';
      case 'INCOMPLETA':
        return 'Informação incompleta';
      default:
        return 'Necessita de revisão';
    }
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
