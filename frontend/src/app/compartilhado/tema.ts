import { DOCUMENT } from '@angular/common';
import { DestroyRef, Injectable, computed, inject, signal } from '@angular/core';

export type PreferenciaTema = 'claro' | 'escuro' | 'auto';
export type TemaEfetivo = 'claro' | 'escuro';

export const CHAVE_TEMA_STORAGE = 'protagoniza.tema';

@Injectable({ providedIn: 'root' })
export class ServicoTema {
  private readonly documento = inject(DOCUMENT);
  private readonly destruicao = inject(DestroyRef);
  private readonly midiaEscuro = this.criarMediaQuery();
  private readonly sistemaEscuro = signal<boolean>(this.midiaEscuro?.matches ?? false);
  private readonly _preferencia = signal<PreferenciaTema>(this.lerPreferenciaSalva());

  readonly preferencia = this._preferencia.asReadonly();
  readonly temaEfetivo = computed<TemaEfetivo>(() => {
    const pref = this._preferencia();
    if (pref === 'auto') {
      return this.sistemaEscuro() ? 'escuro' : 'claro';
    }
    return pref;
  });

  constructor() {
    this.aplicarNoDocumento(this._preferencia(), this.temaEfetivo());
    if (this.midiaEscuro) {
      const aoAlterar = (evento: MediaQueryListEvent) => {
        this.sistemaEscuro.set(evento.matches);
        this.aplicarNoDocumento(this._preferencia(), this.temaEfetivo());
      };
      this.midiaEscuro.addEventListener('change', aoAlterar);
      this.destruicao.onDestroy(() => this.midiaEscuro?.removeEventListener('change', aoAlterar));
    }
  }

  definirPreferencia(nova: PreferenciaTema): void {
    this._preferencia.set(nova);
    this.salvarPreferencia(nova);
    this.aplicarNoDocumento(nova, this.temaEfetivo());
  }

  private criarMediaQuery(): MediaQueryList | null {
    const janela = this.documento.defaultView;
    if (!janela || typeof janela.matchMedia !== 'function') {
      return null;
    }
    return janela.matchMedia('(prefers-color-scheme: dark)');
  }

  private lerPreferenciaSalva(): PreferenciaTema {
    const janela = this.documento.defaultView;
    if (!janela) return 'auto';
    try {
      const salvo = janela.localStorage.getItem(CHAVE_TEMA_STORAGE);
      if (salvo === 'claro' || salvo === 'escuro' || salvo === 'auto') {
        return salvo;
      }
    } catch {
      // Storage indisponível (ex.: contexto restrito); mantém padrão automático.
    }
    return 'auto';
  }

  private salvarPreferencia(valor: PreferenciaTema): void {
    const janela = this.documento.defaultView;
    if (!janela) return;
    try {
      janela.localStorage.setItem(CHAVE_TEMA_STORAGE, valor);
    } catch {
      // Ignora indisponibilidade de storage sem interromper a aplicação do tema.
    }
  }

  private aplicarNoDocumento(preferencia: PreferenciaTema, efetivo: TemaEfetivo): void {
    const raiz = this.documento.documentElement;
    raiz.dataset['tema'] = efetivo;
    raiz.dataset['temaPreferencia'] = preferencia;
    raiz.style.colorScheme = efetivo === 'escuro' ? 'dark' : 'light';
  }
}
