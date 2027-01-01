import { Component, input, output, signal } from '@angular/core';
import { Icone } from '../compartilhado/icone';
import { EstadoInscricaoCurso } from './estado-inscricao-curso';
import {
  Curso,
  StatusCursoEstudo,
  formatarCargaHoraria,
  formatarDataCivil,
  rotuloCertificado,
  rotuloStatusCursoEstudo,
} from './learning-api';

@Component({
  selector: 'app-cartao-curso',
  imports: [Icone, EstadoInscricaoCurso],
  styles: `
    .cartao-curso {
      display: flex;
      flex-direction: column;
      gap: 0.65rem;
      height: 100%;
      transition:
        border-color 150ms ease,
        box-shadow 150ms ease;
    }
    .cartao-curso:hover {
      border-color: var(--violeta);
      box-shadow: var(--sombra-hover);
    }
    .cartao-curso h2 {
      margin: 0;
      font-size: 1.12rem;
    }
    .cartao-curso .etiquetas {
      display: flex;
      flex-wrap: wrap;
      gap: 0.4rem;
    }
    .rotulo.neutro {
      background: var(--neutro-fundo);
      color: var(--suave);
    }
    .rotulo.alerta {
      background: var(--alerta-fundo);
      color: var(--alerta-texto);
    }
    .metadados-verificacao {
      font-size: 0.84rem;
      color: var(--suave);
      margin: 0;
    }
    .cartao-curso .rodape-cartao-curso {
      margin-top: auto;
      padding-top: 0.55rem;
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 0.55rem;
    }
    .botao-plano-curso {
      min-height: 2.3rem;
      padding: 0.35rem 0.85rem;
      font-size: 0.88rem;
    }
    .status-plano-catalogo {
      display: flex;
      flex-wrap: wrap;
      gap: 0.35rem;
      align-items: center;
    }
  `,
  template: `
    <article class="painel cartao-curso">
      <span class="icone-painel"><app-icone nome="curso" /></span>
      <h2>{{ curso().title }}</h2>
      <p class="texto-suave">{{ curso().institution }}</p>
      <div class="etiquetas">
        @if (curso().free) {
          <span class="rotulo sucesso">Curso gratuito</span>
        }
        <span class="rotulo">{{ formatarCargaHoraria(curso().durationMinutes) }}</span>
        @if (curso().language; as idioma) {
          <span class="rotulo neutro">Idioma: {{ idioma }}</span>
        }
        <span
          class="rotulo"
          [class.sucesso]="curso().certificateType === 'GRATUITO'"
          [class.neutro]="curso().certificateType === 'NAO_OFERECE'"
          [class.alerta]="curso().certificateType === 'NAO_INFORMADO'"
        >
          {{ rotuloCertificado(curso().certificateType) }}
        </span>
        <app-estado-inscricao-curso
          [dataLimite]="curso().enrollmentDeadline"
          [aberta]="curso().enrollmentOpen"
        />
      </div>
      @if (curso().description) {
        <p>{{ curso().description }}</p>
      }
      @if (curso().skillNames.length) {
        <p><strong>Competências:</strong> {{ curso().skillNames.join(', ') }}</p>
      }
      @if (curso().lastVerifiedAt; as dataVerificacao) {
        <p class="metadados-verificacao">
          Verificado em <time [attr.datetime]="dataVerificacao">{{ formatarDataCivil(dataVerificacao) }}</time>
        </p>
      }
      @if (noPlano()) {
        <div class="status-plano-catalogo">
          <span class="rotulo sucesso">No meu plano</span>
          @if (statusPlano(); as st) {
            <span
              class="rotulo"
              [class.sucesso]="st === 'CONCLUIDO'"
              [class.alerta]="st === 'EM_ANDAMENTO'"
              [class.neutro]="st === 'NAO_INICIADO'"
            >
              {{ rotuloStatusCursoEstudo(st) }}
            </span>
          }
        </div>
      }
      @if (confirmandoRemocao()) {
        <div class="aviso" role="region" aria-label="Confirmar remoção do curso do plano">
          <p style="margin: 0 0 0.5rem">
            Este curso possui progresso registrado ({{ rotuloStatusCursoEstudo(statusPlano()) }}).
            Ao remover do plano, o acompanhamento de estudo será descartado, mas eventuais registros
            já salvos no seu currículo permanecem preservados.
          </p>
          <div class="acoes">
            <button
              type="button"
              class="perigo botao-plano-curso"
              [disabled]="salvandoPlano()"
              (click)="confirmarRemocao()"
            >
              Confirmar remoção
            </button>
            <button
              type="button"
              class="secundario botao-plano-curso"
              [disabled]="salvandoPlano()"
              (click)="confirmandoRemocao.set(false)"
            >
              Cancelar
            </button>
          </div>
        </div>
      }
      <div class="rodape-cartao-curso">
        <a class="link-acao" [href]="curso().accessUrl" target="_blank" rel="noopener noreferrer"
          >{{ curso().enrollmentOpen === false ? 'Consultar oferta' : 'Acessar curso' }}
          <app-icone nome="externa"
        /></a>
        @if (mostrarAcaoPlano() && !noPlano() && curso().enrollmentOpen !== false) {
          <button
            type="button"
            class="secundario botao-plano-curso"
            [disabled]="salvandoPlano()"
            (click)="adicionarAoPlano.emit(curso())"
          >
            {{ salvandoPlano() ? 'Adicionando…' : 'Adicionar ao meu plano' }}
          </button>
        }
        @if (mostrarAcaoPlano() && noPlano() && !confirmandoRemocao()) {
          <button
            type="button"
            class="secundario botao-plano-curso"
            [disabled]="salvandoPlano()"
            (click)="solicitarRemocao()"
          >
            {{ salvandoPlano() ? 'Removendo…' : 'Remover do plano' }}
          </button>
        }
      </div>
    </article>
  `,
})
export class CartaoCurso {
  readonly curso = input.required<Curso>();
  readonly mostrarAcaoPlano = input<boolean>(false);
  readonly noPlano = input<boolean>(false);
  readonly statusPlano = input<StatusCursoEstudo | null>(null);
  readonly salvandoPlano = input<boolean>(false);
  readonly adicionarAoPlano = output<Curso>();
  readonly removerDoPlano = output<Curso>();
  protected readonly confirmandoRemocao = signal(false);
  protected readonly rotuloCertificado = rotuloCertificado;
  protected readonly rotuloStatusCursoEstudo = rotuloStatusCursoEstudo;
  protected readonly formatarCargaHoraria = formatarCargaHoraria;
  protected readonly formatarDataCivil = formatarDataCivil;

  protected solicitarRemocao(): void {
    if (this.statusPlano() && this.statusPlano() !== 'NAO_INICIADO') {
      this.confirmandoRemocao.set(true);
      return;
    }
    this.removerDoPlano.emit(this.curso());
  }

  protected confirmarRemocao(): void {
    this.confirmandoRemocao.set(false);
    this.removerDoPlano.emit(this.curso());
  }
}
