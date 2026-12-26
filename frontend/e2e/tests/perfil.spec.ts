import { test, expect } from '../fixtures/protagoniza.fixture';

test.describe('Perfil profissional', () => {
  test('salva as três situações, tempo de afastamento opcional e zero, profissão, horas semanais e confirma ausência de idade', async ({
    page,
    contaAutenticada,
    entrarPelaInterface,
    errosPagina,
  }) => {
    void errosPagina;

    await page.goto('/perfil');
    await expect(page.getByRole('heading', { name: 'Meu perfil' })).toBeVisible();

    // Confirma ausência definitiva do campo idade (V11).
    await expect(page.getByLabel(/\bidade\b/i)).toHaveCount(0);

    // 1. Primeiro emprego + horas semanais = 0 + meses de afastamento em branco.
    await page.getByLabel(/Situação profissional/i).selectOption('FIRST_JOB');
    await expect(page.getByLabel(/Área desejada/i).locator('option', { hasText: 'Educação' })).toHaveCount(1);
    await page.getByLabel(/Área desejada/i).selectOption({ label: 'Educação' });
    await expect(page.getByLabel(/Profissão desejada/i).locator('option', { hasText: 'Professora' })).toHaveCount(1);
    await page.getByLabel(/Profissão desejada/i).selectOption({ label: 'Professora' });
    await page.getByLabel(/Horas disponíveis por semana/i).fill('0');
    await page.getByRole('button', { name: /Salvar perfil/i }).click();
    await expect(page.getByRole('status')).toContainText(/salvo/i);

    // Reload confirma persistência e horas = 0.
    await page.reload();
    await expect(page.getByLabel(/Situação profissional/i)).toHaveValue('FIRST_JOB');
    await expect(page.getByLabel(/Horas disponíveis por semana/i)).toHaveValue('0');

    // 2. Recolocação com tempo de afastamento = 0 (diferente de vazio).
    await page.getByLabel(/Situação profissional/i).selectOption('RETURNING_TO_WORK');
    await page.getByLabel(/afastamento/i).fill('0');
    await page.getByLabel(/Horas disponíveis por semana/i).fill('6');
    await page.getByRole('button', { name: /Salvar perfil/i }).click();
    await expect(page.getByRole('status')).toContainText(/salvo/i);

    await page.reload();
    await expect(page.getByLabel(/afastamento/i)).toHaveValue('0');

    // 3. Transição de carreira + alteração de objetivo + persistência após logout/novo login.
    await page.getByLabel(/Situação profissional/i).selectOption('CAREER_TRANSITION');
    await expect(page.getByLabel(/Área desejada/i).locator('option', { hasText: 'Tecnologia da Informação' })).toHaveCount(1);
    await page.getByLabel(/Área desejada/i).selectOption({ label: 'Tecnologia da Informação' });
    await expect(
      page.getByLabel(/Profissão desejada/i).locator('option', { hasText: 'Analista de Dados' }),
    ).toHaveCount(1);
    await page.getByLabel(/Profissão desejada/i).selectOption({ label: 'Analista de Dados' });
    await page.getByRole('button', { name: /Salvar perfil/i }).click();
    await expect(page.getByRole('status')).toContainText(/salvo/i);

    await page.getByRole('button', { name: 'Sair' }).click();
    await expect(page).toHaveURL('/entrar');
    await entrarPelaInterface(contaAutenticada);
    await page.goto('/perfil');
    await expect(page.getByLabel(/Situação profissional/i)).toHaveValue('CAREER_TRANSITION');
    await expect(page.getByLabel(/Horas disponíveis por semana/i)).toHaveValue('6');
  });
});
