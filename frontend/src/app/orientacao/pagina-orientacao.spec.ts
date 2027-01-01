import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { routes } from '../app.routes';
import { PaginaOrientacao } from './pagina-orientacao';

const PERGUNTAS_EXEMPLO = [
  {
    id: 1,
    texto: 'Pergunta 1',
    alternativas: [
      { id: 101, texto: 'Opção 1A' },
      { id: 102, texto: 'Opção 1B' },
    ],
  },
  {
    id: 2,
    texto: 'Pergunta 2',
    alternativas: [
      { id: 201, texto: 'Opção 2A' },
      { id: 202, texto: 'Opção 2B' },
    ],
  },
];

describe('Persistência e retomada do questionário de orientação', () => {
  beforeEach(() =>
    TestBed.configureTestingModule({
      providers: [provideRouter(routes), provideHttpClient(), provideHttpClientTesting()],
    }),
  );

  afterEach(() => TestBed.inject(HttpTestingController).verify());

  it('restaura progresso parcial na etapa salva e exibe contagem correta', () => {
    const http = TestBed.inject(HttpTestingController);
    const pagina = TestBed.createComponent(PaginaOrientacao);
    http.expectOne('/api/v1/orientacao/questionario').flush({ perguntas: PERGUNTAS_EXEMPLO });
    http.expectOne('/api/v1/orientacao/progresso').flush({
      estado: 'IN_PROGRESS',
      etapaAtual: 1,
      revisaoPendente: false,
      atualizadoEm: '2026-12-24T19:00:00Z',
      concluidoEm: null,
      respostas: [{ perguntaId: 1, alternativaId: 102 }],
      resultado: [],
    });
    pagina.detectChanges();

    const el: HTMLElement = pagina.nativeElement;
    expect(el.querySelector('legend')?.textContent).toBe('Pergunta 2');
    expect(el.textContent).toContain('1 de 2 respondidas');
  });

  it('mostra salvamento automático, trata falha e permite nova tentativa preservando a resposta', () => {
    const http = TestBed.inject(HttpTestingController);
    const pagina = TestBed.createComponent(PaginaOrientacao);
    http.expectOne('/api/v1/orientacao/questionario').flush({ perguntas: PERGUNTAS_EXEMPLO });
    http.expectOne('/api/v1/orientacao/progresso').flush({
      estado: 'NOT_STARTED',
      etapaAtual: 0,
      revisaoPendente: false,
      atualizadoEm: null,
      concluidoEm: null,
      respostas: [],
      resultado: [],
    });
    pagina.detectChanges();

    const el: HTMLElement = pagina.nativeElement;
    el.querySelector<HTMLInputElement>('input[type=radio]')!.click();
    pagina.detectChanges();
    expect(el.textContent).toContain('Salvando progresso...');

    http
      .expectOne({ method: 'PUT', url: '/api/v1/orientacao/respostas/1' })
      .flush({ detail: 'Falha temporária' }, { status: 503, statusText: 'Service Unavailable' });
    pagina.detectChanges();
    expect(el.textContent).toContain('Não foi possível salvar. Tente novamente.');
    expect(el.querySelector<HTMLInputElement>('input[type=radio]')!.checked).toBe(true);

    const tentarNovamente = Array.from(el.querySelectorAll('button')).find((b) =>
      b.textContent?.includes('Tentar novamente'),
    )!;
    tentarNovamente.click();
    http.expectOne('/api/v1/orientacao/progresso').flush({
      estado: 'NOT_STARTED',
      etapaAtual: 0,
      revisaoPendente: false,
      atualizadoEm: null,
      concluidoEm: null,
      respostas: [],
      resultado: [],
    });
    http.expectOne({ method: 'PUT', url: '/api/v1/orientacao/respostas/1' }).flush({
      perguntaId: 1,
      alternativaId: 101,
      versao: 1,
      totalRespondidas: 1,
      revisaoPendente: false,
      atualizadoEm: '2026-12-24T19:01:00Z',
    });
    pagina.detectChanges();
    expect(el.textContent).toContain('Progresso salvo');
  });

  it('restaura resultado concluído, avisa na revisão e exige confirmação para reiniciar', () => {
    const http = TestBed.inject(HttpTestingController);
    const pagina = TestBed.createComponent(PaginaOrientacao);
    http.expectOne('/api/v1/orientacao/questionario').flush({ perguntas: PERGUNTAS_EXEMPLO });
    http.expectOne('/api/v1/orientacao/progresso').flush({
      estado: 'COMPLETED',
      etapaAtual: 1,
      revisaoPendente: false,
      atualizadoEm: '2026-12-24T19:00:00Z',
      concluidoEm: '2026-12-24T19:00:00Z',
      respostas: [
        { perguntaId: 1, alternativaId: 101 },
        { perguntaId: 2, alternativaId: 201 },
      ],
      resultado: [
        { areaId: 1, nome: 'Tecnologia da Informação', pontos: 6, indice: 100 },
        { areaId: 2, nome: 'Educação', pontos: 2, indice: 33 },
      ],
    });
    pagina.detectChanges();

    const el: HTMLElement = pagina.nativeElement;
    expect(el.textContent).toContain('Suas afinidades profissionais');
    expect(el.textContent).toContain('Tecnologia da Informação');

    // Revisar respostas e alterar uma alternativa sinaliza revisão pendente.
    Array.from(el.querySelectorAll('button'))
      .find((b) => b.textContent?.includes('Revisar respostas'))!
      .click();
    pagina.detectChanges();
    const opcoes = el.querySelectorAll<HTMLInputElement>('input[type=radio]');
    opcoes[1].click();
    http.expectOne({ method: 'PUT', url: '/api/v1/orientacao/respostas/1' }).flush({
      perguntaId: 1,
      alternativaId: 102,
      totalRespondidas: 2,
      revisaoPendente: true,
      atualizadoEm: '2026-12-24T19:05:00Z',
    });
    pagina.detectChanges();
    expect(el.textContent).toContain('Você alterou respostas após o último cálculo');

    // Voltar ao resultado salvo e solicitar reinício com confirmação explícita.
    Array.from(el.querySelectorAll('button'))
      .find((b) => b.textContent?.includes('Ver último resultado salvo'))!
      .click();
    pagina.detectChanges();
    expect(el.textContent).toContain('Índice de afinidade: 100/100');
    expect(el.textContent).toContain('Uma pontuação menor não significa falta de capacidade');
    Array.from(el.querySelectorAll('button'))
      .find((b) => b.textContent?.includes('Refazer questionário'))!
      .click();
    pagina.detectChanges();
    const dialogo = el.querySelector('[role=alertdialog]')!;
    expect(dialogo.textContent).toContain('Refazer questionário?');
    expect(dialogo.textContent).toContain('suas respostas e seu resultado atual serão substituídos');

    Array.from(dialogo.querySelectorAll('button'))
      .find((b) => b.textContent?.trim() === 'Cancelar')!
      .click();
    pagina.detectChanges();
    expect(el.querySelector('[role=alertdialog]')).toBeNull();
    expect(el.textContent).toContain('Índice de afinidade: 100/100');

    Array.from(el.querySelectorAll('button'))
      .find((b) => b.textContent?.includes('Refazer questionário'))!
      .click();
    pagina.detectChanges();
    Array.from(el.querySelectorAll<HTMLButtonElement>('[role=alertdialog] button'))
      .find((b) => b.textContent?.trim() === 'Refazer questionário')!
      .click();
    const reinicio = http.expectOne({ method: 'POST', url: '/api/v1/orientacao/reiniciar' });
    expect(reinicio.request.body).toEqual({ confirmado: true });
    reinicio.flush(null, { status: 204, statusText: 'No Content' });
    pagina.detectChanges();
    expect(el.textContent).toContain('0 de 2 respondidas');
  });

  it('serializa cliques rápidos e só exibe Progresso salvo após confirmar a última alternativa', () => {
    const http = TestBed.inject(HttpTestingController);
    const pagina = TestBed.createComponent(PaginaOrientacao);
    http.expectOne('/api/v1/orientacao/questionario').flush({ perguntas: PERGUNTAS_EXEMPLO });
    http.expectOne('/api/v1/orientacao/progresso').flush({
      estado: 'NOT_STARTED',
      etapaAtual: 0,
      revisaoPendente: false,
      atualizadoEm: null,
      concluidoEm: null,
      respostas: [],
      resultado: [],
    });
    pagina.detectChanges();

    const el: HTMLElement = pagina.nativeElement;
    const opcoes = el.querySelectorAll<HTMLInputElement>('input[type=radio]');
    // Clique rápido: 101, depois 102 enquanto 101 ainda está em andamento.
    opcoes[0].click();
    opcoes[1].click();
    pagina.detectChanges();

    const primeira = http.expectOne({ method: 'PUT', url: '/api/v1/orientacao/respostas/1' });
    expect(primeira.request.body.alternativaId).toBe(101);
    expect(primeira.request.body.versaoBase).toBe(0);
    primeira.flush({
      perguntaId: 1,
      alternativaId: 101,
      versao: 1,
      totalRespondidas: 1,
      revisaoPendente: false,
      atualizadoEm: '2026-12-24T19:10:00Z',
    });
    pagina.detectChanges();
    // Ainda falta salvar 102: não pode exibir "Progresso salvo" prematuramente!
    expect(el.textContent).toContain('Salvando progresso...');
    expect(el.textContent).not.toContain('Progresso salvo');

    const segunda = http.expectOne({ method: 'PUT', url: '/api/v1/orientacao/respostas/1' });
    expect(segunda.request.body.alternativaId).toBe(102);
    expect(segunda.request.body.versaoBase).toBe(1);
    segunda.flush({
      perguntaId: 1,
      alternativaId: 102,
      versao: 2,
      totalRespondidas: 1,
      revisaoPendente: false,
      atualizadoEm: '2026-12-24T19:10:01Z',
    });
    pagina.detectChanges();
    expect(el.textContent).toContain('Progresso salvo');
  });

  it('revisa pergunta após F5 ou navegação com versão elevada e não mostra Progresso salvo se backend divergir', () => {
    const http = TestBed.inject(HttpTestingController);
    const pagina = TestBed.createComponent(PaginaOrientacao);
    http.expectOne('/api/v1/orientacao/questionario').flush({ perguntas: PERGUNTAS_EXEMPLO });
    // Simula retomada após F5/novo login onde a pergunta 1 já estava na versão 8 no PostgreSQL.
    http.expectOne('/api/v1/orientacao/progresso').flush({
      estado: 'IN_PROGRESS',
      etapaAtual: 0,
      revisaoPendente: false,
      atualizadoEm: '2026-12-24T19:00:00Z',
      concluidoEm: null,
      respostas: [{ perguntaId: 1, alternativaId: 101, versao: 8 }],
      resultado: [],
    });
    pagina.detectChanges();

    const el: HTMLElement = pagina.nativeElement;
    const opcoes = el.querySelectorAll<HTMLInputElement>('input[type=radio]');
    opcoes[1].click();

    const envio = http.expectOne({ method: 'PUT', url: '/api/v1/orientacao/respostas/1' });
    expect(envio.request.body.versaoBase).toBe(8);
    expect(envio.request.body.alternativaId).toBe(102);
    // Se o backend devolvesse uma alternativa diferente (atualização ignorada), NÃO exibe "Progresso salvo".
    envio.flush({
      perguntaId: 1,
      alternativaId: 101,
      versao: 8,
      totalRespondidas: 1,
      revisaoPendente: false,
      atualizadoEm: '2026-12-24T19:11:00Z',
    });
    pagina.detectChanges();
    expect(el.textContent).not.toContain('Progresso salvo');
    expect(el.textContent).toContain('Não foi possível salvar. Tente novamente.');
  });
});
