import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { routes } from './app.routes';
import { interceptarTokenDeAcesso, Sessao } from './autenticacao/session';
import { PaginaCursos, PaginaOportunidades } from './capacitacao/learning-pages';
import { PaginaMetas } from './metas/goals-page';
import { PaginaOrientacao } from './orientacao/pagina-orientacao';
import { PaginaPerfil } from './perfil/profile-page';

describe('Rotas e sessão', () => {
  beforeEach(() =>
    TestBed.configureTestingModule({
      providers: [
        provideRouter(routes),
        provideHttpClient(withInterceptors([interceptarTokenDeAcesso])),
        provideHttpClientTesting(),
      ],
    }),
  );

  afterEach(() => TestBed.inject(HttpTestingController).verify());

  it('permite acessar o pitch sem sessão', async () => {
    const harness = await RouterTestingHarness.create('/pitch');
    const el = harness.routeNativeElement!;
    expect(el.querySelector('h1')?.textContent).toBe('Pitch');
    const linkYoutube = el.querySelector<HTMLAnchorElement>('a[href="https://youtu.be/Pr_uZ8Y7l54"]');
    expect(linkYoutube?.textContent).toContain('Assistir ao pitch no YouTube');
    expect(linkYoutube?.target).toBe('_blank');
    expect(linkYoutube?.rel).toContain('noopener');
    expect(el.textContent).toContain('Amanda Sá');
    expect(el.textContent).toContain('Plataforma de oportunidades profissionais para mulheres');
    expect(el.textContent).toContain('4 minutos e 55 segundos');
    expect(el.textContent).not.toContain('ainda não está disponível');
  });

  it('redireciona a rota privada de perfil para o login', async () => {
    const http = TestBed.inject(HttpTestingController);
    const harness = await RouterTestingHarness.create();
    const navegacao = harness.navigateByUrl('/perfil');
    await new Promise((resolve) => setTimeout(resolve, 0));
    http
      .expectOne({ method: 'POST', url: '/api/v1/auth/refresh' })
      .flush({ detail: 'Sessão expirada' }, { status: 401, statusText: 'Unauthorized' });
    await navegacao;
    expect(TestBed.inject(Router).url).toBe('/entrar?retorno=%2Fperfil');
  });

  it('oferece recuperação no login e confirma a solicitação com uma mensagem genérica', async () => {
    const http = TestBed.inject(HttpTestingController);
    const harness = await RouterTestingHarness.create('/entrar');
    expect(
      harness.routeNativeElement?.querySelector('a[href="/recuperar-senha"]')?.textContent,
    ).toContain('Esqueci minha senha');
    await harness.navigateByUrl('/recuperar-senha');
    const pagina = harness.routeNativeElement!;
    const campo = pagina.querySelector<HTMLInputElement>('#recuperacao-email')!;
    campo.value = 'teste@example.test';
    campo.dispatchEvent(new Event('input'));
    pagina.querySelector('form')!.dispatchEvent(new Event('submit', { cancelable: true }));
    const pedido = http.expectOne({ method: 'POST', url: '/api/v1/auth/password-reset/request' });
    expect(pedido.request.body).toEqual({ email: 'teste@example.test' });
    pedido.flush(null, { status: 202, statusText: 'Accepted' });
    harness.detectChanges();
    expect(pagina.querySelector('[role="status"]')?.textContent).toContain('Se houver uma conta');
  });

  it('confere a repetição da senha antes de enviar e confirma a redefinição', async () => {
    const token = 'a'.repeat(43);
    const http = TestBed.inject(HttpTestingController);
    const harness = await RouterTestingHarness.create('/redefinir-senha#token=' + token);
    const pagina = harness.routeNativeElement!;
    const form = pagina.querySelector('form')!;
    const senha = form.querySelector<HTMLInputElement>('#nova-senha')!;
    const confirmacao = form.querySelector<HTMLInputElement>('#confirmar-senha')!;
    senha.value = 'nova senha de teste';
    senha.dispatchEvent(new Event('input'));
    form.dispatchEvent(new Event('submit', { cancelable: true }));
    harness.detectChanges();
    expect(pagina.querySelector('[role="alert"]')?.textContent).toContain('precisam ser iguais');
    http.expectNone('/api/v1/auth/password-reset/confirm');

    confirmacao.value = senha.value;
    confirmacao.dispatchEvent(new Event('input'));
    form.dispatchEvent(new Event('submit', { cancelable: true }));
    const pedido = http.expectOne({ method: 'POST', url: '/api/v1/auth/password-reset/confirm' });
    expect(pedido.request.body).toEqual({ token, password: senha.value });
    pedido.flush(null, { status: 204, statusText: 'No Content' });
    harness.detectChanges();
    expect(pagina.querySelector('[role="status"]')?.textContent).toContain('Senha alterada');
  });

  it('valida limites de senha (11, 12, 128 e 129 caracteres) no cadastro', async () => {
    const http = TestBed.inject(HttpTestingController);
    const cadHarness = await RouterTestingHarness.create('/cadastro');
    const cadPagina = cadHarness.routeNativeElement!;
    expect(cadPagina.textContent).toContain('Use entre 12 e 128 caracteres.');
    const cadForm = cadPagina.querySelector('form')!;
    const nome = cadForm.querySelector<HTMLInputElement>('#name')!;
    const email = cadForm.querySelector<HTMLInputElement>('#email')!;
    const senhaCad = cadForm.querySelector<HTMLInputElement>('#password')!;
    nome.value = 'Usuária Limite';
    nome.dispatchEvent(new Event('input'));
    email.value = 'limite@example.test';
    email.dispatchEvent(new Event('input'));

    for (const invalida of ['a'.repeat(11), 'b'.repeat(129)]) {
      senhaCad.value = invalida;
      senhaCad.dispatchEvent(new Event('input'));
      cadForm.dispatchEvent(new Event('submit', { cancelable: true }));
      cadHarness.detectChanges();
      expect(cadPagina.querySelector('[role="alert"]')?.textContent).toContain(
        'Use entre 12 e 128 caracteres.',
      );
      http.expectNone('/api/v1/auth/register');
    }

    for (const valida of ['c'.repeat(12), 'd'.repeat(128)]) {
      await cadHarness.navigateByUrl('/cadastro');
      const f = cadHarness.routeNativeElement!.querySelector('form')!;
      const n = f.querySelector<HTMLInputElement>('#name')!;
      const e = f.querySelector<HTMLInputElement>('#email')!;
      const s = f.querySelector<HTMLInputElement>('#password')!;
      n.value = 'Usuária Limite';
      n.dispatchEvent(new Event('input'));
      e.value = 'limite@example.test';
      e.dispatchEvent(new Event('input'));
      s.value = valida;
      s.dispatchEvent(new Event('input'));
      f.dispatchEvent(new Event('submit', { cancelable: true }));
      const req = http.expectOne({ method: 'POST', url: '/api/v1/auth/register' });
      expect(req.request.body.password).toBe(valida);
      req.flush({ message: 'ok' }, { status: 202, statusText: 'Accepted' });
      await cadHarness.fixture.whenStable();
    }
  });

  it('valida limites de senha (11, 12, 128 e 129 caracteres) na redefinição', async () => {
    const http = TestBed.inject(HttpTestingController);
    const token = 'z'.repeat(43);
    const resetHarness = await RouterTestingHarness.create('/redefinir-senha#token=' + token);
    const resetPagina = resetHarness.routeNativeElement!;
    expect(resetPagina.textContent).toContain('Use entre 12 e 128 caracteres.');
    const resetForm = resetPagina.querySelector('form')!;
    const nova = resetForm.querySelector<HTMLInputElement>('#nova-senha')!;
    const conf = resetForm.querySelector<HTMLInputElement>('#confirmar-senha')!;

    for (const invalida of ['x'.repeat(11), 'y'.repeat(129)]) {
      nova.value = invalida;
      nova.dispatchEvent(new Event('input'));
      conf.value = invalida;
      conf.dispatchEvent(new Event('input'));
      resetForm.dispatchEvent(new Event('submit', { cancelable: true }));
      resetHarness.detectChanges();
      expect(resetPagina.querySelector('[role="alert"]')?.textContent).toContain(
        'Use entre 12 e 128 caracteres.',
      );
      http.expectNone('/api/v1/auth/password-reset/confirm');
    }

    for (const valida of ['m'.repeat(12), 'n'.repeat(128)]) {
      await resetHarness.navigateByUrl('/entrar');
      await resetHarness.navigateByUrl('/redefinir-senha#token=' + token);
      const p = resetHarness.routeNativeElement!;
      const f = p.querySelector('form')!;
      const s1 = f.querySelector<HTMLInputElement>('#nova-senha')!;
      const s2 = f.querySelector<HTMLInputElement>('#confirmar-senha')!;
      s1.value = valida;
      s1.dispatchEvent(new Event('input'));
      s2.value = valida;
      s2.dispatchEvent(new Event('input'));
      f.dispatchEvent(new Event('submit', { cancelable: true }));
      const req = http.expectOne({ method: 'POST', url: '/api/v1/auth/password-reset/confirm' });
      expect(req.request.body).toEqual({ token, password: valida });
      req.flush(null, { status: 204, statusText: 'No Content' });
      resetHarness.detectChanges();
      expect(p.querySelector('[role="status"]')?.textContent).toContain('Senha alterada');
    }
  });

  it('entra na visão geral, mostra os dados da API e marca a rota ativa', async () => {
    const http = TestBed.inject(HttpTestingController);
    const harness = await RouterTestingHarness.create('/entrar');
    const form = harness.routeNativeElement!.querySelector('form')!;
    const email = form.querySelector<HTMLInputElement>('#email')!;
    const senha = form.querySelector<HTMLInputElement>('#password')!;
    for (const [campo, valor] of [
      [email, 'teste@example.test'],
      [senha, 'senha de teste local'],
    ] as const) {
      campo.value = valor;
      campo.dispatchEvent(new Event('input'));
    }
    form.querySelector<HTMLButtonElement>('[aria-label="Mostrar senha"]')!.click();
    harness.detectChanges();
    expect(senha.type).toBe('text');
    form.querySelector<HTMLButtonElement>('[aria-label="Ocultar senha"]')!.click();
    harness.detectChanges();
    expect(senha.type).toBe('password');
    form.dispatchEvent(new Event('submit', { cancelable: true }));
    http.expectOne({ method: 'POST', url: '/api/v1/auth/login' }).flush({
      accessToken: 'token-test',
      expiresAt: new Date(Date.now() + 60_000).toISOString(),
    });
    await harness.fixture.whenStable();
    expect(TestBed.inject(Router).url).toBe('/visao-geral');
    const perfil = http.expectOne('/api/v1/profile/me');
    expect(perfil.request.headers.get('Authorization')).toBe('Bearer token-test');
    perfil.flush({ name: 'Nome de teste', employmentSituation: 'FIRST_JOB' });
    http.expectOne('/api/v1/goals/progress').flush({ completed: 1, total: 2, percent: 50 });
    http.expectOne('/api/v1/goals?page=0').flush({
      items: [{ id: 1, title: 'Meta pendente de teste', completedAt: null }],
      hasNext: false,
    });
    http
      .expectOne('/api/v1/plans/preview')
      .flush(
        { detail: 'Selecione a profissão desejada no perfil' },
        { status: 409, statusText: 'Conflict' },
      );
    http.expectOne('/api/v1/study-plan').flush({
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
        weeklyLearningHours: null,
        estimatedRemainingWeeks: null,
      },
    });
    harness.detectChanges();
    const pagina = harness.routeNativeElement!;
    expect(pagina.querySelector('h1')?.textContent).toContain('Nome de teste');
    expect(pagina.querySelector('progress')?.value).toBe(50);
    expect(pagina.textContent).toContain('Meta pendente de teste');
    expect(pagina.textContent).toContain('Selecione a profissão desejada no perfil');
    expect(pagina.querySelector('[aria-current="page"]')?.textContent).toContain('Visão geral');

    pagina.querySelector<HTMLButtonElement>('.botao-sair')!.click();
    const logout = http.expectOne({ method: 'POST', url: '/api/v1/account/logout' });
    expect(logout.request.headers.get('Authorization')).toBe('Bearer token-test');
    logout.flush(null, { status: 204, statusText: 'No Content' });
    await harness.fixture.whenStable();
    expect(TestBed.inject(Router).url).toBe('/entrar');
  });

  it('exige confirmação e senha antes de excluir a conta e encerra a sessão', async () => {
    const http = TestBed.inject(HttpTestingController);
    const sessao = TestBed.inject(Sessao);
    sessao.autenticar('excluir@example.test', 'senha fictícia de teste').subscribe();
    http.expectOne('/api/v1/auth/login').flush({
      accessToken: 'token-exclusao',
      expiresAt: new Date(Date.now() + 60_000).toISOString(),
    });
    const harness = await RouterTestingHarness.create('/perfil/excluir-conta');
    const pagina = harness.routeNativeElement!;
    const senha = pagina.querySelector<HTMLInputElement>('#senha-exclusao')!;
    const confirmacao = pagina.querySelector<HTMLInputElement>('#confirmar-exclusao')!;
    const botao = pagina.querySelector<HTMLButtonElement>('button[type=submit]')!;
    expect(botao.disabled).toBe(true);
    senha.value = 'senha fictícia de teste';
    senha.dispatchEvent(new Event('input'));
    harness.detectChanges();
    expect(botao.disabled).toBe(true);
    confirmacao.click();
    harness.detectChanges();
    expect(botao.disabled).toBe(false);
    botao.click();
    const pedido = http.expectOne({ method: 'POST', url: '/api/v1/account/deletion' });
    expect(pedido.request.body).toEqual({ confirmed: true, password: 'senha fictícia de teste' });
    expect(pedido.request.headers.get('Authorization')).toBe('Bearer token-exclusao');
    pedido.flush(null, { status: 204, statusText: 'No Content' });
    await harness.fixture.whenStable();
    expect(sessao.authenticated()).toBe(false);
    expect(TestBed.inject(Router).url).toBe('/');
  });

  it('oferece aviso de privacidade público definitivo com identificação pública e canal oficial', async () => {
    const harness = await RouterTestingHarness.create('/privacidade');
    expect(harness.routeNativeElement?.querySelector('h1')?.textContent).toBe('Aviso de privacidade');
    expect(harness.routeNativeElement?.textContent).toContain('Amanda Sá');
    expect(harness.routeNativeElement?.textContent).toContain('não é armazenado permanentemente');
    expect(harness.routeNativeElement?.textContent).toContain('integração REST da Jooble está');
    expect(harness.routeNativeElement?.textContent).not.toContain('Versão para revisão');
    expect(
      harness.routeNativeElement?.querySelector('a[href="mailto:protagoniza.carreiras@gmail.com"]')
        ?.textContent,
    ).toContain('protagoniza.carreiras@gmail.com');
  });

  it('oferece página pública de tutorial /como-usar com três jornadas e 14 passos', async () => {
    const harness = await RouterTestingHarness.create('/como-usar');
    const pagina = harness.routeNativeElement!;
    expect(pagina.querySelector('h1')?.textContent).toBe('Como usar o Protagoniza');
    expect(pagina.textContent).toContain('Primeiro emprego');
    expect(pagina.textContent).toContain('Recolocação profissional');
    expect(pagina.textContent).toContain('Transição de carreira');
    expect(pagina.querySelectorAll('ol.lista-passos > li').length).toBe(14);
    expect(pagina.querySelector('a[href="/cadastro"]')).not.toBeNull();
    expect(pagina.querySelector('a[href="/privacidade"]')).not.toBeNull();
  });

  it('exibe, dispensa e permite reabrir a orientação inicial opcional na visão geral', async () => {
    window.localStorage.removeItem('protagoniza.boasVindasDispensada');
    const http = TestBed.inject(HttpTestingController);
    const sessao = TestBed.inject(Sessao);
    sessao.autenticar('guia@example.test', 'senha fictícia de teste').subscribe();
    http.expectOne('/api/v1/auth/login').flush({
      accessToken: 'token-guia',
      expiresAt: new Date(Date.now() + 60_000).toISOString(),
    });

    const harness = await RouterTestingHarness.create('/visao-geral');
    http.expectOne('/api/v1/profile/me').flush({ name: 'Ana Guia', employmentSituation: 'FIRST_JOB' });
    http.expectOne('/api/v1/goals/progress').flush({ completed: 0, total: 0, percent: 0 });
    http.expectOne('/api/v1/goals?page=0').flush({ items: [], hasNext: false });
    http
      .expectOne('/api/v1/plans/preview')
      .flush({ detail: 'Selecione a profissão desejada' }, { status: 409, statusText: 'Conflict' });
    http.expectOne('/api/v1/study-plan').flush({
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
        weeklyLearningHours: null,
        estimatedRemainingWeeks: null,
      },
    });
    harness.detectChanges();

    const pagina = harness.routeNativeElement!;
    expect(pagina.textContent).toContain('Bem-vinda ao Protagoniza!');
    expect(pagina.textContent).toContain('Conhecer a plataforma');
    expect(pagina.querySelector('.boas-vindas a[href="/como-usar"]')?.textContent).toContain(
      'Acessar o tutorial',
    );

    const botoes = Array.from(pagina.querySelectorAll('button'));
    botoes.find((b) => b.textContent?.includes('Conhecer a plataforma'))!.click();
    harness.detectChanges();
    expect(pagina.textContent).toContain('O que você encontra aqui:');

    botoes.find((b) => b.textContent?.includes('Dispensar'))!.click();
    harness.detectChanges();
    expect(window.localStorage.getItem('protagoniza.boasVindasDispensada')).toBe('1');
    expect(pagina.textContent).not.toContain('Bem-vinda ao Protagoniza!');

    const botaoReabrir = Array.from(pagina.querySelectorAll('button')).find((b) =>
      b.textContent?.includes('Ver orientação inicial'),
    );
    expect(botaoReabrir).toBeTruthy();
    botaoReabrir!.click();
    harness.detectChanges();
    expect(pagina.textContent).toContain('Bem-vinda ao Protagoniza!');
    window.localStorage.removeItem('protagoniza.boasVindasDispensada');
  });

  it('exibe a indisponibilidade da orientação enquanto o questionário estiver vazio', () => {
    const http = TestBed.inject(HttpTestingController);
    const pagina = TestBed.createComponent(PaginaOrientacao);
    http.expectOne('/api/v1/orientacao/questionario').flush({ perguntas: [] });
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
    expect(pagina.nativeElement.textContent).toContain(
      'O questionário ainda está sendo preparado.',
    );
    expect(pagina.nativeElement.querySelector('form')).toBeNull();
  });

  it('descarta a resposta do login ao sair da tela antes de concluir', async () => {
    const http = TestBed.inject(HttpTestingController);
    const harness = await RouterTestingHarness.create('/entrar');
    const form = harness.routeNativeElement!.querySelector('form')!;
    const email = form.querySelector<HTMLInputElement>('#email')!;
    const senha = form.querySelector<HTMLInputElement>('#password')!;
    email.value = 'login-pendente@example.test';
    senha.value = 'senha de teste local';
    email.dispatchEvent(new Event('input'));
    senha.dispatchEvent(new Event('input'));
    form.dispatchEvent(new Event('submit', { cancelable: true }));
    const login = http.expectOne({ method: 'POST', url: '/api/v1/auth/login' });

    await harness.navigateByUrl('/pitch');

    expect(login.cancelled).toBe(true);
    expect(TestBed.inject(Sessao).authenticated()).toBe(false);
    expect(TestBed.inject(Router).url).toBe('/pitch');
  });

  it('envia 24 respostas, mostra oito pontuações em pontos e permite escolher profissão', () => {
    const http = TestBed.inject(HttpTestingController);
    const pagina = TestBed.createComponent(PaginaOrientacao);
    const perguntas = Array.from({ length: 24 }, (_, indice) => ({
      id: indice + 1,
      texto: 'Pergunta de teste ' + (indice + 1),
      alternativas: [{ id: indice + 25, texto: 'Alternativa de teste' }],
    }));
    http.expectOne('/api/v1/orientacao/questionario').flush({ perguntas });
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
    const elemento: HTMLElement = pagina.nativeElement;
    const botao = elemento.querySelector<HTMLButtonElement>('button[type=submit]')!;
    expect(botao.disabled).toBe(true);
    for (const [indice, pergunta] of perguntas.entries()) {
      expect(elemento.querySelector('legend')!.textContent).toBe(pergunta.texto);
      elemento.querySelector<HTMLInputElement>('input[type=radio]')!.click();
      http
        .expectOne({ method: 'PUT', url: `/api/v1/orientacao/respostas/${pergunta.id}` })
        .flush({
          perguntaId: pergunta.id,
          alternativaId: pergunta.alternativas[0].id,
          totalRespondidas: indice + 1,
          revisaoPendente: false,
          atualizadoEm: new Date().toISOString(),
        });
      pagina.detectChanges();
      expect(botao.disabled).toBe(false);
      elemento.querySelector('form')!.dispatchEvent(new Event('submit', { cancelable: true }));
      if (indice + 1 < perguntas.length) {
        http
          .expectOne({ method: 'PUT', url: '/api/v1/orientacao/progresso/etapa' })
          .flush(null, { status: 204, statusText: 'No Content' });
      }
      pagina.detectChanges();
    }
    const pedido = http.expectOne({ method: 'POST', url: '/api/v1/orientacao/afinidades' });
    expect(pedido.request.body.respostas).toHaveLength(24);
    expect(pedido.request.body.respostas[23]).toEqual({ perguntaId: 24, alternativaId: 48 });
    const outrasAreas = Array.from({ length: 6 }, (_, indice) => ({
      areaId: indice + 1,
      nome: 'Área ' + (indice + 1),
      pontos: 3 - indice,
      indice: 50 - indice * 10,
    }));
    pedido.flush({
      areas: [
        { areaId: 8, nome: 'Educação', pontos: 4, indice: 100 },
        { areaId: 7, nome: 'Recursos Humanos', pontos: 4, indice: 100 },
        ...outrasAreas,
      ],
    });
    pagina.detectChanges();

    expect(elemento.querySelectorAll('.lista-afinidades li')).toHaveLength(8);
    expect(elemento.textContent).toContain('24 perguntas respondidas');
    expect(elemento.textContent).toContain('Educação, Recursos Humanos');
    expect(elemento.textContent).toContain('-2 pontos');
    expect(elemento.textContent).not.toContain('%');
    elemento
      .querySelector<HTMLButtonElement>('button[aria-label="Ver profissões de Educação"]')!
      .click();
    http
      .expectOne((request) => request.url === '/api/v1/catalog/areas/8/professions')
      .flush({ items: [{ id: 80, name: 'Professora' }], hasNext: false });
    pagina.detectChanges();
    const link = elemento.querySelector('a')!;
    expect(link.textContent).toContain('Escolher Professora');
    expect(link.getAttribute('href')).toBe('/perfil?areaSugerida=8&profissaoSugerida=80');
    http.expectNone('/api/v1/profile/me');
  });

  it('guarda respostas ao voltar entre etapas e valida a pergunta atual', () => {
    const http = TestBed.inject(HttpTestingController);
    const pagina = TestBed.createComponent(PaginaOrientacao);
    http.expectOne('/api/v1/orientacao/questionario').flush({
      perguntas: [
        { id: 1, texto: 'Pergunta A', alternativas: [{ id: 11, texto: 'Resposta A' }] },
        { id: 2, texto: 'Pergunta B', alternativas: [{ id: 22, texto: 'Resposta B' }] },
      ],
    });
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
    const elemento: HTMLElement = pagina.nativeElement;
    elemento.querySelector<HTMLInputElement>('input')!.click();
    http.expectOne({ method: 'PUT', url: '/api/v1/orientacao/respostas/1' }).flush({
      perguntaId: 1,
      alternativaId: 11,
      totalRespondidas: 1,
      revisaoPendente: false,
      atualizadoEm: new Date().toISOString(),
    });
    elemento.querySelector('form')!.dispatchEvent(new Event('submit', { cancelable: true }));
    http
      .expectOne({ method: 'PUT', url: '/api/v1/orientacao/progresso/etapa' })
      .flush(null, { status: 204, statusText: 'No Content' });
    pagina.detectChanges();
    expect(elemento.querySelector('legend')?.textContent).toBe('Pergunta B');
    expect(elemento.querySelector<HTMLButtonElement>('button[type=submit]')!.disabled).toBe(true);
    elemento.querySelector<HTMLButtonElement>('button[type=button]')!.click();
    http
      .expectOne({ method: 'PUT', url: '/api/v1/orientacao/progresso/etapa' })
      .flush(null, { status: 204, statusText: 'No Content' });
    pagina.detectChanges();
    expect(elemento.querySelector('legend')?.textContent).toBe('Pergunta A');
    expect(elemento.querySelector<HTMLInputElement>('input')!.checked).toBe(true);
    http.expectNone('/api/v1/orientacao/afinidades');
  });

  it('filtra cursos por competência, instituição, certificado e disponibilidade e limpa filtros', () => {
    const http = TestBed.inject(HttpTestingController);
    const pagina = TestBed.createComponent(PaginaCursos);
    http.expectOne('/api/v1/courses?page=0').flush({ items: [], hasNext: false });
    http
      .expectOne((pedido) => pedido.url === '/api/v1/catalog/skills')
      .flush({
        items: [{ id: 7, name: 'Competência de teste' }],
        hasNext: false,
      });
    http
      .expectOne('/api/v1/courses/institutions')
      .flush({ items: ['Fundação Bradesco', 'Udemy'] });
    http.expectOne('/api/v1/study-plan').flush({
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
        weeklyLearningHours: null,
        estimatedRemainingWeeks: null,
      },
    });
    pagina.detectChanges();
    const elemento: HTMLElement = pagina.nativeElement;
    const selectCompetencia = elemento.querySelector<HTMLSelectElement>('#filtro-curso')!;
    selectCompetencia.selectedIndex = 1;
    selectCompetencia.dispatchEvent(new Event('change'));
    const selectInstituicao = elemento.querySelector<HTMLSelectElement>('#filtro-instituicao')!;
    selectInstituicao.selectedIndex = 2;
    selectInstituicao.dispatchEvent(new Event('change'));
    const selectCertificado = elemento.querySelector<HTMLSelectElement>('#filtro-certificado')!;
    selectCertificado.selectedIndex = 1;
    selectCertificado.dispatchEvent(new Event('change'));
    const selectDisp = elemento.querySelector<HTMLSelectElement>('#filtro-disponibilidade')!;
    selectDisp.selectedIndex = 1;
    selectDisp.dispatchEvent(new Event('change'));
    elemento.querySelector('form')!.dispatchEvent(new Event('submit', { cancelable: true }));
    http
      .expectOne('/api/v1/courses/institutions?availableOnly=false')
      .flush({ items: ['Fundação Bradesco', 'IFRS', 'Udemy'] });
    http
      .expectOne(
        '/api/v1/courses?page=0&skillId=7&institution=Udemy&freeCertificate=true&availableOnly=false',
      )
      .flush({
        items: [
          {
            id: 9,
            title: 'Curso de teste',
            institution: 'Udemy',
            free: true,
            certificateType: 'NAO_OFERECE',
            description: 'Descrição de teste',
            skillNames: ['Competência de teste'],
            accessUrl: 'https://example.test/curso',
            durationMinutes: null,
            enrollmentDeadline: '2026-01-01',
            enrollmentOpen: false,
            language: 'pt-BR',
            lastVerifiedAt: '2026-12-22',
          },
        ],
        hasNext: false,
        total: 1,
      });
    pagina.detectChanges();
    const texto = elemento.querySelector('article')?.textContent ?? '';
    expect(elemento.textContent).toContain(
      '1 oferta cadastrada (incluindo encerradas) em 3 instituições.',
    );
    expect(texto).toContain('Curso gratuito');
    expect(texto).toContain('Não oferece certificado');
    expect(texto).toContain('Idioma: pt-BR');
    expect(texto).toContain('Verificado em 22/12/2026');
    expect(texto).toContain('Inscrições encerradas');
    expect(texto).toContain('Carga horária indisponível');
    expect(texto).toContain('Competência de teste');
    expect(elemento.querySelector('article a')?.getAttribute('href')).toBe(
      'https://example.test/curso',
    );

    const botaoLimpar = Array.from(elemento.querySelectorAll('button')).find((b) =>
      b.textContent?.includes('Limpar filtros'),
    )!;
    botaoLimpar.click();
    http
      .expectOne('/api/v1/courses/institutions')
      .flush({ items: ['Fundação Bradesco', 'Udemy'] });
    http.expectOne('/api/v1/courses?page=0').flush({ items: [], hasNext: false, total: 0 });
  });

  it('pagina oportunidades pela localização consultada e exibe falha do provedor', () => {
    const http = TestBed.inject(HttpTestingController);
    const pagina = TestBed.createComponent(PaginaOportunidades);
    pagina.detectChanges();
    http.expectOne('/api/v1/profile/me').flush({ desiredCareerAreaId: 1, desiredProfessionId: 10 });
    http.expectOne('/api/v1/catalog/areas/1/professions?page=0').flush({ items: [], hasNext: true });
    http.expectOne('/api/v1/catalog/areas/1/professions?page=1').flush({
      items: [{ id: 10, name: 'Analista de Dados' }],
      hasNext: false,
    });
    pagina.detectChanges();
    const elemento: HTMLElement = pagina.nativeElement;
    expect(elemento.querySelector<HTMLInputElement>('#termo-vagas')?.value).toBe('Analista de Dados');
    const campo = elemento.querySelector<HTMLInputElement>('#job-location')!;
    campo.value = 'Cidade de teste';
    campo.dispatchEvent(new Event('input'));
    pagina.detectChanges();
    const links = () => Array.from(elemento.querySelectorAll<HTMLAnchorElement>('.portais a'));
    const enderecos = links().map((link) => link.href);
    expect(enderecos).toHaveLength(3);
    expect(links().every((link) => link.target === '_blank' && link.rel === 'noopener noreferrer')).toBe(true);
    elemento.querySelector<HTMLButtonElement>('#buscar-vagas-jooble')!.click();
    http.expectOne('/api/v1/opportunities?location=Cidade%20de%20teste&page=1').flush({
      items: [
        {
          title: 'Vaga de teste',
          listingUrl: 'https://br.jooble.org/jdp/teste',
          salary: '3000 - 4000 BRL',
        },
        {
          title: 'Vaga de teste sem remuneração',
          listingUrl: 'https://br.jooble.org/jdp/teste-2',
          salary: null,
        },
      ],
      reportedTotal: 21,
      hasNext: true,
    });
    pagina.detectChanges();
    const vagas = elemento.querySelectorAll('.grade-cards li');
    expect(elemento.textContent).toContain(
      '21 vagas reportadas pelo provedor · 2 exibidas nesta página.',
    );
    expect(vagas[0].textContent).toContain('3000 - 4000 BRL');
    expect(vagas[1].textContent).not.toContain('Remuneração:');
    Array.from(elemento.querySelectorAll('button')).find((botao) => botao.textContent?.trim() === 'Próxima')!.click();
    http
      .expectOne('/api/v1/opportunities?location=Cidade%20de%20teste&page=2')
      .flush(
        { detail: 'O provedor de vagas está indisponível' },
        { status: 503, statusText: 'Service Unavailable' },
      );
    pagina.detectChanges();
    expect(elemento.querySelector('[role=alert]')?.textContent).toContain('está indisponível');
    expect(elemento.querySelector('.grade-cards a')?.textContent).toContain('Vaga de teste');
    expect(links().map((link) => link.href)).toEqual(enderecos);
  });

  it('permite busca remota sem cidade e ordena vagas localmente sem novas consultas', () => {
    const http = TestBed.inject(HttpTestingController);
    const pagina = TestBed.createComponent(PaginaOportunidades);
    pagina.detectChanges();
    http.expectOne('/api/v1/profile/me').flush({});
    pagina.detectChanges();

    const elemento: HTMLElement = pagina.nativeElement;
    const selectModalidade = elemento.querySelector<HTMLSelectElement>('#modalidade-vagas')!;
    selectModalidade.value = 'REMOTO';
    selectModalidade.dispatchEvent(new Event('change'));
    pagina.detectChanges();

    expect(elemento.textContent).toContain('aproximado por palavra-chave');
    elemento.querySelector<HTMLButtonElement>('#buscar-vagas-jooble')!.click();
    http.expectOne('/api/v1/opportunities?page=1&modality=REMOTO').flush({
      items: [
        {
          title: 'Vaga sem data',
          listingUrl: 'https://br.jooble.org/jdp/sem-data',
          publishedAt: null,
        },
        {
          title: 'Vaga antiga',
          listingUrl: 'https://br.jooble.org/jdp/antiga',
          publishedAt: '2026-11-01',
        },
        {
          title: 'Vaga recente',
          listingUrl: 'https://br.jooble.org/jdp/recente',
          publishedAt: '2026-12-30',
        },
      ],
      reportedTotal: 42,
      hasNext: true,
    });
    pagina.detectChanges();

    expect(elemento.textContent).toContain(
      '42 vagas reportadas pelo provedor · 3 exibidas nesta página.',
    );
    const titulos = () =>
      Array.from(elemento.querySelectorAll('.grade-cards h2 a')).map((a) => a.textContent?.trim());
    expect(titulos()).toEqual(['Vaga sem data', 'Vaga antiga', 'Vaga recente']);

    const selectOrdem = elemento.querySelector<HTMLSelectElement>('#ordenacao-vagas')!;
    selectOrdem.value = 'RECENTES';
    selectOrdem.dispatchEvent(new Event('change'));
    pagina.detectChanges();
    expect(titulos()).toEqual(['Vaga recente', 'Vaga antiga', 'Vaga sem data']);

    selectOrdem.value = 'ANTIGAS';
    selectOrdem.dispatchEvent(new Event('change'));
    pagina.detectChanges();
    expect(titulos()).toEqual(['Vaga antiga', 'Vaga recente', 'Vaga sem data']);
  });

  it('exibe o estado de busca vazia sem apresentar erro ou vagas simuladas', () => {
    const http = TestBed.inject(HttpTestingController);
    const pagina = TestBed.createComponent(PaginaOportunidades);
    pagina.detectChanges();
    http.expectOne('/api/v1/profile/me').flush({});
    const elemento: HTMLElement = pagina.nativeElement;
    const campo = elemento.querySelector<HTMLInputElement>('#job-location')!;
    campo.value = 'Cidade de teste';
    campo.dispatchEvent(new Event('input'));
    elemento.querySelector<HTMLButtonElement>('#buscar-vagas-jooble')!.click();
    pagina.detectChanges();
    expect(elemento.querySelector('[role=status]')?.textContent).toContain('Buscando');
    http
      .expectOne('/api/v1/opportunities?location=Cidade%20de%20teste&page=1')
      .flush({ items: [], hasNext: false, reportedTotal: 0 });
    pagina.detectChanges();
    expect(elemento.textContent).toContain('Nenhuma vaga disponível');
    expect(elemento.querySelector('[role=alert]')).toBeNull();
    expect(elemento.querySelector('.grade-cards li')).toBeNull();
  });

  it('orienta a definir o objetivo e aceita um termo próprio sem localização', () => {
    const http = TestBed.inject(HttpTestingController);
    const pagina = TestBed.createComponent(PaginaOportunidades);
    http.expectOne('/api/v1/profile/me').flush({});
    pagina.detectChanges();
    const elemento: HTMLElement = pagina.nativeElement;
    expect(elemento.querySelector('a[href="/perfil"]')?.textContent).toContain('objetivo profissional');
    expect(elemento.querySelector('.portais')).toBeNull();

    const campo = elemento.querySelector<HTMLInputElement>('#termo-vagas')!;
    campo.value = ' UX/UI & C# ';
    campo.dispatchEvent(new Event('input'));
    pagina.detectChanges();
    const links = Array.from(elemento.querySelectorAll<HTMLAnchorElement>('.portais a'));
    expect(links).toHaveLength(3);
    expect(links.map((link) => new URL(link.href).search)).toEqual([
      '?q=UX%2FUI+%26+C%23',
      '?keywords=UX%2FUI+%26+C%23',
      '?ukw=UX%2FUI+%26+C%23',
    ]);
  });

  it('preserva o termo digitado enquanto o catálogo resolve a profissão do perfil', () => {
    const http = TestBed.inject(HttpTestingController);
    const pagina = TestBed.createComponent(PaginaOportunidades);
    http.expectOne('/api/v1/profile/me').flush({ desiredCareerAreaId: 1, desiredProfessionId: 10 });
    pagina.detectChanges();
    const elemento: HTMLElement = pagina.nativeElement;
    const campo = elemento.querySelector<HTMLInputElement>('#termo-vagas')!;
    campo.value = 'Design';
    campo.dispatchEvent(new Event('input'));
    http.expectOne('/api/v1/catalog/areas/1/professions?page=0').flush({
      items: [{ id: 10, name: 'Analista de Dados' }],
      hasNext: false,
    });
    pagina.detectChanges();
    expect(campo.value).toBe('Design');
    const link = elemento.querySelector<HTMLAnchorElement>('.portais a')!;
    expect(new URL(link.href).searchParams.get('q')).toBe('Design');
  });

  it('associa os rótulos aos campos obrigatórios de cadastro', async () => {
    const harness = await RouterTestingHarness.create('/cadastro');
    const inputs = Array.from(harness.routeNativeElement?.querySelectorAll('input') ?? []);
    expect(inputs.map((input) => input.labels?.[0]?.textContent?.trim())).toEqual([
      'Nome',
      'E-mail',
      'Senha',
    ]);
    expect(inputs.every((input) => input.required && input.tabIndex === 0)).toBe(true);
  });

  it('envia o token ao carregar o perfil depois do login', async () => {
    const http = TestBed.inject(HttpTestingController);
    TestBed.inject(Sessao).autenticar('perfil@example.test', 'senha de teste local').subscribe();
    const login = http.expectOne('/api/v1/auth/login');
    expect(login.request.headers.has('Authorization')).toBe(false);
    login.flush({
      accessToken: 'token-test',
      expiresAt: new Date(Date.now() + 60_000).toISOString(),
    });

    const harness = await RouterTestingHarness.create('/perfil');
    const profile = http.expectOne('/api/v1/profile/me');
    expect(profile.request.headers.get('Authorization')).toBe('Bearer token-test');
    profile.flush({ name: 'Perfil de teste', email: 'perfil@example.test' });
    http
      .expectOne((request) => request.url === '/api/v1/catalog/areas')
      .flush({ items: [], hasNext: false });
    harness.detectChanges();
    expect(harness.routeNativeElement?.textContent).toContain('perfil@example.test');
  });

  it('envia a nova meta ao submeter o formulário sem recarregar a página', () => {
    const http = TestBed.inject(HttpTestingController);
    const pagina = TestBed.createComponent(PaginaMetas);
    function carregarMetas() {
      http
        .expectOne((pedido) => pedido.url === '/api/v1/goals')
        .flush({ items: [], hasNext: false });
      http.expectOne('/api/v1/goals/progress').flush({ completed: 0, total: 0, percent: 0 });
      pagina.detectChanges();
    }
    carregarMetas();

    const botaoNova = [...(pagina.nativeElement as HTMLElement).querySelectorAll('button')].find(
      (botao) => botao.textContent?.includes('Nova meta'),
    )!;
    botaoNova.click();
    pagina.detectChanges();

    const campo = pagina.nativeElement.querySelector('#goal-title') as HTMLInputElement;
    campo.value = 'Estudar para uma entrevista';
    campo.dispatchEvent(new Event('input'));
    const envio = new Event('submit', { cancelable: true });
    campo.form?.dispatchEvent(envio);

    expect(envio.defaultPrevented).toBe(true);
    const pedido = http.expectOne({ url: '/api/v1/goals', method: 'POST' });
    expect(pedido.request.body).toEqual({ title: 'Estudar para uma entrevista' });
    pedido.flush({
      id: 1,
      title: 'Estudar para uma entrevista',
      completedAt: null,
      developmentPlanId: null,
    });
    carregarMetas();
    expect(pagina.nativeElement.textContent).toContain('Meta salva com sucesso.');
  });

  it('cancela a consulta de profissões ao trocar de área e usa só a seleção mais recente', () => {
    const http = TestBed.inject(HttpTestingController);
    const pagina = TestBed.createComponent(PaginaPerfil);
    http
      .expectOne('/api/v1/profile/me')
      .flush({ name: 'Perfil de teste', email: 'perfil@example.test' });
    http
      .expectOne((pedido) => pedido.url === '/api/v1/catalog/areas')
      .flush({
        items: [
          { id: 1, name: 'Área de teste A' },
          { id: 2, name: 'Área de teste B' },
        ],
        hasNext: false,
      });
    pagina.detectChanges();
    const campo = pagina.nativeElement.querySelector('#desired-area') as HTMLSelectElement;
    function selecionar(nome: string) {
      const opcao = Array.from(campo.options).find((item) => item.textContent?.trim() === nome)!;
      campo.value = opcao.value;
      campo.dispatchEvent(new Event('change'));
    }

    selecionar('Área de teste A');
    const primeira = http.expectOne(
      (pedido) => pedido.url === '/api/v1/catalog/areas/1/professions',
    );
    selecionar('Área de teste B');
    const segunda = http.expectOne(
      (pedido) => pedido.url === '/api/v1/catalog/areas/2/professions',
    );
    selecionar('Área de teste A');
    const ultima = http.expectOne((pedido) => pedido.url === '/api/v1/catalog/areas/1/professions');
    expect(primeira.cancelled).toBe(true);
    expect(segunda.cancelled).toBe(true);
    expect(ultima.request.params.get('page')).toBe('0');
    ultima.flush({ items: [{ id: 9, name: 'Profissão de teste' }], hasNext: false });
    pagina.detectChanges();
    expect(pagina.nativeElement.querySelector('#profession').textContent).toContain(
      'Profissão de teste',
    );
  });
});
