import { TestBed } from '@angular/core/testing';
import { CHAVE_TEMA_STORAGE, ServicoTema } from './tema';

describe('ServicoTema', () => {
  const originalMatchMedia = window.matchMedia;
  let listeners: ((evento: MediaQueryListEvent) => void)[] = [];
  let sistemaEscuroMock = false;

  function mockMatchMedia(escuroInicial: boolean): void {
    sistemaEscuroMock = escuroInicial;
    listeners = [];
    Object.defineProperty(window, 'matchMedia', {
      writable: true,
      configurable: true,
      value: () => ({
        get matches() {
          return sistemaEscuroMock;
        },
        media: '(prefers-color-scheme: dark)',
        addEventListener: (_tipo: string, cb: (evento: MediaQueryListEvent) => void) => {
          listeners.push(cb);
        },
        removeEventListener: (_tipo: string, cb: (evento: MediaQueryListEvent) => void) => {
          listeners = listeners.filter((item) => item !== cb);
        },
      }),
    });
  }

  beforeEach(() => {
    window.localStorage.clear();
    delete document.documentElement.dataset['tema'];
    delete document.documentElement.dataset['temaPreferencia'];
    document.documentElement.style.colorScheme = '';
    mockMatchMedia(false);
  });

  afterEach(() => {
    Object.defineProperty(window, 'matchMedia', {
      writable: true,
      configurable: true,
      value: originalMatchMedia,
    });
    window.localStorage.clear();
  });

  it('usa modo automático por padrão e segue a preferência do sistema', () => {
    mockMatchMedia(true);
    TestBed.configureTestingModule({});
    const servico = TestBed.inject(ServicoTema);

    expect(servico.preferencia()).toBe('auto');
    expect(servico.temaEfetivo()).toBe('escuro');
    expect(document.documentElement.dataset['tema']).toBe('escuro');
    expect(document.documentElement.style.colorScheme).toBe('dark');
  });

  it('persiste a preferência no localStorage e aplica claro e escuro imediatamente', () => {
    TestBed.configureTestingModule({});
    const servico = TestBed.inject(ServicoTema);

    servico.definirPreferencia('escuro');
    expect(window.localStorage.getItem(CHAVE_TEMA_STORAGE)).toBe('escuro');
    expect(servico.temaEfetivo()).toBe('escuro');
    expect(document.documentElement.dataset['tema']).toBe('escuro');
    expect(document.documentElement.dataset['temaPreferencia']).toBe('escuro');

    servico.definirPreferencia('claro');
    expect(window.localStorage.getItem(CHAVE_TEMA_STORAGE)).toBe('claro');
    expect(servico.temaEfetivo()).toBe('claro');
    expect(document.documentElement.dataset['tema']).toBe('claro');
    expect(document.documentElement.style.colorScheme).toBe('light');
  });

  it('restaura a preferência salva ao inicializar o serviço', () => {
    window.localStorage.setItem(CHAVE_TEMA_STORAGE, 'escuro');
    TestBed.configureTestingModule({});
    const servico = TestBed.inject(ServicoTema);

    expect(servico.preferencia()).toBe('escuro');
    expect(servico.temaEfetivo()).toBe('escuro');
    expect(document.documentElement.dataset['tema']).toBe('escuro');
  });

  it('atualiza o tema automaticamente quando a preferência do sistema muda no modo automático', () => {
    mockMatchMedia(false);
    TestBed.configureTestingModule({});
    const servico = TestBed.inject(ServicoTema);

    expect(servico.preferencia()).toBe('auto');
    expect(servico.temaEfetivo()).toBe('claro');

    sistemaEscuroMock = true;
    for (const ouvir of listeners) {
      ouvir({ matches: true } as MediaQueryListEvent);
    }
    expect(servico.temaEfetivo()).toBe('escuro');
    expect(document.documentElement.dataset['tema']).toBe('escuro');

    // Quando preferência fixa em claro, mudança do sistema não sobrescreve
    servico.definirPreferencia('claro');
    sistemaEscuroMock = true;
    for (const ouvir of listeners) {
      ouvir({ matches: true } as MediaQueryListEvent);
    }
    expect(servico.temaEfetivo()).toBe('claro');
  });
});
