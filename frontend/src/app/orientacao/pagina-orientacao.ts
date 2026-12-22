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
import { RouterLink } from '@angular/router';
import { finalize } from 'rxjs';
import { ApiHistoricoProfissional, ItemCatalogo } from '../perfil/history-api';
import { Afinidade, ApiOrientacao, Pergunta } from './api-orientacao';

@Component({
  imports: [RouterLink],
  styles: `
    .lista-afinidades {
      padding: 0;
      margin: 1.25rem 0;
      list-style: none;
      display: grid;
      gap: 0.85rem;
    }
    .linha-afinidade {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 0.75rem;
      margin-bottom: 0.45rem;
    }
    .linha-afinidade strong {
      flex: none;
      color: var(--roxo);
    }
    .linha-afinidade .botao-area:not(.botao-sair) {
      background: transparent;
      border: 0;
      color: var(--texto);
      padding: 0.15rem 0;
      min-height: 2rem;
      text-align: start;
      justify-content: start;
      font-weight: 650;
      text-decoration: none;
      box-shadow: none;
    }
    .linha-afinidade .botao-area:not(.botao-sair):hover {
      background: transparent;
      color: var(--roxo);
      text-decoration: underline;
      text-underline-offset: 0.2em;
      box-shadow: none;
    }
    .trilha-afinidade {
      position: relative;
      height: 0.6rem;
      border-radius: 999px;
      background: var(--lilas);
      overflow: hidden;
    }
    .barra-afinidade {
      position: absolute;
      top: 0;
      bottom: 0;
      background: var(--violeta);
      border-radius: inherit;
      transition: width 260ms ease;
    }
    .barra-afinidade.lider {
      background: var(--roxo);
    }
    .destaque-afinidade {
      background: var(--lilas);
      color: var(--roxo);
      padding: var(--esp-3);
      border-radius: var(--raio-p);
      margin-bottom: var(--esp-3);
    }
    .destaque-afinidade h3 {
      margin: 0 0 0.35rem;
      font-size: 1rem;
    }
    .destaque-afinidade p:last-child {
      margin-bottom: 0;
    }
    .grade-profissoes {
      list-style: none;
      padding: 0;
      margin: 0.75rem 0 0;
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(15rem, 1fr));
      gap: 0.65rem;
    }
    .cartao-profissao {
      border: 1px solid var(--borda);
      border-radius: var(--raio-p);
      padding: 0.85rem 1rem;
      background: var(--branco);
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 0.5rem;
      transition:
        border-color 150ms ease,
        background-color 150ms ease,
        box-shadow 150ms ease;
    }
    .cartao-profissao:hover {
      border-color: var(--roxo);
      background: var(--lilas);
      box-shadow: var(--sombra);
    }
    .cartao-profissao a {
      font-weight: 600;
      color: var(--roxo);
      text-decoration: none;
      width: 100%;
    }
    fieldset {
      display: grid;
      gap: 0.65rem;
      min-width: 0;
    }
    .alternativa {
      cursor: pointer;
      display: flex;
      align-items: center;
      gap: 0.75rem;
      padding: 0.9rem 1rem;
      border: 1px solid var(--borda);
      border-radius: var(--raio);
      background: var(--branco);
      transition:
        border-color 0.15s,
        background-color 0.15s;
    }
    .alternativa:hover {
      border-color: var(--violeta);
    }
    .alternativa:has(input:checked) {
      border-color: var(--violeta);
      background: var(--lilas);
      box-shadow: inset 0 0 0 1px var(--violeta);
    }
    .alternativa:has(input:focus-visible) {
      outline: 3px solid var(--violeta);
      outline-offset: 2px;
    }
    .alternativa .marca-selecao {
      margin-inline-start: auto;
      color: var(--roxo);
      font-weight: 600;
      font-size: 0.85rem;
    }
    .aviso-resultado {
      font-size: 0.9rem;
      color: var(--suave);
    }
    .progresso-detalhe {
      display: flex;
      justify-content: space-between;
      gap: 0.5rem;
      flex-wrap: wrap;
      margin-bottom: 0.4rem;
    }
    progress {
      width: 100%;
    }
    @media (max-width: 40rem) {
      .acoes {
        flex-direction: column-reverse;
      }
      .acoes button {
        width: 100%;
      }
    }
  `,
  template: `
    <header class="cabecalho-pagina">
      <h1>Orientação profissional</h1>
      <p>Use suas respostas para explorar áreas profissionais de interesse.</p>
    </header>
    <div class="empilhado">
      @if (perguntas(); as questionario) {
        @if (questionario.length === 0) {
          <section class="painel">
            <h2>O questionário ainda está sendo preparado.</h2>
            <a class="link-acao" routerLink="/perfil">Escolher uma profissão no perfil</a>
          </section>
        } @else if (!afinidades()) {
          @if (perguntaAtual(); as pergunta) {
            <form class="painel" (submit)="$event.preventDefault(); avancar()">
              <div>
                <div class="progresso-detalhe">
                  <label for="orientacao-progresso"
                    >Pergunta {{ etapa() + 1 }} de {{ questionario.length }}</label
                  >
                  <span class="texto-suave"
                    >{{ respostas().size }} de {{ questionario.length }} respondidas</span
                  >
                </div>
                <progress
                  id="orientacao-progresso"
                  [value]="respostas().size"
                  [max]="questionario.length"
                ></progress>
              </div>
              <fieldset [disabled]="calculando()">
                <legend #enunciado tabindex="-1">{{ pergunta.texto }}</legend>
                @for (alternativa of pergunta.alternativas; track alternativa.id) {
                  <label class="check alternativa">
                    <input
                      type="radio"
                      [name]="'pergunta-' + pergunta.id"
                      [checked]="respostas().get(pergunta.id) === alternativa.id"
                      (change)="responder(pergunta.id, alternativa.id)"
                    />
                    <span>{{ alternativa.texto }}</span>
                    @if (respostas().get(pergunta.id) === alternativa.id) {
                      <span class="marca-selecao" aria-hidden="true">✓ Selecionada</span>
                    }
                  </label>
                }
              </fieldset>
              <div class="acoes">
                @if (etapa() > 0) {
                  <button
                    class="secundario"
                    type="button"
                    (click)="mudarEtapa(-1)"
                    [disabled]="calculando()"
                  >
                    Anterior
                  </button>
                }
                <button type="submit" [disabled]="calculando() || !respostas().has(pergunta.id)">
                  {{
                    etapa() + 1 === questionario.length ? 'Calcular afinidades' : 'Próxima pergunta'
                  }}
                </button>
              </div>
            </form>
          }
        }
      } @else if (!erro()) {
        <p role="status">Carregando questionário…</p>
      }
      @if (calculando()) {
        <p role="status">Calculando afinidades…</p>
      }
      @if (erro()) {
        <p role="alert">{{ erro() }}</p>
      }
      @if (afinidades(); as resultados) {
        <section class="painel">
          <h2 #tituloResultado tabindex="-1">Suas afinidades profissionais</h2>
          <p class="texto-suave">{{ respostas().size }} perguntas respondidas</p>
          <ol class="lista-afinidades">
            @for (area of resultados; track area.areaId) {
              <li>
                <div class="linha-afinidade">
                  <button
                    type="button"
                    class="botao-area"
                    [disabled]="carregandoProfissoes()"
                    [attr.aria-pressed]="areaAtual()?.areaId === area.areaId"
                    [attr.aria-label]="'Ver profissões de ' + area.nome"
                    (click)="explorar(area)"
                  >
                    {{ area.nome }}
                  </button>
                  <strong>{{ area.indice }}/100 <span class="texto-suave">({{ area.pontos }} pontos)</span></strong>
                </div>
                <div class="trilha-afinidade" aria-hidden="true">
                  <span
                    class="barra-afinidade"
                    [class.lider]="area.indice === resultados[0].indice"
                    [style.left.%]="0"
                    [style.width.%]="area.indice"
                  ></span>
                </div>
              </li>
            }
          </ol>
          @if (lideres(); as primeiras) {
            @if (primeiras.length) {
              <section class="destaque-afinidade">
                <h3>
                  {{
                    primeiras.length === 1
                      ? 'Área de maior afinidade'
                      : 'Áreas de maior afinidade empatadas'
                  }}
                </h3>
                <p><strong>{{ primeiras.join(', ') }}</strong></p>
                <p class="texto-suave">
                  Selecione qualquer área acima para explorar as profissões disponíveis.
                </p>
              </section>
            }
          }
          <p class="aviso-resultado">
            O índice (0 a 100) compara as áreas dentro deste questionário, entre o mínimo e o máximo
            de pontos possíveis em cada uma. Serve apenas para explorar caminhos profissionais; não é
            probabilidade de sucesso nem diagnóstico psicológico.
          </p>
          <button class="secundario" type="button" (click)="revisar()">Revisar respostas</button>
        </section>
      }
      @if (areaAtual(); as area) {
        <section class="painel">
          <h2 #tituloProfissoes tabindex="-1">Profissões em {{ area.nome }}</h2>
          @if (carregandoProfissoes()) {
            <p role="status">Carregando profissões…</p>
          }
          @if (erroProfissoes()) {
            <p role="alert">{{ erroProfissoes() }}</p>
          }
          @if (!carregandoProfissoes() && !erroProfissoes() && profissoes().length === 0) {
            <p>Nenhuma profissão cadastrada nesta área.</p>
          }
          <ul class="grade-profissoes">
            @for (profissao of profissoes(); track profissao.id) {
              <li class="cartao-profissao">
                <a
                  routerLink="/perfil"
                  [queryParams]="{ areaSugerida: area.areaId, profissaoSugerida: profissao.id }"
                  >Escolher {{ profissao.name }}</a
                >
              </li>
            }
          </ul>
          @if (maisProfissoes()) {
            <button
              type="button"
              [disabled]="carregandoProfissoes()"
              (click)="carregarProfissoes()"
            >
              Carregar mais profissões
            </button>
          }
        </section>
      }
    </div>
  `,
})
export class PaginaOrientacao {
  private readonly api = inject(ApiOrientacao);
  private readonly catalogo = inject(ApiHistoricoProfissional);
  private readonly destruicao = inject(DestroyRef);
  private readonly injector = inject(Injector);
  private readonly enunciado = viewChild<ElementRef<HTMLElement>>('enunciado');
  private readonly tituloResultado = viewChild<ElementRef<HTMLElement>>('tituloResultado');
  private readonly tituloProfissoes = viewChild<ElementRef<HTMLElement>>('tituloProfissoes');
  private pagina = 0;
  protected readonly perguntas = signal<Pergunta[] | null>(null);
  protected readonly etapa = signal(0);
  protected readonly perguntaAtual = computed(() => this.perguntas()?.[this.etapa()]);
  protected readonly respostas = signal(new Map<number, number>());
  protected readonly afinidades = signal<Afinidade[] | null>(null);
  protected readonly lideres = computed(() => {
    const areas = this.afinidades() ?? [];
    return areas.filter((area) => area.indice === areas[0]?.indice).map((area) => area.nome);
  });
  protected readonly areaAtual = signal<Afinidade | null>(null);
  protected readonly profissoes = signal<ItemCatalogo[]>([]);
  protected readonly maisProfissoes = signal(false);
  protected readonly calculando = signal(false);
  protected readonly carregandoProfissoes = signal(false);
  protected readonly erro = signal('');
  protected readonly erroProfissoes = signal('');

  constructor() {
    this.api
      .consultarQuestionario()
      .pipe(takeUntilDestroyed(this.destruicao))
      .subscribe({
        next: ({ perguntas }) => this.perguntas.set(perguntas),
        error: (error: HttpErrorResponse) =>
          this.erro.set(error.error?.detail ?? 'Não foi possível carregar o questionário.'),
      });
  }

  protected responder(perguntaId: number, alternativaId: number): void {
    this.respostas.update((anterior) => new Map(anterior).set(perguntaId, alternativaId));
    this.afinidades.set(null);
    this.areaAtual.set(null);
  }

  protected mudarEtapa(deslocamento: number): void {
    this.etapa.update((etapa) => etapa + deslocamento);
    afterNextRender(() => this.enunciado()?.nativeElement.focus(), { injector: this.injector });
  }

  protected revisar(): void {
    this.areaAtual.set(null);
    this.afinidades.set(null);
    this.mudarEtapa(-this.etapa());
  }

  protected avancar(): void {
    const pergunta = this.perguntaAtual();
    if (!pergunta || !this.respostas().has(pergunta.id) || this.calculando()) return;
    if (this.etapa() + 1 < (this.perguntas()?.length ?? 0)) {
      this.mudarEtapa(1);
      return;
    }
    this.calcular();
  }

  private calcular(): void {
    const perguntas = this.perguntas();
    if (!perguntas?.length || perguntas.length !== this.respostas().size || this.calculando())
      return;
    this.erro.set('');
    this.calculando.set(true);
    this.areaAtual.set(null);
    const respostas = [...this.respostas()].map(([perguntaId, alternativaId]) => ({
      perguntaId,
      alternativaId,
    }));
    this.api
      .calcularAfinidades(respostas)
      .pipe(
        takeUntilDestroyed(this.destruicao),
        finalize(() => this.calculando.set(false)),
      )
      .subscribe({
        next: ({ areas }) => {
          this.afinidades.set(areas);
          afterNextRender(() => this.tituloResultado()?.nativeElement.focus(), {
            injector: this.injector,
          });
        },
        error: (error: HttpErrorResponse) =>
          this.erro.set(error.error?.detail ?? 'Não foi possível calcular as afinidades.'),
      });
  }

  protected explorar(area: Afinidade): void {
    if (this.carregandoProfissoes()) return;
    this.areaAtual.set(area);
    this.profissoes.set([]);
    this.maisProfissoes.set(false);
    this.pagina = 0;
    this.carregarProfissoes();
    afterNextRender(() => this.tituloProfissoes()?.nativeElement.focus(), {
      injector: this.injector,
    });
  }

  protected carregarProfissoes(): void {
    const area = this.areaAtual();
    if (!area || this.carregandoProfissoes()) return;
    this.erroProfissoes.set('');
    this.carregandoProfissoes.set(true);
    this.catalogo
      .listarProfissoes(area.areaId, this.pagina)
      .pipe(
        takeUntilDestroyed(this.destruicao),
        finalize(() => this.carregandoProfissoes.set(false)),
      )
      .subscribe({
        next: ({ items, hasNext }) => {
          if (this.areaAtual() !== area) return;
          this.profissoes.update((anteriores) => [...anteriores, ...items]);
          this.maisProfissoes.set(hasNext);
          this.pagina++;
        },
        error: () => this.erroProfissoes.set('Não foi possível carregar as profissões.'),
      });
  }
}
