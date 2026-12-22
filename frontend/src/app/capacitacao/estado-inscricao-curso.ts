import { Component, computed, input } from '@angular/core';

@Component({
  selector: 'app-estado-inscricao-curso',
  styles: `
    .encerrada {
      background: var(--erro-claro);
      color: var(--erro);
    }
  `,
  template: `
    @if (aberta() === false) {
      <span class="rotulo encerrada">
        Inscrições encerradas
        @if (dataLimite(); as data) {
          em <time [attr.datetime]="data">{{ dataFormatada() }}</time>
        }
      </span>
    } @else if (dataLimite(); as data) {
      <span class="rotulo sucesso">
        Inscrições até <time [attr.datetime]="data">{{ dataFormatada() }}</time>
      </span>
    }
  `,
})
export class EstadoInscricaoCurso {
  readonly dataLimite = input<string | null>();
  readonly aberta = input(true);
  protected readonly dataFormatada = computed(() => {
    // A API envia uma data civil, sem horário. A formatação preserva o dia em qualquer fuso.
    const data = this.dataLimite();
    return data ? data.split('-').reverse().join('/') : '';
  });
}
