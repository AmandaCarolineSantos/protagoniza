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
import { finalize, forkJoin } from 'rxjs';
import { ApiHistoricoProfissional, ItemCatalogo } from '../perfil/history-api';
import { Afinidade, ApiOrientacao, Pergunta } from './api-orientacao';

type EstadoSalvamento = 'ocioso' | 'salvando' | 'salvo' | 'erro';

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
      background: var(--barra-afinidade);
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
      white-space: nowrap;
      flex-shrink: 0;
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
    .estado-salvamento {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 0.75rem;
      flex-wrap: wrap;
      font-size: 0.88rem;
      margin-top: 0.35rem;
    }
    .estado-salvamento.salvo {
      color: var(--verde-texto);
    }
    .estado-salvamento.erro {
      color: var(--erro);
    }
    .confirmacao-reinicio {
      margin-top: var(--esp-3);
      padding: var(--esp-3);
      border: 1px solid var(--borda);
      border-radius: var(--raio-p);
      background: var(--fundo);
      display: grid;
      gap: var(--esp-2);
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
        } @else if (!exibindoResultado()) {
          @if (revisaoPendente() && ultimoResultadoSalvo()) {
            <div class="aviso" role="status">
              Você alterou respostas após o último cálculo. Conclua o questionário para atualizar o
              resultado das afinidades.
            </div>
          }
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
                @if (estadoSalvamento() === 'salvando') {
                  <p class="estado-salvamento texto-suave" role="status">Salvando progresso...</p>
                } @else if (estadoSalvamento() === 'salvo') {
                  <p class="estado-salvamento salvo" role="status">Progresso salvo</p>
                } @else if (estadoSalvamento() === 'erro') {
                  <div class="estado-salvamento erro" role="alert">
                    <span>Não foi possível salvar. Tente novamente.</span>
                    <button class="secundario" type="button" (click)="tentarSalvarPendentes()">
                      Tentar novamente
                    </button>
                  </div>
                }
              </div>
              <fieldset [disabled]="calculando() || reiniciando()">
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
                    [disabled]="calculando() || reiniciando()"
                  >
                    Anterior
                  </button>
                }
                @if (ultimoResultadoSalvo()) {
                  <button
                    class="secundario"
                    type="button"
                    (click)="voltarAoResultadoSalvo()"
                    [disabled]="calculando() || reiniciando()"
                  >
                    Ver último resultado salvo
                  </button>
                }
                @if (respostas().size > 0) {
                  <button
                    class="secundario"
                    type="button"
                    (click)="solicitarReinicio()"
                    [disabled]="calculando() || reiniciando()"
                  >
                    Refazer questionário
                  </button>
                }
                <button
                  type="submit"
                  [disabled]="calculando() || reiniciando() || !respostas().has(pergunta.id)"
                >
                  {{
                    etapa() + 1 === questionario.length
                      ? ultimoResultadoSalvo()
                        ? 'Recalcular afinidades'
                        : 'Calcular afinidades'
                      : 'Próxima pergunta'
                  }}
                </button>
              </div>
              @if (confirmandoReinicio()) {
                <div
                  class="confirmacao-reinicio"
                  role="alertdialog"
                  aria-labelledby="titulo-confirmar-reinicio-form"
                  aria-describedby="desc-confirmar-reinicio-form"
                >
                  <h3 id="titulo-confirmar-reinicio-form">Refazer questionário?</h3>
                  <p id="desc-confirmar-reinicio-form">
                    Ao refazer o questionário, suas respostas e seu resultado atual serão
                    substituídos. Se deseja apenas modificar algumas respostas, utilize a opção
                    Revisar respostas.
                  </p>
                  <div class="acoes">
                    <button
                      class="secundario"
                      type="button"
                      (click)="cancelarReinicio()"
                      [disabled]="reiniciando()"
                    >
                      Cancelar
                    </button>
                    <button type="button" (click)="confirmarReinicio()" [disabled]="reiniciando()">
                      {{ reiniciando() ? 'Reiniciando…' : 'Refazer questionário' }}
                    </button>
                  </div>
                </div>
              }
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
      @if (exibindoResultado() && ultimoResultadoSalvo(); as resultados) {
        <section class="painel">
          <h2 #tituloResultado tabindex="-1">Suas afinidades profissionais</h2>
          <p class="texto-suave">{{ respostas().size }} perguntas respondidas</p>
          @if (revisaoPendente()) {
            <p class="aviso" role="status">
              Há respostas alteradas em revisão. Revise e conclua o questionário para recalcular as
              afinidades.
            </p>
          }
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
                  <strong
                    >Índice de afinidade: {{ area.indice }}/100
                    <span class="texto-suave">({{ area.pontos }} pontos)</span></strong
                  >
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
                  Você pode explorar as profissões de qualquer uma das 8 áreas acima,
                  independentemente do índice exibido.
                </p>
              </section>
            }
          }
          <p class="aviso-resultado">
            Seu índice de afinidade representa a relação entre suas respostas e as atividades de
            cada área profissional. Uma pontuação menor não significa falta de capacidade ou
            impossibilidade de seguir essa carreira. Este resultado não é uma nota escolar,
            probabilidade de sucesso nem diagnóstico psicológico.
          </p>
          <div class="acoes">
            <button
              class="secundario"
              type="button"
              (click)="revisar()"
              [disabled]="reiniciando()"
            >
              Revisar respostas
            </button>
            <button
              class="secundario"
              type="button"
              (click)="solicitarReinicio()"
              [disabled]="reiniciando()"
            >
              Refazer questionário
            </button>
          </div>
          @if (confirmandoReinicio()) {
            <div
              class="confirmacao-reinicio"
              role="alertdialog"
              aria-labelledby="titulo-confirmar-reinicio"
              aria-describedby="desc-confirmar-reinicio"
            >
              <h3 id="titulo-confirmar-reinicio">Refazer questionário?</h3>
              <p id="desc-confirmar-reinicio">
                Ao refazer o questionário, suas respostas e seu resultado atual serão substituídos.
                Se deseja apenas modificar algumas respostas, utilize a opção Revisar respostas.
              </p>
              <div class="acoes">
                <button
                  class="secundario"
                  type="button"
                  (click)="cancelarReinicio()"
                  [disabled]="reiniciando()"
                >
                  Cancelar
                </button>
                <button type="button" (click)="confirmarReinicio()" [disabled]="reiniciando()">
                  {{ reiniciando() ? 'Reiniciando…' : 'Refazer questionário' }}
                </button>
              </div>
            </div>
          }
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
  private geracaoOperacao = 0;
  private salvandoFila = false;
  private readonly versoesPorPergunta = new Map<number, number>();
  private readonly filaPendentes = new Map<
    number,
    { alternativaId: number; etapaAtual: number }
  >();
  private readonly falhasSalvamento = new Map<
    number,
    { alternativaId: number; etapaAtual: number }
  >();

  protected readonly perguntas = signal<Pergunta[] | null>(null);
  protected readonly etapa = signal(0);
  protected readonly perguntaAtual = computed(() => this.perguntas()?.[this.etapa()]);
  protected readonly respostas = signal(new Map<number, number>());
  protected readonly ultimoResultadoSalvo = signal<Afinidade[] | null>(null);
  protected readonly emRevisao = signal(false);
  protected readonly revisaoPendente = signal(false);
  protected readonly exibindoResultado = computed(
    () => !this.emRevisao() && this.ultimoResultadoSalvo() !== null,
  );
  protected readonly estadoSalvamento = signal<EstadoSalvamento>('ocioso');
  protected readonly confirmandoReinicio = signal(false);
  protected readonly reiniciando = signal(false);
  protected readonly lideres = computed(() => {
    const areas = this.ultimoResultadoSalvo() ?? [];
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
    forkJoin({
      questionario: this.api.consultarQuestionario(),
      progresso: this.api.consultarProgresso(),
    })
      .pipe(takeUntilDestroyed(this.destruicao))
      .subscribe({
        next: ({ questionario, progresso }) => {
          const perguntas = questionario.perguntas;
          this.perguntas.set(perguntas);
          const mapa = new Map<number, number>();
          this.versoesPorPergunta.clear();
          for (const item of progresso.respostas) {
            mapa.set(item.perguntaId, item.alternativaId);
            this.versoesPorPergunta.set(item.perguntaId, item.versao ?? 0);
          }
          this.respostas.set(mapa);
          this.revisaoPendente.set(progresso.revisaoPendente);
          if (progresso.estado === 'COMPLETED' && progresso.resultado.length > 0) {
            this.ultimoResultadoSalvo.set(progresso.resultado);
            this.emRevisao.set(false);
          } else {
            this.ultimoResultadoSalvo.set(null);
            this.emRevisao.set(false);
            if (perguntas.length > 0) {
              const primeiraPendente = perguntas.findIndex((p) => !mapa.has(p.id));
              const etapaRestaurada =
                progresso.etapaAtual >= 0 && progresso.etapaAtual < perguntas.length
                  ? progresso.etapaAtual
                  : primeiraPendente >= 0
                    ? primeiraPendente
                    : 0;
              this.etapa.set(etapaRestaurada);
            }
          }
        },
        error: (error: HttpErrorResponse) =>
          this.erro.set(error.error?.detail ?? 'Não foi possível carregar o questionário.'),
      });
  }

  protected responder(perguntaId: number, alternativaId: number): void {
    this.respostas.update((anterior) => new Map(anterior).set(perguntaId, alternativaId));
    this.areaAtual.set(null);
    this.erro.set('');
    this.falhasSalvamento.delete(perguntaId);
    this.filaPendentes.set(perguntaId, { alternativaId, etapaAtual: this.etapa() });
    this.processarFilaSalvamento();
  }

  protected tentarSalvarPendentes(): void {
    if (this.falhasSalvamento.size === 0 && this.filaPendentes.size === 0) return;
    // Sincroniza versões atuais do servidor antes de reenviar pendentes (ex.: após conflito 409 entre abas).
    this.estadoSalvamento.set('salvando');
    this.api
      .consultarProgresso()
      .pipe(takeUntilDestroyed(this.destruicao))
      .subscribe({
        next: (progresso) => {
          this.versoesPorPergunta.clear();
          for (const item of progresso.respostas) {
            this.versoesPorPergunta.set(item.perguntaId, item.versao ?? 0);
          }
          this.enfileirarFalhasEProcessar();
        },
        error: () => {
          this.enfileirarFalhasEProcessar();
        },
      });
  }

  private enfileirarFalhasEProcessar(): void {
    for (const [perguntaId, item] of this.falhasSalvamento.entries()) {
      if (!this.filaPendentes.has(perguntaId)) {
        this.filaPendentes.set(perguntaId, item);
      }
    }
    this.falhasSalvamento.clear();
    this.processarFilaSalvamento();
  }

  private processarFilaSalvamento(): void {
    if (this.salvandoFila) {
      this.estadoSalvamento.set('salvando');
      return;
    }
    const proximo = this.filaPendentes.entries().next();
    if (proximo.done) {
      this.atualizarIndicadorSalvamento();
      return;
    }
    const [perguntaId, item] = proximo.value;
    this.filaPendentes.delete(perguntaId);
    this.salvandoFila = true;
    this.estadoSalvamento.set('salvando');
    const geracao = this.geracaoOperacao;
    const versaoBase = this.versoesPorPergunta.get(perguntaId) ?? 0;

    this.api
      .salvarResposta(perguntaId, item.alternativaId, item.etapaAtual, versaoBase)
      .pipe(takeUntilDestroyed(this.destruicao))
      .subscribe({
        next: (salva) => {
          this.salvandoFila = false;
          if (geracao !== this.geracaoOperacao) {
            return;
          }
          // Confere se o backend efetivamente confirmou a alternativa selecionada pela usuária.
          if (salva.perguntaId !== perguntaId || salva.alternativaId !== item.alternativaId) {
            if (!this.filaPendentes.has(perguntaId)) {
              this.falhasSalvamento.set(perguntaId, item);
            }
            this.processarFilaSalvamento();
            return;
          }
          this.versoesPorPergunta.set(perguntaId, salva.versao ?? versaoBase + 1);
          if (!this.filaPendentes.has(perguntaId)) {
            this.revisaoPendente.set(salva.revisaoPendente);
          }
          this.processarFilaSalvamento();
        },
        error: () => {
          this.salvandoFila = false;
          if (geracao !== this.geracaoOperacao) {
            return;
          }
          if (!this.filaPendentes.has(perguntaId)) {
            this.falhasSalvamento.set(perguntaId, item);
          }
          this.processarFilaSalvamento();
        },
      });
  }

  private atualizarIndicadorSalvamento(): void {
    if (this.salvandoFila || this.filaPendentes.size > 0) {
      this.estadoSalvamento.set('salvando');
    } else if (this.falhasSalvamento.size > 0) {
      this.estadoSalvamento.set('erro');
    } else {
      this.estadoSalvamento.set('salvo');
    }
  }

  protected mudarEtapa(deslocamento: number): void {
    const total = this.perguntas()?.length ?? 0;
    const novaEtapa = Math.min(Math.max(this.etapa() + deslocamento, 0), Math.max(total - 1, 0));
    this.etapa.set(novaEtapa);
    if (total > 0) {
      this.api
        .atualizarEtapa(novaEtapa)
        .pipe(takeUntilDestroyed(this.destruicao))
        .subscribe({ error: () => {} });
    }
    afterNextRender(() => this.enunciado()?.nativeElement.focus(), { injector: this.injector });
  }

  protected revisar(): void {
    this.areaAtual.set(null);
    this.confirmandoReinicio.set(false);
    this.emRevisao.set(true);
    this.etapa.set(0);
    afterNextRender(() => this.enunciado()?.nativeElement.focus(), { injector: this.injector });
  }

  protected voltarAoResultadoSalvo(): void {
    if (!this.ultimoResultadoSalvo()) return;
    this.emRevisao.set(false);
    afterNextRender(() => this.tituloResultado()?.nativeElement.focus(), {
      injector: this.injector,
    });
  }

  protected solicitarReinicio(): void {
    this.confirmandoReinicio.set(true);
  }

  protected cancelarReinicio(): void {
    this.confirmandoReinicio.set(false);
  }

  protected confirmarReinicio(): void {
    if (this.reiniciando()) return;
    this.erro.set('');
    this.reiniciando.set(true);
    this.geracaoOperacao++;
    this.filaPendentes.clear();
    this.falhasSalvamento.clear();
    this.api
      .reiniciar()
      .pipe(
        takeUntilDestroyed(this.destruicao),
        finalize(() => this.reiniciando.set(false)),
      )
      .subscribe({
        next: () => {
          this.respostas.set(new Map());
          this.versoesPorPergunta.clear();
          this.filaPendentes.clear();
          this.falhasSalvamento.clear();
          this.salvandoFila = false;
          this.ultimoResultadoSalvo.set(null);
          this.emRevisao.set(false);
          this.revisaoPendente.set(false);
          this.confirmandoReinicio.set(false);
          this.areaAtual.set(null);
          this.estadoSalvamento.set('ocioso');
          this.etapa.set(0);
          afterNextRender(() => this.enunciado()?.nativeElement.focus(), {
            injector: this.injector,
          });
        },
        error: (error: HttpErrorResponse) =>
          this.erro.set(error.error?.detail ?? 'Não foi possível reiniciar o questionário.'),
      });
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
          this.geracaoOperacao++;
          this.filaPendentes.clear();
          this.falhasSalvamento.clear();
          this.salvandoFila = false;
          this.ultimoResultadoSalvo.set(areas);
          this.emRevisao.set(false);
          this.revisaoPendente.set(false);
          this.estadoSalvamento.set('salvo');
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
