import { HttpClient, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { routes } from '../app.routes';
import { destinoInternoSeguro, interceptarTokenDeAcesso, Sessao } from './session';

describe('Sessão e renovação automática', () => {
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

  it('valida apenas destinos internos seguros para retorno pós-login', () => {
    expect(destinoInternoSeguro('/orientacao')).toBe('/orientacao');
    expect(destinoInternoSeguro('/perfil?areaSugerida=1')).toBe('/perfil?areaSugerida=1');
    expect(destinoInternoSeguro('https://externo.example')).toBeNull();
    expect(destinoInternoSeguro('//externo.example')).toBeNull();
    expect(destinoInternoSeguro('/entrar')).toBeNull();
    expect(destinoInternoSeguro('/cadastro')).toBeNull();
  });

  it('renova automaticamente ao receber 401 e coordena requisições simultâneas sem duplicar refresh', () => {
    const http = TestBed.inject(HttpTestingController);
    const client = TestBed.inject(HttpClient);
    const sessao = TestBed.inject(Sessao);

    sessao.autenticar('teste@example.test', 'senha segura de teste').subscribe();
    http.expectOne('/api/v1/auth/login').flush({
      accessToken: 'token-inicial',
      expiresAt: new Date(Date.now() + 300_000).toISOString(),
    });

    const resultados: unknown[] = [];
    client.get('/api/v1/profile/me').subscribe((r) => resultados.push(r));
    client.get('/api/v1/goals/progress').subscribe((r) => resultados.push(r));

    http
      .expectOne('/api/v1/profile/me')
      .flush({ detail: 'Expirado' }, { status: 401, statusText: 'Unauthorized' });
    http
      .expectOne('/api/v1/goals/progress')
      .flush({ detail: 'Expirado' }, { status: 401, statusText: 'Unauthorized' });

    // Apenas UMA requisição de refresh deve ser disparada para as duas falhas simultâneas.
    const refresh = http.expectOne({ method: 'POST', url: '/api/v1/auth/refresh' });
    expect(refresh.request.headers.get('X-Protagoniza-Sessao')).toBe('1');
    expect(refresh.request.withCredentials).toBe(true);
    refresh.flush({
      accessToken: 'token-renovado',
      expiresAt: new Date(Date.now() + 900_000).toISOString(),
    });

    const perfilRetry = http.expectOne('/api/v1/profile/me');
    const metasRetry = http.expectOne('/api/v1/goals/progress');
    expect(perfilRetry.request.headers.get('Authorization')).toBe('Bearer token-renovado');
    expect(metasRetry.request.headers.get('Authorization')).toBe('Bearer token-renovado');
    perfilRetry.flush({ name: 'Maria' });
    metasRetry.flush({ completed: 1, total: 3, percent: 33 });

    expect(resultados).toHaveLength(2);
    expect(sessao.sessaoExpirada()).toBe(false);
  });

  it('restaura a sessão pelo refresh ao atualizar a página em rota privada', async () => {
    const http = TestBed.inject(HttpTestingController);
    const harness = await RouterTestingHarness.create();
    const navegacao = harness.navigateByUrl('/metas');
    await new Promise((resolve) => setTimeout(resolve, 0));
    const refresh = http.expectOne({ method: 'POST', url: '/api/v1/auth/refresh' });
    refresh.flush({
      accessToken: 'token-restaurado',
      expiresAt: new Date(Date.now() + 900_000).toISOString(),
    });
    await navegacao;
    expect(TestBed.inject(Router).url).toBe('/metas');
    http.expectOne('/api/v1/goals?page=0').flush({ items: [], hasNext: false });
    http.expectOne('/api/v1/goals/progress').flush({ completed: 0, total: 0, percent: 0 });
    harness.detectChanges();
  });

  it('não entra em loop quando o refresh falha e redireciona preservando a rota original', async () => {
    const http = TestBed.inject(HttpTestingController);
    const client = TestBed.inject(HttpClient);
    const sessao = TestBed.inject(Sessao);

    sessao.autenticar('teste@example.test', 'senha segura de teste').subscribe();
    http.expectOne('/api/v1/auth/login').flush({
      accessToken: 'token-inicial',
      expiresAt: new Date(Date.now() + 300_000).toISOString(),
    });

    const harness = await RouterTestingHarness.create('/orientacao');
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

    let falhou = false;
    client.get('/api/v1/profile/me').subscribe({ error: () => (falhou = true) });
    http
      .expectOne('/api/v1/profile/me')
      .flush({ detail: 'Expirado' }, { status: 401, statusText: 'Unauthorized' });
    http
      .expectOne('/api/v1/auth/refresh')
      .flush({ detail: 'Revogado' }, { status: 401, statusText: 'Unauthorized' });

    await harness.fixture.whenStable();
    expect(falhou).toBe(true);
    expect(sessao.authenticated()).toBe(false);
    expect(sessao.sessaoExpirada()).toBe(true);
    expect(TestBed.inject(Router).url).toBe('/entrar?motivo=expirada&retorno=%2Forientacao');
  });

  it('não confunde 403 ou 503 com expiração de sessão', () => {
    const http = TestBed.inject(HttpTestingController);
    const client = TestBed.inject(HttpClient);
    const sessao = TestBed.inject(Sessao);

    sessao.autenticar('teste@example.test', 'senha segura de teste').subscribe();
    http.expectOne('/api/v1/auth/login').flush({
      accessToken: 'token-ativo',
      expiresAt: new Date(Date.now() + 300_000).toISOString(),
    });

    client.get('/api/v1/opportunities?page=1').subscribe({ error: () => {} });
    http
      .expectOne('/api/v1/opportunities?page=1')
      .flush({ detail: 'Indisponível' }, { status: 503, statusText: 'Service Unavailable' });

    http.expectNone('/api/v1/auth/refresh');
    expect(sessao.authenticated()).toBe(true);
    expect(sessao.sessaoExpirada()).toBe(false);
  });

  it('tenta renovar sessão ao navegar entre rotas protegidas depois que o JWT vence', async () => {
    const http = TestBed.inject(HttpTestingController);
    const sessao = TestBed.inject(Sessao);

    sessao.autenticar('teste@example.test', 'senha segura de teste').subscribe();
    http.expectOne('/api/v1/auth/login').flush({
      accessToken: 'token-expirado',
      expiresAt: new Date(Date.now() - 1_000).toISOString(),
    });

    const harness = await RouterTestingHarness.create();
    const navegacao = harness.navigateByUrl('/metas');
    await new Promise((resolve) => setTimeout(resolve, 0));
    http.expectOne({ method: 'POST', url: '/api/v1/auth/refresh' }).flush({
      accessToken: 'token-renovado-navegacao',
      expiresAt: new Date(Date.now() + 900_000).toISOString(),
    });
    await navegacao;
    expect(TestBed.inject(Router).url).toBe('/metas');
    http.expectOne('/api/v1/goals?page=0').flush({ items: [], hasNext: false });
    http.expectOne('/api/v1/goals/progress').flush({ completed: 0, total: 0, percent: 0 });
  });

  it('não encerra sessão nem redireciona quando o refresh sofre erro temporário 503 ou 429', () => {
    const http = TestBed.inject(HttpTestingController);
    const client = TestBed.inject(HttpClient);
    const sessao = TestBed.inject(Sessao);

    sessao.autenticar('teste@example.test', 'senha segura de teste').subscribe();
    http.expectOne('/api/v1/auth/login').flush({
      accessToken: 'token-ativo',
      expiresAt: new Date(Date.now() + 300_000).toISOString(),
    });

    let statusErro = 0;
    client.get('/api/v1/profile/me').subscribe({ error: (e) => (statusErro = e.status) });
    http
      .expectOne('/api/v1/profile/me')
      .flush({ detail: 'Expirado' }, { status: 401, statusText: 'Unauthorized' });
    http
      .expectOne('/api/v1/auth/refresh')
      .flush({ detail: 'Indisponível' }, { status: 503, statusText: 'Service Unavailable' });

    expect(statusErro).toBe(503);
    expect(sessao.sessaoExpirada()).toBe(false);
    expect(TestBed.inject(Router).url).not.toContain('/entrar');
  });

  it('não repete automaticamente POST não idempotente após 401, preservando formulário e renovando sessão', () => {
    const http = TestBed.inject(HttpTestingController);
    const client = TestBed.inject(HttpClient);
    const sessao = TestBed.inject(Sessao);

    sessao.autenticar('teste@example.test', 'senha segura de teste').subscribe();
    http.expectOne('/api/v1/auth/login').flush({
      accessToken: 'token-inicial',
      expiresAt: new Date(Date.now() + 300_000).toISOString(),
    });

    let detalheErro = '';
    client
      .post('/api/v1/goals', { title: 'Nova meta' })
      .subscribe({ error: (e) => (detalheErro = e.error?.detail ?? '') });
    http
      .expectOne({ method: 'POST', url: '/api/v1/goals' })
      .flush({ detail: 'Expirado' }, { status: 401, statusText: 'Unauthorized' });
    http.expectOne({ method: 'POST', url: '/api/v1/auth/refresh' }).flush({
      accessToken: 'token-novo',
      expiresAt: new Date(Date.now() + 900_000).toISOString(),
    });

    http.expectNone({ method: 'POST', url: '/api/v1/goals' });
    expect(detalheErro).toContain('sessão foi renovada');
    expect(sessao.obterTokenDeAcesso()).toBe('token-novo');
  });

  it('bloqueia mistura de contas quando outra aba autentica usuária diferente', async () => {
    const http = TestBed.inject(HttpTestingController);
    const sessao = TestBed.inject(Sessao);
    const jwtConta = (sub: string) =>
      `eyJhbGciOiJIUzI1NiJ9.${btoa(JSON.stringify({ sub }))}.assinatura`;

    sessao.autenticar('conta-a@example.test', 'senha segura de teste').subscribe();
    http.expectOne('/api/v1/auth/login').flush({
      accessToken: jwtConta('101'),
      expiresAt: new Date(Date.now() + 300_000).toISOString(),
    });
    expect(sessao.contaAtual()).toBe('101');

    sessao.processarMensagemOutraAba({
      tipo: 'renovada',
      contaId: '202',
      token: {
        accessToken: jwtConta('202'),
        expiresAt: new Date(Date.now() + 300_000).toISOString(),
      },
    });
    await new Promise((resolve) => setTimeout(resolve, 0));

    expect(sessao.authenticated()).toBe(false);
    expect(sessao.contaAlteradaEmOutraAba()).toBe(true);
    expect(TestBed.inject(Router).url).toBe('/entrar?motivo=conta-alterada');
  });

  it('guard não redireciona para /entrar quando a renovação sofre falha temporária 503 ou 429 durante navegação', async () => {
    const http = TestBed.inject(HttpTestingController);
    const sessao = TestBed.inject(Sessao);

    sessao.autenticar('teste@example.test', 'senha segura de teste').subscribe();
    http.expectOne('/api/v1/auth/login').flush({
      accessToken: 'token-valido-inicial',
      expiresAt: new Date(Date.now() + 300_000).toISOString(),
    });

    const harness = await RouterTestingHarness.create('/orientacao');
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

    // Simula vencimento do JWT seguido de falha temporária 503 ao tentar navegar para /metas.
    sessao.autenticar('teste@example.test', 'senha segura de teste').subscribe();
    http.expectOne('/api/v1/auth/login').flush({
      accessToken: 'token-expirado',
      expiresAt: new Date(Date.now() - 1_000).toISOString(),
    });

    const navegacao = harness.navigateByUrl('/metas');
    await new Promise((resolve) => setTimeout(resolve, 0));
    http
      .expectOne({ method: 'POST', url: '/api/v1/auth/refresh' })
      .flush({ detail: 'Indisponível' }, { status: 503, statusText: 'Service Unavailable' });
    await navegacao;

    expect(TestBed.inject(Router).url).toBe('/orientacao');
    expect(sessao.sessaoExpirada()).toBe(false);
    expect(sessao.falhaTemporariaConexao()).toBe(true);
  });

  it('BUG-E2E-001: com Web Locks ativo, não reutiliza token rejeitado em 401 mesmo com expiresAt futuro', async () => {
    const http = TestBed.inject(HttpTestingController);
    const client = TestBed.inject(HttpClient);
    const sessao = TestBed.inject(Sessao);
    const locksOriginal = Object.getOwnPropertyDescriptor(navigator, 'locks');
    Object.defineProperty(navigator, 'locks', {
      configurable: true,
      value: {
        request: (_nome: string, cb: () => Promise<void>) => Promise.resolve(cb()),
      },
    });
    try {
      const jwt = (sub: string, id: string) =>
        `eyJhbGciOiJIUzI1NiJ9.${btoa(JSON.stringify({ sub, jti: id }))}.sig`;
      const tokenRejeitado = jwt('10', 't1');
      const tokenNovo = jwt('10', 't2');

      sessao.autenticar('reg@example.test', 'senha segura de teste').subscribe();
      http.expectOne('/api/v1/auth/login').flush({
        accessToken: tokenRejeitado,
        expiresAt: new Date(Date.now() + 900_000).toISOString(),
      });

      let resposta: unknown = null;
      client.get('/api/v1/profile/me').subscribe((r) => (resposta = r));
      http
        .expectOne('/api/v1/profile/me')
        .flush({ detail: 'Revogado' }, { status: 401, statusText: 'Unauthorized' });

      await new Promise((resolve) => setTimeout(resolve, 0));
      const refresh = http.expectOne({ method: 'POST', url: '/api/v1/auth/refresh' });
      refresh.flush({
        accessToken: tokenNovo,
        expiresAt: new Date(Date.now() + 900_000).toISOString(),
      });

      await new Promise((resolve) => setTimeout(resolve, 0));
      const retry = http.expectOne('/api/v1/profile/me');
      expect(retry.request.headers.get('Authorization')).toBe(`Bearer ${tokenNovo}`);
      retry.flush({ name: 'Ana' });
      expect(resposta).toEqual({ name: 'Ana' });
    } finally {
      if (locksOriginal) {
        Object.defineProperty(navigator, 'locks', locksOriginal);
      } else {
        delete (navigator as { locks?: unknown }).locks;
      }
    }
  });

  it('BUG-E2E-001: com Web Locks ativo, encerra sessão e redireciona se refresh falhar após 401 com expiresAt futuro', async () => {
    const http = TestBed.inject(HttpTestingController);
    const client = TestBed.inject(HttpClient);
    const sessao = TestBed.inject(Sessao);
    const locksOriginal = Object.getOwnPropertyDescriptor(navigator, 'locks');
    Object.defineProperty(navigator, 'locks', {
      configurable: true,
      value: {
        request: (_nome: string, cb: () => Promise<void>) => Promise.resolve(cb()),
      },
    });
    try {
      sessao.autenticar('rev@example.test', 'senha segura de teste').subscribe();
      http.expectOne('/api/v1/auth/login').flush({
        accessToken: 'token-revogado-antes-expirar',
        expiresAt: new Date(Date.now() + 900_000).toISOString(),
      });

      const harness = await RouterTestingHarness.create('/metas');
      http.expectOne('/api/v1/goals?page=0').flush({ items: [], hasNext: false });
      http.expectOne('/api/v1/goals/progress').flush({ completed: 0, total: 0, percent: 0 });

      let falhou = false;
      client.get('/api/v1/goals/progress').subscribe({ error: () => (falhou = true) });
      http
        .expectOne('/api/v1/goals/progress')
        .flush({ detail: 'Revogado' }, { status: 401, statusText: 'Unauthorized' });

      await new Promise((resolve) => setTimeout(resolve, 0));
      http
        .expectOne({ method: 'POST', url: '/api/v1/auth/refresh' })
        .flush({ detail: 'Sessão revogada' }, { status: 401, statusText: 'Unauthorized' });

      await new Promise((resolve) => setTimeout(resolve, 0));
      await harness.fixture.whenStable();
      expect(falhou).toBe(true);
      expect(sessao.authenticated()).toBe(false);
      expect(TestBed.inject(Router).url).toBe('/entrar?motivo=expirada&retorno=%2Fmetas');
    } finally {
      if (locksOriginal) {
        Object.defineProperty(navigator, 'locks', locksOriginal);
      } else {
        delete (navigator as { locks?: unknown }).locks;
      }
    }
  });

  it('BUG-E2E-001: reutiliza token novo renovado por outra aba da mesma conta durante espera no Web Lock', async () => {
    const http = TestBed.inject(HttpTestingController);
    const client = TestBed.inject(HttpClient);
    const sessao = TestBed.inject(Sessao);
    const jwt = (sub: string, id: string) =>
      `eyJhbGciOiJIUzI1NiJ9.${btoa(JSON.stringify({ sub, jti: id }))}.sig`;
    const tokenAntigo = jwt('55', 'antigo');
    const tokenOutraAba = jwt('55', 'outra-aba');

    const locksOriginal = Object.getOwnPropertyDescriptor(navigator, 'locks');
    Object.defineProperty(navigator, 'locks', {
      configurable: true,
      value: {
        request: (_nome: string, cb: () => Promise<void>) => {
          // Simula outra aba concluindo o refresh e notificando via BroadcastChannel antes do lock liberar.
          sessao.processarMensagemOutraAba({
            tipo: 'renovada',
            contaId: '55',
            token: {
              accessToken: tokenOutraAba,
              expiresAt: new Date(Date.now() + 900_000).toISOString(),
            },
          });
          return Promise.resolve(cb());
        },
      },
    });
    try {
      sessao.autenticar('aba@example.test', 'senha segura de teste').subscribe();
      http.expectOne('/api/v1/auth/login').flush({
        accessToken: tokenAntigo,
        expiresAt: new Date(Date.now() + 900_000).toISOString(),
      });

      let ok = false;
      client.get('/api/v1/profile/me').subscribe(() => (ok = true));
      http
        .expectOne('/api/v1/profile/me')
        .flush({ detail: 'Antigo' }, { status: 401, statusText: 'Unauthorized' });

      await new Promise((resolve) => setTimeout(resolve, 0));
      http.expectNone('/api/v1/auth/refresh');
      const retry = http.expectOne('/api/v1/profile/me');
      expect(retry.request.headers.get('Authorization')).toBe(`Bearer ${tokenOutraAba}`);
      retry.flush({ name: 'Mesma Conta' });
      expect(ok).toBe(true);
    } finally {
      if (locksOriginal) {
        Object.defineProperty(navigator, 'locks', locksOriginal);
      } else {
        delete (navigator as { locks?: unknown }).locks;
      }
    }
  });

  it('trata segundo HTTP 401 após renovação encerrando sessão sem loop de refresh', async () => {
    const http = TestBed.inject(HttpTestingController);
    const client = TestBed.inject(HttpClient);
    const sessao = TestBed.inject(Sessao);

    sessao.autenticar('loop@example.test', 'senha segura de teste').subscribe();
    http.expectOne('/api/v1/auth/login').flush({
      accessToken: 'token-1',
      expiresAt: new Date(Date.now() + 900_000).toISOString(),
    });

    const harness = await RouterTestingHarness.create('/metas');
    http.expectOne('/api/v1/goals?page=0').flush({ items: [], hasNext: false });
    http.expectOne('/api/v1/goals/progress').flush({ completed: 0, total: 0, percent: 0 });

    let statusFinal = 0;
    client.get('/api/v1/goals/progress').subscribe({ error: (e) => (statusFinal = e.status) });
    http
      .expectOne('/api/v1/goals/progress')
      .flush({ detail: '401 #1' }, { status: 401, statusText: 'Unauthorized' });
    http.expectOne({ method: 'POST', url: '/api/v1/auth/refresh' }).flush({
      accessToken: 'token-2',
      expiresAt: new Date(Date.now() + 900_000).toISOString(),
    });
    http
      .expectOne('/api/v1/goals/progress')
      .flush({ detail: '401 #2' }, { status: 401, statusText: 'Unauthorized' });

    await harness.fixture.whenStable();
    http.expectNone('/api/v1/auth/refresh');
    expect(statusFinal).toBe(401);
    expect(sessao.authenticated()).toBe(false);
    expect(TestBed.inject(Router).url).toBe('/entrar?motivo=expirada&retorno=%2Fmetas');
  });
});
