import { test, expect } from '../fixtures/protagoniza.fixture';

test.describe('Experiências profissionais', () => {
  test('cadastra, edita, valida datas inconsistentes, persiste após reload e isola entre contas', async ({
    page,
    request,
    contaAutenticada,
    criarContaViaApi,
    errosPagina,
  }) => {
    void errosPagina;

    await page.goto('/perfil/experiencias');
    await expect(page.getByRole('heading', { name: /Experiências/i }).first()).toBeVisible();

    // Datas inconsistentes (fim anterior ao início).
    await page.getByLabel('Função ou atividade').fill('Assistente Administrativa');
    await page.getByLabel(/Organização/i).fill('Empresa & Cia — São Paulo');
    await page.getByLabel(/Data de início/i).fill('2024-06-01');
    await page.getByLabel(/Data de término/i).fill('2023-01-01');
    await page.getByRole('button', { name: /Adicionar experiência/i }).click();
    await expect(page.getByRole('alert')).toBeVisible();

    // Cadastro válido com caracteres especiais e acentos.
    await page.getByLabel(/Data de término/i).fill('2025-02-01');
    await page.getByRole('button', { name: /Adicionar experiência/i }).click();
    await expect(page.locator('.lista-simples strong', { hasText: 'Assistente Administrativa' })).toBeVisible();
    await expect(page.getByText('Empresa & Cia — São Paulo')).toBeVisible();

    // Segunda experiência (atual, sem data de fim).
    await page.getByLabel('Função ou atividade').fill('Analista Júnior');
    await page.getByLabel(/Organização/i).fill('Instituto Exemplo');
    await page.getByLabel(/Data de início/i).fill('2025-03-01');
    await page.getByLabel(/Data de término/i).fill('');
    await page.getByRole('button', { name: /Adicionar experiência/i }).click();
    await expect(page.locator('.lista-simples strong', { hasText: 'Analista Júnior' })).toBeVisible();

    // Persiste após reload.
    await page.reload();
    await expect(page.locator('.lista-simples strong', { hasText: 'Assistente Administrativa' })).toBeVisible();
    await expect(page.locator('.lista-simples strong', { hasText: 'Analista Júnior' })).toBeVisible();

    // Edição da primeira experiência.
    await page.getByRole('button', { name: /Editar/i }).first().click();
    await page.getByLabel('Função ou atividade').fill('Assistente Sênior');
    await page.getByRole('button', { name: /Salvar edição/i }).click();
    await expect(page.locator('.lista-simples strong', { hasText: 'Assistente Sênior' })).toBeVisible();

    // Isolamento: outra conta não vê experiências da contaAutenticada.
    const outraConta = await criarContaViaApi('exp-iso');
    const respOutra = await request.get('/api/v1/profile/me/experiences', {
      headers: { Authorization: `Bearer ${outraConta.tokenApi}` },
    });
    expect(respOutra.status()).toBe(200);
    const dadosOutra = (await respOutra.json()) as { items: unknown[] };
    expect(dadosOutra.items).toHaveLength(0);
    void contaAutenticada;
  });
});
