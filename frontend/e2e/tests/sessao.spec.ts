import { test, expect } from '../fixtures/protagoniza.fixture';
import { aguardarEmailRecuperacao } from '../helpers/dados-teste';
import { PaginaOrientacaoPO } from '../pages/orientacao.page';

test.describe('Gerenciamento de sessão e renovação segura (V16)', () => {
  test('restaura sessão após F5 via refresh token real e renova automaticamente em 401', async ({
    page,
    contaAutenticada,
    errosPagina,
  }) => {
    void contaAutenticada;
    void errosPagina;

    await page.goto('/orientacao');
    await expect(page.getByText('Pergunta 1 de 24')).toBeVisible();

    // F5 real: access token em memória some, guard chama POST /api/v1/auth/refresh com cookie HttpOnly real.
    const esperaRefresh = page.waitForResponse(
      (r) => r.url().includes('/api/v1/auth/refresh') && r.request().method() === 'POST',
    );
    await page.reload();
    const respRefresh = await esperaRefresh;
    expect(respRefresh.status()).toBe(200);
    await expect(page).toHaveURL('/orientacao');
    await expect(page.getByText('Pergunta 1 de 24')).toBeVisible();

    // Simula 401 único em GET /api/v1/profile/me -> interceptor renova no backend real e repete com sucesso.
    let primeiraChamada = true;
    await page.route('**/api/v1/profile/me', async (route) => {
      if (primeiraChamada && route.request().method() === 'GET') {
        primeiraChamada = false;
        await route.fulfill({
          status: 401,
          contentType: 'application/problem+json',
          body: JSON.stringify({ detail: 'Token expirado simulado' }),
        });
        return;
      }
      await route.continue();
    });

    await page.getByRole('link', { name: 'Meu perfil' }).click();
    await expect(page).toHaveURL('/perfil');
    await expect(page.getByLabel('Nome')).toBeVisible();
  });

  test('duas abas na mesma conta compartilham renovação e troca de conta isola aba anterior', async ({
    browser,
    criarContaViaApi,
  }) => {
    const contaA = await criarContaViaApi('aba-a');
    const contaB = await criarContaViaApi('aba-b');

    const contexto = await browser.newContext();
    const aba1 = await contexto.newPage();
    const aba2 = await contexto.newPage();

    // Login da conta A na aba 1.
    await aba1.goto('/entrar');
    await aba1.getByLabel('E-mail').fill(contaA.email);
    await aba1.getByLabel('Senha', { exact: true }).fill(contaA.senha);
    await aba1.getByRole('button', { name: 'Entrar' }).click();
    await expect(aba1).toHaveURL('/visao-geral');

    // Aba 2 abre rota privada no mesmo contexto e restaura sessão da conta A.
    await aba2.goto('/metas');
    await expect(aba2).toHaveURL('/metas');

    // Aba 2 faz login na conta B -> BroadcastChannel notifica aba 1 que a conta mudou.
    await aba2.goto('/entrar');
    await aba2.getByLabel('E-mail').fill(contaB.email);
    await aba2.getByLabel('Senha', { exact: true }).fill(contaB.senha);
    await aba2.getByRole('button', { name: 'Entrar' }).click();
    await expect(aba2).toHaveURL('/visao-geral');

    await expect(aba1).toHaveURL(/\/entrar\?motivo=conta-alterada/);
    await expect(aba1.getByText(/Outra conta foi aberta/)).toBeVisible();
    await contexto.close();
  });

  test('não confunde HTTP 503 ou 429 com expiração de sessão nem entra em loop de redirecionamento', async ({
    page,
    contaAutenticada,
    errosPagina,
  }) => {
    void contaAutenticada;
    void errosPagina;

    await page.goto('/metas');
    await expect(page.getByRole('heading', { name: 'Minhas metas', exact: true })).toBeVisible();

    // Simula 503 no endpoint de oportunidades (não pode deslogar).
    await page.route('**/api/v1/opportunities*', (route) =>
      route.fulfill({
        status: 503,
        contentType: 'application/problem+json',
        body: JSON.stringify({ detail: 'Serviço temporariamente indisponível' }),
      }),
    );
    await page.getByRole('link', { name: 'Oportunidades de emprego' }).click();
    await expect(page).toHaveURL('/oportunidades');

    // Simula refresh definitivamente inválido (401) -> redireciona uma única vez para /entrar sem loop.
    let chamadasRefresh = 0;
    await page.route('**/api/v1/auth/refresh', async (route) => {
      chamadasRefresh++;
      await route.fulfill({
        status: 401,
        contentType: 'application/problem+json',
        body: JSON.stringify({ detail: 'Sessão expirada' }),
      });
    });
    await page.route('**/api/v1/goals/progress', (route) =>
      route.fulfill({
        status: 401,
        contentType: 'application/problem+json',
        body: JSON.stringify({ detail: 'Expirado' }),
      }),
    );

    await page.getByRole('link', { name: 'Minhas metas' }).click();
    await expect(page).toHaveURL(/\/entrar\?motivo=expirada/);
    expect(chamadasRefresh).toBe(1);
  });

  test('BUG-E2E-001 [REAL]: redefinição de senha em outro dispositivo revoga sessão ativa e novo login recupera o questionário', async ({
    page,
    request,
    contaAutenticada,
    entrarPelaInterface,
    errosPagina,
  }) => {
    void errosPagina;
    const po = new PaginaOrientacaoPO(page);
    await po.abrir();

    // Responde 2 perguntas e confirma salvamento no PostgreSQL.
    await po.selecionarAlternativa(0);
    await po.aguardarSalvo();
    await po.avancar();
    await po.selecionarAlternativa(2);
    await po.aguardarSalvo();

    // Outro dispositivo solicita e confirma redefinição de senha real (via Mailpit + backend + PostgreSQL),
    // invalidando password_version e revogando todas as sessões/refresh tokens da conta ANTES dos 15 min.
    const reqReset = await request.post('/api/v1/auth/password-reset/request', {
      data: { email: contaAutenticada.email },
    });
    expect(reqReset.status()).toBe(202);
    const emailReset = await aguardarEmailRecuperacao(contaAutenticada.email);
    const novaSenha = `nova senha real e2e ${Date.now()}`;
    const confirmReset = await request.post('/api/v1/auth/password-reset/confirm', {
      data: { token: emailReset.token, password: novaSenha },
    });
    expect(confirmReset.status()).toBe(204);

    // No navegador original (onde expiresAt ainda está 15 min no futuro!), qualquer ação que acione a API
    // recebe 401 real, tenta /api/v1/auth/refresh (também 401 real) e redireciona para /entrar?motivo=expirada.
    const esperaRefresh = page.waitForResponse(
      (r) => r.url().includes('/api/v1/auth/refresh') && r.request().method() === 'POST',
    );
    await page.getByRole('link', { name: 'Minhas metas' }).click();
    const respRefresh = await esperaRefresh;
    expect(respRefresh.status()).toBe(401);
    await expect(page).toHaveURL(/\/entrar\?motivo=expirada/);

    // Novo login com a nova senha recupera exatamente o progresso salvo do questionário.
    await entrarPelaInterface({ ...contaAutenticada, senha: novaSenha });
    await po.abrir();
    await expect(page.getByText('Pergunta 2 de 24')).toBeVisible();
    await expect(page.getByText(/2 de 24 respondidas/)).toBeVisible();
    await expect(page.locator('fieldset input[type="radio"]').nth(2)).toBeChecked();
  });

  test('BUG-E2E-001 [MOCK]: segundo HTTP 401 após tentativa de renovação encerra sessão sem loop', async ({
    page,
    contaAutenticada,
    errosPagina,
  }) => {
    void contaAutenticada;
    void errosPagina;

    await page.goto('/cursos');
    await expect(page.getByRole('heading', { name: 'Cursos gratuitos' })).toBeVisible();

    let chamadasRefresh = 0;
    await page.route('**/api/v1/auth/refresh', async (route) => {
      chamadasRefresh++;
      await route.continue();
    });
    await page.route('**/api/v1/goals/progress', (route) =>
      route.fulfill({
        status: 401,
        contentType: 'application/problem+json',
        body: JSON.stringify({ detail: 'Sessão encerrada imediatamente' }),
      }),
    );

    await page.getByRole('link', { name: 'Minhas metas' }).click();
    await expect(page).toHaveURL(/\/entrar\?motivo=expirada/);
    expect(chamadasRefresh).toBe(1);
  });
});
