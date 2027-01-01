import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { PaginaPlano } from './learning-pages';
import { PreviaPlano } from './learning-api';

// Dados fictícios exclusivos de teste.
const previa = (metas: PreviaPlano['goals']): PreviaPlano => ({
  target: { id: 1, name: 'Profissão fictícia', weeklyLearningHours: 3 },
  existingSkills: [{ id: 1, name: 'Competência confirmada fictícia' }],
  missingSkills: [
    { id: 2, name: 'Competência faltante fictícia' },
    { id: 3, name: 'Competência sem curso fictícia' },
  ],
  courses: [
    {
      id: 10,
      title: 'Curso fictício',
      institution: 'Instituição fictícia',
      durationMinutes: 125,
      accessUrl: 'https://example.test/curso',
      certificateType: 'PAGO',
      enrollmentDeadline: '2026-12-31',
      enrollmentOpen: true,
      skillId: 2,
    },
  ],
  goals: metas,
});

const planoEstudosVazio = () => ({
  courses: [],
  summary: {
    totalCourses: 0,
    notStartedCount: 0,
    inProgressCount: 0,
    completedCount: 0,
    completionPercent: 0,
    totalMinutes: 0,
    completedMinutes: 0,
    remainingMinutes: 0,
    coursesWithoutDuration: 0,
    remainingDurationIncomplete: false,
    weeklyLearningHours: 3,
    estimatedRemainingWeeks: 0,
  },
});

describe('Plano de desenvolvimento', () => {
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [PaginaPlano],
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])],
    });
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('estima o tempo no backend, diferencia certificado pago, trata competência sem curso e cria metas', () => {
    const pagina = TestBed.createComponent(PaginaPlano);
    pagina.detectChanges();
    http.expectOne('/api/v1/plans/preview').flush(previa([]));
    http.expectOne('/api/v1/study-plan').flush(planoEstudosVazio());
    pagina.detectChanges();
    const el = pagina.nativeElement as HTMLElement;
    expect(el.textContent).toContain('Competência confirmada fictícia');
    expect(el.textContent).toContain('Competência faltante fictícia');
    expect(el.textContent).toContain('Competência sem curso fictícia');
    expect(el.textContent).toContain('Curso gratuito');
    expect(el.textContent).toContain('31/12/2026');
    expect(el.textContent).toContain('Certificado pago');
    expect(el.textContent).toContain(
      'Ainda não existem cursos gratuitos disponíveis para esta competência',
    );

    (el.querySelector('input[type=checkbox]') as HTMLInputElement).click();
    const estimativa = http.expectOne('/api/v1/plans/preview/estimate');
    expect(estimativa.request.body).toEqual({ courseIds: [10] });
    estimativa.flush({ totalMinutes: 125, estimatedWeeks: 1 });
    pagina.detectChanges();
    expect(el.textContent).toContain('125 min');
    expect(el.textContent).toContain('1 semana');

    const botao = Array.from(el.querySelectorAll('button')).find((b) =>
      b.textContent?.includes('Criar metas'),
    ) as HTMLButtonElement;
    botao.click();
    http.expectOne({ method: 'POST', url: '/api/v1/plans' }).flush(
      previa([
        {
          id: 5,
          title: 'Desenvolver competência: Competência faltante fictícia',
          completedAt: null,
        },
        {
          id: 6,
          title: 'Desenvolver competência: Competência sem curso fictícia',
          completedAt: null,
        },
      ]),
    );
    pagina.detectChanges();
    expect(el.textContent).toContain('Desenvolver competência: Competência sem curso fictícia');
  });

  it('agrupa curso recomendado uma única vez listando todas as competências atendidas', () => {
    const pagina = TestBed.createComponent(PaginaPlano);
    pagina.detectChanges();
    const base = previa([]);
    http.expectOne('/api/v1/plans/preview').flush({
      ...base,
      courses: [
        base.courses[0],
        { ...base.courses[0], skillId: 3 },
      ],
    });
    http.expectOne('/api/v1/study-plan').flush(planoEstudosVazio());
    pagina.detectChanges();

    const el = pagina.nativeElement as HTMLElement;
    expect(el.querySelectorAll('input[type=checkbox]')).toHaveLength(1);
    expect(el.textContent).toContain('Competências atendidas:');
    expect(el.textContent).toContain('Competência faltante fictícia');
    expect(el.textContent).toContain('Competência sem curso fictícia');
  });

  it('informa carga horária indisponível sem inventar total', () => {
    const pagina = TestBed.createComponent(PaginaPlano);
    pagina.detectChanges();
    http.expectOne('/api/v1/plans/preview').flush(previa([]));
    http.expectOne('/api/v1/study-plan').flush(planoEstudosVazio());
    pagina.detectChanges();
    const el = pagina.nativeElement as HTMLElement;
    (el.querySelector('input[type=checkbox]') as HTMLInputElement).click();
    http
      .expectOne('/api/v1/plans/preview/estimate')
      .flush({ totalMinutes: null, estimatedWeeks: null });
    pagina.detectChanges();
    expect(el.textContent).toContain('não informa a carga horária');
  });

  it('identifica oferta encerrada quando exibida e desabilita sua seleção', () => {
    const pagina = TestBed.createComponent(PaginaPlano);
    pagina.detectChanges();
    const plano = previa([]);
    plano.courses[0].enrollmentOpen = false;
    http.expectOne('/api/v1/plans/preview').flush(plano);
    http.expectOne('/api/v1/study-plan').flush(planoEstudosVazio());
    pagina.detectChanges();
    const el = pagina.nativeElement as HTMLElement;
    expect(el.textContent).toMatch(/Inscrições encerradas\s+em\s+31\/12\/2026/);
    const checkbox = el.querySelector<HTMLInputElement>('input[type=checkbox]')!;
    expect(checkbox.disabled).toBe(true);
    checkbox.click();
    http.expectNone('/api/v1/plans/preview/estimate');
  });

  it('informa ofertas encerradas preservando metas e exibindo alternativas abertas quando existirem', () => {
    const pagina = TestBed.createComponent(PaginaPlano);
    pagina.detectChanges();
    const plano: PreviaPlano = {
      ...previa([
        {
          id: 9,
          title: 'Desenvolver competência: Competência sem curso fictícia',
          completedAt: null,
        },
      ]),
      skillsWithExpiredOffers: [2, 3],
    };
    http.expectOne('/api/v1/plans/preview').flush(plano);
    http.expectOne('/api/v1/study-plan').flush(planoEstudosVazio());
    pagina.detectChanges();
    const el = pagina.nativeElement as HTMLElement;
    expect(el.textContent).toContain(
      'Alguma oferta anterior para Competência faltante fictícia encerrou inscrições',
    );
    expect(el.textContent).toContain(
      'As ofertas gratuitas cadastradas anteriormente para esta competência estão com inscrições encerradas',
    );
    expect(el.textContent).toContain('Desenvolver competência: Competência sem curso fictícia');
  });

  it('agrupa curso recomendado uma única vez listando todas as competências atendidas', () => {
    const pagina = TestBed.createComponent(PaginaPlano);
    pagina.detectChanges();
    const base = previa([]);
    http.expectOne('/api/v1/plans/preview').flush({
      ...base,
      courses: [
        base.courses[0],
        { ...base.courses[0], skillId: 3 },
      ],
    });
    http.expectOne('/api/v1/study-plan').flush(planoEstudosVazio());
    pagina.detectChanges();

    const el = pagina.nativeElement as HTMLElement;
    expect(el.querySelectorAll('input[type=checkbox]')).toHaveLength(1);
    expect(el.textContent).toContain('Competências atendidas:');
    expect(el.textContent).toContain('Competência faltante fictícia');
    expect(el.textContent).toContain('Competência sem curso fictícia');
  });

  it('salva o plano de estudos, atualiza status para concluído e exibe convite para o currículo', () => {
    const pagina = TestBed.createComponent(PaginaPlano);
    pagina.detectChanges();
    http.expectOne('/api/v1/plans/preview').flush(previa([]));
    http.expectOne('/api/v1/study-plan').flush(planoEstudosVazio());
    pagina.detectChanges();

    const el = pagina.nativeElement as HTMLElement;
    (el.querySelector('input[type=checkbox]') as HTMLInputElement).click();
    http
      .expectOne('/api/v1/plans/preview/estimate')
      .flush({ totalMinutes: 125, estimatedWeeks: 1 });
    pagina.detectChanges();

    const btnSalvar = Array.from(el.querySelectorAll('button')).find((b) =>
      b.textContent?.includes('Salvar meu plano de estudos'),
    ) as HTMLButtonElement;
    btnSalvar.click();

    const cursoSalvo = {
      courseId: 10,
      title: 'Curso fictício',
      institution: 'Instituição fictícia',
      durationMinutes: 125,
      accessUrl: 'https://example.test/curso',
      certificateType: 'PAGO' as const,
      enrollmentDeadline: '2026-12-31',
      enrollmentOpen: true,
      skillNames: ['Competência faltante fictícia'],
      status: 'NAO_INICIADO' as const,
      addedAt: '2026-12-31T18:00:00Z',
      startedAt: null,
      completedAt: null,
      addedToResume: false,
    };
    const reqSalvar = http.expectOne({ method: 'PUT', url: '/api/v1/study-plan/courses' });
    expect(reqSalvar.request.body).toEqual({ courseIds: [10] });
    reqSalvar.flush({
      courses: [cursoSalvo],
      summary: {
        totalCourses: 1,
        notStartedCount: 1,
        inProgressCount: 0,
        completedCount: 0,
        completionPercent: 0,
        totalMinutes: 125,
        completedMinutes: 0,
        remainingMinutes: 125,
        coursesWithoutDuration: 0,
        remainingDurationIncomplete: false,
        weeklyLearningHours: 3,
        estimatedRemainingWeeks: 1,
      },
    });
    http
      .expectOne('/api/v1/plans/preview/estimate')
      .flush({ totalMinutes: 125, estimatedWeeks: 1 });
    pagina.detectChanges();
    expect(el.textContent).toContain('Plano de estudos salvo com sucesso.');

    const selectStatus = el.querySelector<HTMLSelectElement>('#status-curso-10')!;
    selectStatus.value = 'CONCLUIDO';
    selectStatus.dispatchEvent(new Event('change'));
    const reqStatus = http.expectOne({ method: 'PATCH', url: '/api/v1/study-plan/courses/10/status' });
    expect(reqStatus.request.body).toEqual({ status: 'CONCLUIDO' });
    reqStatus.flush({
      courses: [{ ...cursoSalvo, status: 'CONCLUIDO', completedAt: '2026-12-31T19:00:00Z' }],
      summary: {
        totalCourses: 1,
        notStartedCount: 0,
        inProgressCount: 0,
        completedCount: 1,
        completionPercent: 100,
        totalMinutes: 125,
        completedMinutes: 125,
        remainingMinutes: 0,
        coursesWithoutDuration: 0,
        remainingDurationIncomplete: false,
        weeklyLearningHours: 3,
        estimatedRemainingWeeks: 0,
      },
    });
    pagina.detectChanges();
    expect(el.textContent).toContain(
      'Parabéns! Você concluiu este curso. Deseja adicioná-lo ao seu currículo?',
    );
  });
});
