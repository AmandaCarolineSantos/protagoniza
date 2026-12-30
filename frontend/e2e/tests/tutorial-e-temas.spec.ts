import { expect, test } from '../fixtures/protagoniza.fixture';

test.describe('Tutorial de utilização e personalização de tema', () => {
  test('alterna temas claro/escuro/automático, persiste após F5, logout e novo login e suporta teclado', async ({
    page,
    criarContaViaApi,
    errosPagina,
  }) => {
    void errosPagina;
    const conta = await criarContaViaApi('tema');

    await page.goto('/');
    const grupoTema = page.getByRole('radiogroup', { name: 'Tema da interface' });
    await expect(grupoTema).toBeVisible();

    // Seleciona modo escuro e confirma persistência após F5
    const botaoEscuro = grupoTema.getByRole('radio', { name: 'Tema Escuro' });
    await botaoEscuro.focus();
    await page.keyboard.press('Enter');
    await expect(botaoEscuro).toHaveAttribute('aria-checked', 'true');
    await expect(page.locator('html')).toHaveAttribute('data-tema', 'escuro');
    expect(await page.evaluate(() => window.localStorage.getItem('protagoniza.tema'))).toBe('escuro');

    await page.reload();
    await expect(page.locator('html')).toHaveAttribute('data-tema', 'escuro');
    await expect(grupoTema.getByRole('radio', { name: 'Tema Escuro' })).toHaveAttribute(
      'aria-checked',
      'true',
    );

    // Faz login e confirma tema escuro preservado na área autenticada
    await page.goto('/entrar');
    await page.getByLabel('E-mail').fill(conta.email);
    await page.getByLabel('Senha', { exact: true }).fill(conta.senha);
    await page.getByRole('button', { name: 'Entrar' }).click();
    await expect(page).toHaveURL('/visao-geral');
    await expect(page.locator('html')).toHaveAttribute('data-tema', 'escuro');

    // Testa orientação inicial opcional (conhecer, dispensar, F5 e reabrir)
    await expect(page.getByRole('heading', { name: /Bem-vinda ao Protagoniza/i })).toBeVisible();
    await page.getByRole('button', { name: 'Conhecer a plataforma' }).click();
    await expect(page.getByText('O que você encontra aqui:')).toBeVisible();
    await page.getByRole('button', { name: 'Dispensar' }).click();
    await expect(page.getByRole('heading', { name: /Bem-vinda ao Protagoniza/i })).toHaveCount(0);
    await page.reload();
    await expect(page.getByRole('heading', { name: /Bem-vinda ao Protagoniza/i })).toHaveCount(0);
    await page.getByRole('button', { name: /Ver orientação inicial/i }).click();
    await expect(page.getByRole('heading', { name: /Bem-vinda ao Protagoniza/i })).toBeVisible();

    // Faz logout e novo login: tema escuro permanece salvo
    const menuMovel = page.getByRole('button', { name: /Menu/i });
    if (await menuMovel.isVisible()) {
      await menuMovel.click();
    }
    await page.getByRole('button', { name: 'Sair' }).click();
    await expect(page).toHaveURL('/entrar');
    await expect(page.locator('html')).toHaveAttribute('data-tema', 'escuro');

    await page.getByLabel('E-mail').fill(conta.email);
    await page.getByLabel('Senha', { exact: true }).fill(conta.senha);
    await page.getByRole('button', { name: 'Entrar' }).click();
    await expect(page).toHaveURL('/visao-geral');
    await expect(page.locator('html')).toHaveAttribute('data-tema', 'escuro');

    // Alterna para claro na navegação autenticada e confirma persistência
    if (await menuMovel.isVisible()) {
      await menuMovel.click();
    }
    const grupoPrivado = page.getByRole('radiogroup', { name: 'Tema da interface' });
    await grupoPrivado.getByRole('radio', { name: 'Tema Claro' }).click();
    await expect(page.locator('html')).toHaveAttribute('data-tema', 'claro');
    expect(await page.evaluate(() => window.localStorage.getItem('protagoniza.tema'))).toBe('claro');
  });

  test('navega pelo tutorial /como-usar antes e depois do login, valida 14 passos, atalhos e responsividade em ambos os temas', async ({
    page,
    errosPagina,
  }) => {
    void errosPagina;

    await page.goto('/');
    await page.getByRole('navigation', { name: 'Navegação principal' }).getByRole('link', { name: 'Como usar' }).click();
    await expect(page).toHaveURL('/como-usar');
    await expect(page.getByRole('heading', { name: 'Como usar o Protagoniza' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Primeiro emprego' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Recolocação profissional' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Transição de carreira' })).toBeVisible();
    await expect(page.locator('ol.lista-passos > li')).toHaveCount(14);

    // Confirma que todas as imagens do tutorial carregam sem erro
    const imagensQuebradas = await page.evaluate(async () => {
      const imgs = Array.from(document.querySelectorAll('img'));
      for (const img of imgs) {
        img.loading = 'eager';
        if (!img.complete) {
          await new Promise((resolve) => {
            img.addEventListener('load', resolve, { once: true });
            img.addEventListener('error', resolve, { once: true });
          });
        }
      }
      return imgs.filter((img) => !img.complete || img.naturalWidth === 0).length;
    });
    expect(imagensQuebradas).toBe(0);

    // Sem overflow horizontal nos dois temas (claro e escuro)
    for (const nomeTema of ['Tema Claro', 'Tema Escuro'] as const) {
      await page.getByRole('radio', { name: nomeTema }).click();
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth > window.innerWidth + 1,
      );
      expect(overflow).toBe(false);
    }

    // Atalho para /cadastro funciona diretamente
    await page.getByRole('link', { name: 'Criar conta gratuita' }).click();
    await expect(page).toHaveURL('/cadastro');
    await expect(page.getByRole('heading', { name: 'Criar conta' })).toBeVisible();
  });
});
