import { test, expect } from '../fixtures/protagoniza.fixture';

test.describe('Navegação pública', () => {
  test('carrega página inicial, recursos estáticos, cabeçalho, rodapé e navegação entre rotas públicas', async ({
    page,
    errosPagina,
  }) => {
    void errosPagina;
    const falhasRecursos: string[] = [];
    page.on('response', (resp) => {
      if (resp.status() >= 400 && !resp.url().includes('/api/v1/auth/refresh')) {
        falhasRecursos.push(`${resp.status()} ${resp.url()}`);
      }
    });

    await page.goto('/');
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Entrar' }).first()).toBeVisible();
    await expect(page.getByRole('link', { name: 'Criar conta' }).first()).toBeVisible();

    // Confirma que imagens estáticas carregaram (naturalWidth > 0).
    const imagensQuebradas = await page.evaluate(() =>
      Array.from(document.querySelectorAll('img')).filter((img) => !img.complete || img.naturalWidth === 0).length,
    );
    expect(imagensQuebradas).toBe(0);

    // Navega pelo cabeçalho para Pitch.
    await page.getByRole('link', { name: 'Pitch', exact: true }).click();
    await expect(page).toHaveURL('/pitch');
    await expect(page.getByRole('heading', { name: 'Pitch' })).toBeVisible();
    const linkYoutube = page.getByRole('link', { name: /Assistir ao pitch no YouTube/i });
    await expect(linkYoutube).toBeVisible();
    expect(await linkYoutube.getAttribute('href')).toBe('https://youtu.be/Pr_uZ8Y7l54');
    expect(await linkYoutube.getAttribute('target')).toBe('_blank');
    expect(await linkYoutube.getAttribute('rel')).toContain('noopener');
    await expect(page.getByText('Amanda Sá')).toBeVisible();
    await expect(page.getByText('Plataforma de oportunidades profissionais para mulheres')).toBeVisible();
    await expect(page.getByText('4 minutos e 55 segundos').first()).toBeVisible();
    await page.reload();
    await expect(page.getByRole('heading', { name: 'Pitch' })).toBeVisible();

    // Navega pelo rodapé para Aviso de privacidade.
    await page.getByRole('link', { name: 'Aviso de privacidade' }).click();
    await expect(page).toHaveURL('/privacidade');
    await expect(page.getByRole('heading', { name: 'Aviso de privacidade' })).toBeVisible();
    await page.reload();
    await expect(page.getByRole('heading', { name: 'Aviso de privacidade' })).toBeVisible();

    // Botão voltar do navegador.
    await page.goBack();
    await expect(page).toHaveURL('/pitch');

    // Acesso direto a /entrar e /cadastro.
    await page.goto('/entrar');
    await expect(page.getByRole('heading', { name: 'Entrar' })).toBeVisible();
    await page.goto('/cadastro');
    await expect(page.getByRole('heading', { name: 'Criar conta' })).toBeVisible();

    // Rota inexistente redireciona para a inicial.
    await page.goto('/rota-inexistente-e2e');
    await expect(page).toHaveURL('/');

    expect(falhasRecursos).toEqual([]);
  });
});
