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
  ApiCapacitacao,
  EstimativaPlano,
  FiltrosCursos,
  Oportunidade,
  PreviaPlano,
  formatarCargaHoraria,
  formatarDataCivil,
  rotuloCertificado,
} from './learning-api';

@Component({
  imports: [ReactiveFormsModule, CartaoCurso],
  styles: `
    .grade-filtros-cursos {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 0.75rem;
    }
    @media (max-width: 42rem) {
      .grade-filtros-cursos {
        grid-template-columns: minmax(0, 1fr);
      }
    }
  `,
  template: `
    <header class="cabecalho-pagina">
      <h1>Cursos gratuitos</h1>
      <p>
        Cursos com acesso gratuito. A situação do certificado e os prazos constam em cada card. As
        condições das ofertas externas podem mudar e devem ser confirmadas na instituição de origem.
      </p>
    </header>
    <div class="empilhado">
      <form class="painel" [formGroup]="filtros" (ngSubmit)="filtrar()">
        <div class="grade-filtros-cursos">
          <div class="campo">
            <label for="filtro-curso">Filtrar por competência</label>
            <select id="filtro-curso" formControlName="competencia">
              <option [ngValue]="null">Todas as competências</option>
              @for (item of competencias(); track item.id) {
                <option [ngValue]="item.id">{{ item.name }}</option>
              }
            </select>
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
        </div>
        @if (carregandoCompetencias()) {
          <p role="status">Carregando competências…</p>
        }
        @if (erroCompetencias()) {
          <p role="alert">{{ erroCompetencias() }}</p>
        }
      </form>
      @if (loading()) {
        <p role="status">Carregando cursos…</p>
      }
      @if (error()) {
        <p role="alert">{{ error() }}</p>
      }
      @if (!loading() && !error() && total() !== null) {
        <p class="aviso" role="status">
          @if (filtroAplicado().availableOnly === false) {
            <strong>{{ total() }}</strong> oferta(s) cadastrada(s) (incluindo encerradas) em
            <strong>{{ instituicoes().length }}</strong> instituição(ões).
          } @else {
            <strong>{{ total() }}</strong> oferta(s) gratuita(s) disponível(is) em
            <strong>{{ instituicoes().length }}</strong> instituição(ões) com inscrições abertas.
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
          <li><app-cartao-curso [curso]="course" /></li>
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
  protected readonly filtros = new FormGroup({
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
  protected readonly filtroAplicado = signal<FiltrosCursos>({
    skillId: null,
    institution: null,
    freeCertificate: false,
    availableOnly: true,
  });
  protected readonly haFiltroAtivo = computed(() => {
    const f = this.filtroAplicado();
    return Boolean(f.skillId || f.institution || f.freeCertificate || f.availableOnly === false);
  });
  protected readonly courses = signal<Curso[]>([]);
  protected readonly total = signal<number | null>(null);
  protected readonly page = signal(0);
  protected readonly hasNext = signal(false);
  protected readonly loading = signal(false);
  protected readonly error = signal('');

  constructor() {
    this.carregar(0);
    this.carregarCompetencias();
    this.carregarInstituicoes(true);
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
      .listarCompetenciasCatalogo(this.paginaCompetencias, '')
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
    this.carregar(0, {
      skillId: this.filtros.controls.competencia.value,
      institution: this.filtros.controls.instituicao.value,
      freeCertificate: this.filtros.controls.certificadoGratuito.value,
      availableOnly: somenteAbertos,
    });
  }

  protected limparFiltros(): void {
    const mudouDisponibilidade = this.filtroAplicado().availableOnly === false;
    this.filtros.reset({
      competencia: null,
      instituicao: null,
      certificadoGratuito: false,
      somenteAbertos: true,
    });
    if (mudouDisponibilidade) {
      this.carregarInstituicoes(true);
    }
    this.carregar(0, {
      skillId: null,
      institution: null,
      freeCertificate: false,
      availableOnly: true,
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
        next: ({ items, hasNext, total }) => {
          this.courses.set(items);
          this.total.set(total ?? items.length);
          this.hasNext.set(hasNext);
          this.page.set(page);
          this.filtroAplicado.set(filtros);
        },
        error: () => this.error.set('Não foi possível carregar os cursos.'),
      });
  }
}

@Component({
  imports: [RouterLink, EstadoInscricaoCurso],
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
      .resumo-plano {
        grid-template-columns: minmax(0, 1fr);
      }
    }
  `,
  template: `
    <header class="cabecalho-pagina">
      <h1>Meu plano de desenvolvimento</h1>
      <p>
        Acompanhe as competências necessárias para sua profissão desejada, selecione cursos apenas
        para estimar seu tempo de estudo e gere suas metas. Acessar um curso não conclui uma meta
        automaticamente — você registra cada conquista em Minhas metas.
      </p>
    </header>
    @if (preview(); as plan) {
      <div class="empilhado">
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
            <h2>Estimativa de estudo</h2>
            <p class="texto-suave">
              A estimativa considera apenas os cursos selecionados com carga horária conhecida.
            </p>
            @if (!plan.courses.length) {
              <p>
                Ainda não existem cursos gratuitos associados para estimar o tempo de estudo. Suas
                competências e metas continuam disponíveis normalmente.
              </p>
            } @else if (selecionados().size === 0) {
              <p>Marque cursos abaixo para calcular o tempo estimado de estudo.</p>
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
          <h2>Competências a desenvolver</h2>
          @if (plan.missingSkills.length === 0) {
            <p>Todas as competências do catálogo para essa profissão foram informadas.</p>
          } @else {
            <ul class="lista-competencias-plano">
              @for (skill of plan.missingSkills; track skill.id) {
                <li class="item-competencia">
                  <h3>{{ skill.name }}</h3>
                  @if (
                    plan.skillsWithExpiredOffers?.includes(skill.id) &&
                    cursosDaCompetencia(plan, skill.id).length > 0
                  ) {
                    <p class="aviso-sem-curso">
                      Alguma oferta anterior para esta competência encerrou inscrições. Confira
                      abaixo as alternativas gratuitas atualmente abertas.
                    </p>
                  }
                  <ul class="lista-cursos-competencia">
                    @for (course of cursosDaCompetencia(plan, skill.id); track course.id) {
                      <li class="curso-plano">
                        <input
                          class="curso-plano-check"
                          type="checkbox"
                          [attr.aria-label]="'Incluir ' + course.title + ' na estimativa'"
                          [checked]="selecionados().has(course.id)"
                          [disabled]="course.enrollmentOpen === false"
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
                          </div>
                        </div>
                      </li>
                    } @empty {
                      <li class="aviso-sem-curso">
                        @if (plan.skillsWithExpiredOffers?.includes(skill.id)) {
                          As ofertas gratuitas cadastradas anteriormente para esta competência estão
                          com inscrições encerradas no momento. Sua meta continua preservada.
                        } @else {
                          Ainda não existem cursos gratuitos disponíveis para esta competência. Você
                          ainda pode gerar e acompanhar a meta correspondente.
                        }
                      </li>
                    }
                  </ul>
                </li>
              }
            </ul>
          }
        </section>
      </div>
    } @else if (error()) {
      <section class="painel">
        <p [attr.role]="indisponivel() ? null : 'alert'">{{ error() }}</p>
        <p><a routerLink="/perfil">Abrir perfil</a></p>
      </section>
    } @else {
      <p role="status">Carregando a prévia do plano…</p>
    }
  `,
})
export class PaginaPlano {
  protected readonly rotuloCertificado = rotuloCertificado;
  protected readonly formatarCargaHoraria = formatarCargaHoraria;
  protected readonly preview = signal<PreviaPlano | null>(null);
  protected readonly error = signal('');
  protected readonly indisponivel = signal(false);
  protected readonly selecionados = signal(new Set<number>());
  protected readonly estimativa = signal<EstimativaPlano | null>(null);
  protected readonly erroEstimativa = signal('');
  protected readonly gerando = signal(false);
  protected readonly erroGeracao = signal('');
  private readonly api = inject(ApiCapacitacao);

  protected alternarCurso(id: number): void {
    this.selecionados.update((anteriores) => {
      const proximos = new Set(anteriores);
      if (!proximos.delete(id)) proximos.add(id);
      return proximos;
    });
    this.estimativa.set(null);
    this.erroEstimativa.set('');
    const ids = [...this.selecionados()];
    if (ids.length === 0) return;
    this.api.estimarPlano(ids).subscribe({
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

  constructor() {
    this.api.consultarPlano().subscribe({
      next: (plan) => this.preview.set(plan),
      error: (error: HttpErrorResponse) => {
        this.indisponivel.set(error.status === 409);
        this.error.set(error.error?.detail ?? 'Não foi possível carregar o plano.');
      },
    });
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
          Esta consulta utiliza o termo informado acima (ou a profissão salva no perfil) e exige
          uma cidade ou região.
        </p>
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
          @if (provedorIndisponivel() && ultimaLocalizacaoTentada()) {
            <button type="button" class="secundario" [disabled]="pending()" (click)="tentarNovamente()">
              Tentar novamente
            </button>
          }
        </section>
      }
      @if (matches(); as items) {
        @if (items.length === 0) {
          <p class="painel">Nenhuma vaga disponível para esta consulta.</p>
        }
        <ul class="grade-cards">
          @for (job of items; track job.listingUrl + $index) {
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
    validators: [Validators.required, Validators.maxLength(150)],
  });
  private readonly termoAtual = toSignal(this.termoPesquisa.valueChanges, { initialValue: '' });
  private readonly localAtual = toSignal(this.location.valueChanges, { initialValue: '' });
  protected readonly buscasExternas = computed(() =>
    montarBuscasExternas(this.termoAtual(), this.localAtual()),
  );
  protected readonly matches = signal<Oportunidade[] | null>(null);
  protected readonly pending = signal(false);
  protected readonly error = signal('');
  protected readonly provedorIndisponivel = signal(false);
  protected readonly page = signal(1);
  protected readonly hasNext = signal(false);
  private localizacaoConsultada = '';
  private termoConsultado = '';
  private profissaoDoPerfil = '';
  protected readonly ultimaLocalizacaoTentada = signal('');
  private ultimoTermoTentado = '';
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
    if (this.location.invalid || !location) {
      this.provedorIndisponivel.set(false);
      this.error.set('Informe a cidade ou região.');
      return;
    }
    this.matches.set(null);
    const termo = this.termoPesquisa.value.trim();
    const palavraChave = termo && termo !== this.profissaoDoPerfil ? termo : '';
    this.consultar(location, 1, palavraChave);
  }

  protected navegar(page: number): void {
    this.consultar(this.localizacaoConsultada, page, this.termoConsultado);
  }

  protected tentarNovamente(): void {
    if (this.pending() || !this.ultimaLocalizacaoTentada()) return;
    this.consultar(this.ultimaLocalizacaoTentada(), this.ultimaPaginaTentada, this.ultimoTermoTentado);
  }

  private consultar(location: string, page: number, keywords: string): void {
    this.ultimaLocalizacaoTentada.set(location);
    this.ultimoTermoTentado = keywords;
    this.ultimaPaginaTentada = page;
    this.error.set('');
    this.provedorIndisponivel.set(false);
    this.pending.set(true);
    this.api
      .buscarOportunidades(location, page, keywords)
      .pipe(
        takeUntilDestroyed(this.destruicao),
        finalize(() => this.pending.set(false)),
      )
      .subscribe({
        next: ({ items, hasNext }) => {
          this.localizacaoConsultada = location;
          this.termoConsultado = keywords;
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
