import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { PaginaMetas, ordenarMetasPendentesPrimeiro } from './goals-page';

describe('PaginaMetas', () => {
  beforeEach(() =>
    TestBed.configureTestingModule({
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
    }),
  );

  afterEach(() => TestBed.inject(HttpTestingController).verify());

  it('ordena metas pendentes antes das concluídas mantendo as mais recentes primeiro', () => {
    const ordenadas = ordenarMetasPendentesPrimeiro([
      { id: 10, title: 'Concluída recente', developmentPlanId: null, completedAt: '2026-12-26T10:00:00Z' },
      { id: 5, title: 'Pendente antiga', developmentPlanId: null, completedAt: null },
      { id: 12, title: 'Pendente recente', developmentPlanId: null, completedAt: null },
      { id: 2, title: 'Concluída antiga', developmentPlanId: null, completedAt: '2026-12-25T10:00:00Z' },
    ]);
    expect(ordenadas.map((m) => m.id)).toEqual([12, 5, 10, 2]);
  });

  it('exibe estado inicial sem metas, incentivo e exemplos ilustrativos sem gravar nada', () => {
    const http = TestBed.inject(HttpTestingController);
    const fixture = TestBed.createComponent(PaginaMetas);
    http.expectOne('/api/v1/goals?page=0').flush({ items: [], hasNext: false });
    http.expectOne('/api/v1/goals/progress').flush({ completed: 0, total: 0, percent: 0 });
    fixture.detectChanges();

    const el: HTMLElement = fixture.nativeElement;
    expect(el.textContent).toContain('Meu progresso');
    expect(el.textContent).toContain('0%');
    expect(el.textContent).toContain('Comece criando uma meta pessoal');
    expect(el.textContent).toContain('Atualizar meu currículo');
    expect(el.querySelector('form')).toBeNull();
  });

  it('carrega múltiplas páginas, separa metas do plano e pessoais, filtra e ordena globalmente', () => {
    const http = TestBed.inject(HttpTestingController);
    const fixture = TestBed.createComponent(PaginaMetas);

    // Página 0 com hasNext=true -> deve buscar automaticamente página 1
    http.expectOne('/api/v1/goals?page=0').flush({
      items: [
        { id: 25, title: 'Meta Pessoal Concluída P0', developmentPlanId: null, completedAt: '2026-12-26T10:00:00Z' },
        { id: 24, title: 'Desenvolver SQL', developmentPlanId: 1, completedAt: null },
      ],
      hasNext: true,
    });
    http.expectOne('/api/v1/goals?page=1').flush({
      items: [
        { id: 2, title: 'Meta Pessoal Pendente P1', developmentPlanId: null, completedAt: null },
        { id: 1, title: 'Desenvolver Excel', developmentPlanId: 1, completedAt: '2026-12-25T10:00:00Z' },
      ],
      hasNext: false,
    });
    http.expectOne('/api/v1/goals/progress').flush({ completed: 2, total: 4, percent: 50 });
    fixture.detectChanges();

    const el: HTMLElement = fixture.nativeElement;
    expect(el.textContent).toContain('Você concluiu 2 de 4 metas. Continue avançando!');

    const listaPlano = el.querySelector('[aria-label="Lista de metas do plano de desenvolvimento"]')!;
    const listaPessoais = el.querySelector('[aria-label="Lista de metas pessoais"]')!;
    const titulosPlano = [...listaPlano.querySelectorAll('.card-meta-titulo')].map((n) => n.textContent?.trim());
    const titulosPessoais = [...listaPessoais.querySelectorAll('.card-meta-titulo')].map((n) => n.textContent?.trim());

    // Pendentes antes de concluídas em ambas as seções, incluindo página 1
    expect(titulosPlano).toEqual(['Desenvolver SQL', 'Desenvolver Excel']);
    expect(titulosPessoais).toEqual(['Meta Pessoal Pendente P1', 'Meta Pessoal Concluída P0']);

    // Metas do plano não oferecem botão Editar
    expect(listaPlano.textContent).not.toContain('Editar');

    // Filtro Pendentes
    const btnPendentes = [...el.querySelectorAll('button')].find((b) =>
      b.textContent?.includes('Pendentes (2)'),
    )!;
    btnPendentes.click();
    fixture.detectChanges();
    expect(el.textContent).toContain('Desenvolver SQL');
    expect(el.textContent).toContain('Meta Pessoal Pendente P1');
    expect(el.textContent).not.toContain('Desenvolver Excel');
    expect(el.textContent).not.toContain('Meta Pessoal Concluída P0');
  });

  it('abre formulário "+ Nova meta", preserva texto em erro temporário e exige confirmação para concluir', () => {
    const http = TestBed.inject(HttpTestingController);
    const fixture = TestBed.createComponent(PaginaMetas);
    http.expectOne('/api/v1/goals?page=0').flush({
      items: [{ id: 10, title: 'Estudar inglês', developmentPlanId: null, completedAt: null }],
      hasNext: false,
    });
    http.expectOne('/api/v1/goals/progress').flush({ completed: 0, total: 1, percent: 0 });
    fixture.detectChanges();

    const el: HTMLElement = fixture.nativeElement;
    // Abre "+ Nova meta"
    const btnNova = [...el.querySelectorAll('button')].find((b) =>
      b.textContent?.includes('Nova meta'),
    )!;
    btnNova.click();
    fixture.detectChanges();

    const input = el.querySelector<HTMLInputElement>('#goal-title')!;
    input.value = 'Preparar portfólio';
    input.dispatchEvent(new Event('input'));
    el.querySelector('form')!.dispatchEvent(new Event('submit', { cancelable: true }));

    // Erro 503 deve preservar o formulário aberto com o texto digitado
    http
      .expectOne({ method: 'POST', url: '/api/v1/goals' })
      .flush({ detail: 'Indisponível temporariamente' }, { status: 503, statusText: 'Service Unavailable' });
    fixture.detectChanges();
    expect(el.querySelector<HTMLInputElement>('#goal-title')!.value).toBe('Preparar portfólio');
    expect(el.textContent).toContain('Indisponível temporariamente');

    // Cancela criação e testa confirmação de conclusão
    const btnCancelarForm = [...el.querySelectorAll<HTMLButtonElement>('form button')].find((b) =>
      b.textContent?.trim() === 'Cancelar',
    )!;
    btnCancelarForm.click();
    fixture.detectChanges();
    expect(el.querySelector('form')).toBeNull();

    const btnConcluir = [...el.querySelectorAll('button')].find((b) =>
      b.textContent?.includes('Marcar como concluída'),
    )!;
    btnConcluir.click();
    fixture.detectChanges();
    expect(el.textContent).toContain(
      'Deseja marcar esta meta como concluída? Caso marque por engano, você poderá reabri-la a qualquer momento.',
    );

    // Confirma conclusão -> 100%
    const btnConfirmar = [...el.querySelectorAll('button')].find((b) =>
      b.textContent?.includes('Confirmar conclusão'),
    )!;
    btnConfirmar.click();
    http
      .expectOne({ method: 'POST', url: '/api/v1/goals/10/completion' })
      .flush({ id: 10, title: 'Estudar inglês', developmentPlanId: null, completedAt: '2026-12-26T15:00:00Z' });
    http.expectOne('/api/v1/goals?page=0').flush({
      items: [{ id: 10, title: 'Estudar inglês', developmentPlanId: null, completedAt: '2026-12-26T15:00:00Z' }],
      hasNext: false,
    });
    http.expectOne('/api/v1/goals/progress').flush({ completed: 1, total: 1, percent: 100 });
    fixture.detectChanges();

    expect(el.textContent).toContain('100%');
    expect(el.textContent).toContain('Parabéns!');
  });

  it('permite reabrir meta concluída e excluir meta pessoal mediante confirmação', () => {
    const http = TestBed.inject(HttpTestingController);
    const fixture = TestBed.createComponent(PaginaMetas);
    fixture.detectChanges();
    http.expectOne('/api/v1/goals?page=0').flush({
      items: [
        {
          id: 20,
          title: 'Revisar LinkedIn',
          developmentPlanId: null,
          status: 'CONCLUIDA',
          completedAt: '2026-12-31T12:00:00Z',
        },
      ],
      hasNext: false,
    });
    http
      .expectOne('/api/v1/goals/progress')
      .flush({ completed: 1, inProgress: 0, pending: 0, total: 1, percent: 100 });
    fixture.detectChanges();

    const el: HTMLElement = fixture.nativeElement;
    const btnReabrir = [...el.querySelectorAll('button')].find((b) =>
      b.textContent?.includes('Reabrir meta'),
    )!;
    btnReabrir.click();
    const reqReabrir = http.expectOne({ method: 'PATCH', url: '/api/v1/goals/20/status' });
    expect(reqReabrir.request.body).toEqual({ status: 'PENDENTE' });
    reqReabrir.flush({
      id: 20,
      title: 'Revisar LinkedIn',
      developmentPlanId: null,
      status: 'PENDENTE',
      completedAt: null,
    });
    http.expectOne('/api/v1/goals?page=0').flush({
      items: [
        {
          id: 20,
          title: 'Revisar LinkedIn',
          developmentPlanId: null,
          status: 'PENDENTE',
          completedAt: null,
        },
      ],
      hasNext: false,
    });
    http
      .expectOne('/api/v1/goals/progress')
      .flush({ completed: 0, inProgress: 0, pending: 1, total: 1, percent: 0 });
    fixture.detectChanges();

    const btnExcluir = [...el.querySelectorAll('button')].find((b) =>
      b.textContent?.includes('Excluir'),
    )!;
    btnExcluir.click();
    fixture.detectChanges();
    const btnConfirmarExclusao = [...el.querySelectorAll('button')].find((b) =>
      b.textContent?.includes('Confirmar exclusão'),
    )!;
    btnConfirmarExclusao.click();
    http.expectOne({ method: 'DELETE', url: '/api/v1/goals/20' }).flush(null);
    http.expectOne('/api/v1/goals?page=0').flush({ items: [], hasNext: false });
    http
      .expectOne('/api/v1/goals/progress')
      .flush({ completed: 0, inProgress: 0, pending: 0, total: 0, percent: 0 });
    fixture.detectChanges();
    expect(el.textContent).toContain('Meta pessoal excluída com sucesso.');
  });
});
