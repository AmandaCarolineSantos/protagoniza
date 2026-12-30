import { Component, inject, input } from '@angular/core';
import { Icone, NomeIcone } from './icone';
import { PreferenciaTema, ServicoTema } from './tema';

interface OpcaoTema {
  valor: PreferenciaTema;
  rotulo: string;
  icone: NomeIcone;
}

const OPCOES_TEMA: OpcaoTema[] = [
  { valor: 'claro', rotulo: 'Claro', icone: 'sol' },
  { valor: 'escuro', rotulo: 'Escuro', icone: 'lua' },
  { valor: 'auto', rotulo: 'Automático', icone: 'sistema' },
];

@Component({
  selector: 'app-seletor-tema',
  imports: [Icone],
  styles: `
    .seletor-tema {
      display: inline-flex;
      align-items: center;
      gap: 0.2rem;
      padding: 0.2rem;
      border: 1px solid var(--borda);
      border-radius: var(--raio-p);
      background: var(--lilas);
      max-width: 100%;
    }
    .seletor-tema.bloco {
      display: grid;
      grid-template-columns: repeat(3, minmax(0, 1fr));
      width: 100%;
    }
    .seletor-tema.bloco button.opcao-tema {
      flex-direction: column;
      gap: 0.2rem;
      padding: 0.4rem 0.25rem;
      font-size: 0.74rem;
      line-height: 1.15;
    }
    .seletor-tema button.opcao-tema {
      min-height: 2.15rem;
      padding: 0.32rem 0.55rem;
      border: 1px solid transparent;
      border-radius: 0.45rem;
      background: transparent;
      color: var(--suave);
      font-size: 0.8rem;
      font-weight: 600;
      gap: 0.3rem;
      width: 100%;
      box-shadow: none;
    }
    .seletor-tema button.opcao-tema:hover {
      background: var(--branco);
      color: var(--roxo);
      border-color: var(--borda);
      box-shadow: none;
    }
    .seletor-tema button.opcao-tema.ativo {
      background: var(--roxo-acao);
      color: var(--texto-sobre-roxo);
      border-color: var(--roxo-acao);
    }
    .seletor-tema button.opcao-tema.ativo:hover {
      background: var(--roxo-acao-hover);
      color: var(--texto-sobre-roxo);
      border-color: var(--roxo-acao-hover);
    }
    .seletor-tema.compacto .rotulo-tema {
      display: none;
    }
    @media (min-width: 64rem) {
      .seletor-tema.compacto .rotulo-tema {
        display: inline;
      }
    }
  `,
  template: `
    <div
      class="seletor-tema"
      [class.bloco]="bloco()"
      [class.compacto]="compacto()"
      role="radiogroup"
      aria-label="Tema da interface"
    >
      @for (opcao of opcoes; track opcao.valor) {
        <button
          type="button"
          class="opcao-tema"
          role="radio"
          [class.ativo]="tema.preferencia() === opcao.valor"
          [attr.aria-checked]="tema.preferencia() === opcao.valor"
          [attr.aria-label]="'Tema ' + opcao.rotulo"
          [title]="'Tema ' + opcao.rotulo"
          (click)="tema.definirPreferencia(opcao.valor)"
        >
          <app-icone [nome]="opcao.icone" />
          <span class="rotulo-tema">{{ opcao.rotulo }}</span>
        </button>
      }
    </div>
  `,
})
export class SeletorTema {
  protected readonly tema = inject(ServicoTema);
  readonly bloco = input(false);
  readonly compacto = input(false);
  protected readonly opcoes = OPCOES_TEMA;
}
