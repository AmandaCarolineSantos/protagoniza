import { expect, test } from '../fixtures/protagoniza.fixture';

test.describe('Resiliência — falhas temporárias (503/429), rede e não duplicação de escrita', () => {
  test('[MOCK] HTTP 503 na renovação de sessão não derruba usuária para /entrar', async ({
    page,
    contaAutenticada,
  }) => {
    void contaAutenticada;
    await page.goto('/metas');
    await expect(page.getByRole('heading', { name: 'Minhas metas', exact: true })).toBeVisible();

    // Simula 401 em uma consulta + 503 temporário no refresh
    let devolveu401 = false;
    await page.route('**/api/v1/goals**', async (route) => {
      if (!devolveu401 && route.request().method() === 'GET') {
        devolveu401 = true;
        await route.fulfill({
          status: 401,
          contentType: 'application/json',
          body: JSON.stringify({ detail: 'Expirado' }),
        });
        return;
      }
      await route.continue();
    });

    await page.route('**/api/v1/auth/refresh', async (route) => {
      await route.fulfill({
        status: 503,
        contentType: 'application/json',
        body: JSON.stringify({ detail: 'Indisponível temporariamente' }),
      });
    });

    await page.getByRole('button', { name: /Nova meta/i }).click();
    await page.getByLabel('Título da meta').fill('Meta preservada durante 503');
    // Força recarga de metas via navegação para /cursos e volta ou criação
    await page.goto('/cursos');
    // Mesmo que o refresh falhe com 503, não deve redirecionar para /entrar
    await expect(page).not.toHaveURL(/\/entrar$/);
  });

  test('[MOCK] POST não idempotente (criar meta) não é reenviado automaticamente após 401', async ({
    page,
    contaAutenticada,
  }) => {
    void contaAutenticada;
    await page.goto('/metas');
    await expect(page.getByRole('heading', { name: 'Minhas metas', exact: true })).toBeVisible();

    let enviosPost = 0;
    await page.route('**/api/v1/goals', async (route) => {
      if (route.request().method() === 'POST') {
        enviosPost++;
        await route.fulfill({
          status: 401,
          contentType: 'application/json',
          body: JSON.stringify({ detail: 'Token expirado' }),
        });
        return;
      }
      await route.continue();
    });

    await page.getByRole('button', { name: /Nova meta/i }).click();
    await page.getByLabel('Título da meta').fill('Meta não duplicada');
    await page.getByRole('button', { name: 'Salvar meta' }).click();
    await expect(page.getByRole('alert')).toBeVisible();
    expect(enviosPost).toBe(1);
  });

  test('[MOCK] perda de conexão temporária exibe alerta e recupera ao restabelecer rede', async ({
    page,
    contaAutenticada,
  }) => {
    void contaAutenticada;
    await page.goto('/cursos');
    await expect(page.locator('app-cartao-curso').first()).toBeVisible();

    let derrubar = true;
    await page.route('**/api/v1/courses**', async (route) => {
      if (derrubar) {
        await route.abort('failed');
        return;
      }
      await route.continue();
    });

    await page.getByRole('button', { name: 'Aplicar filtros' }).click();
    await expect(page.getByRole('alert')).toBeVisible();

    derrubar = false;
    await page.getByRole('button', { name: 'Aplicar filtros' }).click();
    await expect(page.locator('app-cartao-curso').first()).toBeVisible();
  });
});
