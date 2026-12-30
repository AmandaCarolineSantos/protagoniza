import { Component, input } from '@angular/core';

const caminhos = {
  inicio: 'M3 10l9-7 9 7v10H3z M9 20v-6h6v6',
  perfil: 'M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2 M16 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0',
  trabalho: 'M3 7h18v13H3z M8 7V4h8v3 M3 12h18 M10 12v2h4v-2',
  arquivo: 'M14 3H5v18h14V8z M14 3v5h5 M8 12h8m-8 4h8',
  orientacao: 'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0 M16 8l-2 6-6 2 2-6z',
  plano: 'M9 4H5v17h14V4h-4 M9 3h6v4H9z M8 12h8m-8 4h8',
  curso: 'M12 6C9 3 5 3 2 4v15c4-1 7-1 10 2 3-3 6-3 10-2V4c-3-1-7-1-10 2v15',
  meta: 'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0 M18 12a6 6 0 1 1-12 0 6 6 0 0 1 12 0 M12 12h.01',
  sair: 'M10 4H4v16h6 M9 12h12m-4-4 4 4-4 4',
  seta: 'M4 12h15m-6-6 6 6-6 6',
  externa: 'M7 17 17 7 M7 7h10v10',
  menu: 'M4 6h16M4 12h16M4 18h16',
  video: 'M4 5h16v14H4z M10 9l5 3-5 3z',
  upload: 'M12 16V4m-5 5 5-5 5 5 M4 15v5h16v-5',
  olho: 'M2 12s4-6 10-6 10 6 10 6-4 6-10 6-10-6-10-6 M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0',
  olhoFechado:
    'M3 3l18 18 M9 6c1-.3 2-.4 3-.4 6 0 10 6.4 10 6.4a17 17 0 0 1-3 3.5 M6 7.5a17 17 0 0 0-4 4.5s4 6 10 6c1.6 0 3-.4 4.4-1',
  marca: 'M6 19V8a3 3 0 0 1 3-3h4a4 4 0 0 1 0 8H6 M17 20h.01',
  editar: 'M12 20h9 M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z',
  mais: 'M12 5v14 M5 12h14',
  sol: 'M12 4V2 M12 22v-2 M4.93 4.93l1.41 1.41 M17.66 17.66l1.41 1.41 M2 12h2 M20 12h2 M6.34 17.66l-1.41 1.41 M19.07 4.93l-1.41 1.41 M16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0',
  lua: 'M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z',
  sistema: 'M3 5h18v12H3z M8 21h8 M12 17v4',
  ajuda: 'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20z M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3 M12 17h.01',
} as const;

export type NomeIcone = keyof typeof caminhos;

@Component({
  selector: 'app-icone',
  template: `
    <svg
      viewBox="0 0 24 24"
      width="20"
      height="20"
      fill="none"
      stroke="currentColor"
      stroke-width="1.65"
      stroke-linecap="round"
      stroke-linejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      <path [attr.d]="caminhos[nome()]" />
    </svg>
  `,
  styles: ':host { display: inline-flex; flex: none; align-items: center; }',
})
export class Icone {
  readonly nome = input.required<NomeIcone>();
  protected readonly caminhos = caminhos;
}
