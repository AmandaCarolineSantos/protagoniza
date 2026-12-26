import { expect, test } from '../fixtures/protagoniza.fixture';

test.describe('Competências — busca, seleção manual, remoção e persistência', () => {
  test('busca competência, seleciona, salva, recarrega e remove sem duplicar', async ({
    page,
    contaAutenticada,
  }) => {
    void contaAutenticada;
    await page.goto('/perfil/competencias');
    await expect(page.getByRole('heading', { name: 'Currículo e competências' })).toBeVisible();
    await expect(page.getByRole('heading', { name: /Competências selecionadas \(0\)/ })).toBeVisible();

    await page.getByLabel('Nome ou sinônimo da competência').fill('SQL');
    await page.getByRole('button', { name: 'Buscar' }).click();

    const primeiroCheckbox = page.locator('.grade-dupla section').first().locator('input[type="checkbox"]').first();
    await expect(primeiroCheckbox).toBeVisible();
    await primeiroCheckbox.check();

    await expect(page.getByRole('heading', { name: /Competências selecionadas \(1\)/ })).toBeVisible();
    await page.getByRole('button', { name: 'Salvar seleção' }).click();
    await expect(page.getByText('Competências salvas.')).toBeVisible();

    // Persistência após F5
    await page.reload();
    await expect(page.getByRole('heading', { name: /Competências selecionadas \(1\)/ })).toBeVisible();

    // Desmarcar via botão Remover
    await page.getByRole('button', { name: /Remover/ }).first().click();
    await expect(page.getByRole('heading', { name: /Competências selecionadas \(0\)/ })).toBeVisible();
    await page.getByRole('button', { name: 'Salvar seleção' }).click();
    await expect(page.getByText('Competências salvas.')).toBeVisible();

    await page.reload();
    await expect(page.getByRole('heading', { name: /Competências selecionadas \(0\)/ })).toBeVisible();
  });

  test('busca por termo inexistente exibe mensagem de estado vazio', async ({
    page,
    contaAutenticada,
  }) => {
    void contaAutenticada;
    await page.goto('/perfil/competencias');
    await expect(page.getByRole('button', { name: 'Buscar' })).toBeEnabled();

    await page.getByLabel('Nome ou sinônimo da competência').fill('competencia-inexistente-xyz-999');
    await page.getByRole('button', { name: 'Buscar' }).click();
    await expect(page.getByText('Nenhuma competência encontrada para esta busca.')).toBeVisible();
  });
});
