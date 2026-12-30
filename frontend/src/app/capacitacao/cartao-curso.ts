import { Component, input } from '@angular/core';
import { Icone } from '../compartilhado/icone';
import { EstadoInscricaoCurso } from './estado-inscricao-curso';
import {
  Curso,
  formatarCargaHoraria,
  formatarDataCivil,
  rotuloCertificado,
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
    .cartao-curso .link-acao {
      margin-top: auto;
      padding-top: 0.45rem;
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
      <a class="link-acao" [href]="curso().accessUrl" target="_blank" rel="noopener noreferrer"
        >{{ curso().enrollmentOpen === false ? 'Consultar oferta' : 'Acessar curso' }}
        <app-icone nome="externa"
      /></a>
    </article>
  `,
})
export class CartaoCurso {
  readonly curso = input.required<Curso>();
  protected readonly rotuloCertificado = rotuloCertificado;
  protected readonly formatarCargaHoraria = formatarCargaHoraria;
  protected readonly formatarDataCivil = formatarDataCivil;
}
