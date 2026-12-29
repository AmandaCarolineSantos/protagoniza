import { expect, test } from '../fixtures/protagoniza.fixture';

test.describe('Privacidade e exclusão de conta', () => {
  test('página /privacidade exibe e-mail oficial clicável e prazos aprovados de retenção', async ({
    page,
    errosPagina,
  }) => {
    void errosPagina;
    await page.goto('/privacidade');
    await expect(page.getByRole('heading', { name: 'Aviso de privacidade' })).toBeVisible();
    await expect(page.getByText(/Amanda Sá/)).toBeVisible();
    await expect(page.getByText(/Versão para revisão/i)).toHaveCount(0);

    const linksEmail = page.locator('a[href="mailto:protagoniza.carreiras@gmail.com"]');
    expect(await linksEmail.count()).toBeGreaterThanOrEqual(2);
    await expect(linksEmail.first()).toHaveText('protagoniza.carreiras@gmail.com');

    await expect(page.getByText(/integração REST da Jooble está\s+ativa/i)).toBeVisible();
    await expect(
      page.getByRole('heading', { name: 'Serviços externos e transferência internacional de dados' }),
    ).toBeVisible();
    await expect(page.getByText(/30 dias/).first()).toBeVisible();
    await expect(page.getByText(/7 dias/)).toBeVisible();
    await expect(page.getByText(/não constitui declaração de conformidade jurídica integral/i)).toBeVisible();
  });

  test('exclusão de conta exige confirmação + senha correta, encerra sessão e preserva catálogo compartilhado', async ({
    page,
    request,
    contaAutenticada,
    criarContaViaApi,
  }) => {
    await page.goto('/perfil/excluir-conta');
    await expect(page.getByRole('heading', { name: 'Excluir minha conta' })).toBeVisible();

    const botaoExcluir = page.getByRole('button', { name: 'Excluir conta permanentemente' });
    await expect(botaoExcluir).toBeDisabled();

    // Senha errada -> rejeita com 403
    await page.getByLabel('Confirme sua senha atual').fill('senha incorreta de teste 999');
    await page.getByLabel('Confirmo que quero excluir minha conta permanentemente.').check();
    await expect(botaoExcluir).toBeEnabled();
    await botaoExcluir.click();
    await expect(page.getByRole('alert')).toContainText('Não foi possível confirmar sua senha.');

    // Cancelar volta para /perfil
    await page.getByRole('link', { name: 'Cancelar' }).click();
    await expect(page).toHaveURL(/\/perfil$/);

    // Excluir de fato com senha correta
    await page.goto('/perfil/excluir-conta');
    await page.getByLabel('Confirme sua senha atual').fill(contaAutenticada.senha);
    await page.getByLabel('Confirmo que quero excluir minha conta permanentemente.').check();
    await botaoExcluir.click();

    await expect(page).toHaveURL(/\/$/);

    // Token antigo não acessa mais endpoints protegidos
    const meResp = await request.get('/api/v1/profile/me', {
      headers: { Authorization: `Bearer ${contaAutenticada.tokenApi}` },
    });
    expect(meResp.status()).toBe(401);

    // Login com conta excluída falha
    const loginResp = await request.post('/api/v1/auth/login', {
      data: { email: contaAutenticada.email, password: contaAutenticada.senha },
    });
    expect(loginResp.status()).toBe(401);

    // Catálogo compartilhado permanece intacto (8 áreas)
    const outra = await criarContaViaApi('cat-check');
    const areasResp = await request.get('/api/v1/catalog/areas?page=0', {
      headers: { Authorization: `Bearer ${outra.tokenApi}` },
    });
    expect(areasResp.status()).toBe(200);
    const areas = (await areasResp.json()) as { items: unknown[] };
    expect(areas.items).toHaveLength(8);
  });
});
