import { expect, test } from '../fixtures/protagoniza.fixture';

const SETE_INSTITUICOES = [
  'Curso em Vídeo',
  'Escola Virtual de Governo (EV.G)',
  'Fundação Bradesco',
  'IFRS',
  'Santander Open Academy',
  'Sebrae',
  'Udemy',
];

test.describe('Catálogo de cursos gratuitos — 7 instituições, filtros, metadados e links', () => {
  test('lista as 7 instituições aprovadas, aplica filtros individuais/combinados e limpa filtros', async ({
    page,
    contaAutenticada,
  }) => {
    void contaAutenticada;
    await page.goto('/cursos');
    await expect(page.getByRole('heading', { name: 'Cursos gratuitos' })).toBeVisible();
    await expect(
      page.getByText(/condições das ofertas externas podem mudar/i),
    ).toBeVisible();

    // Aguarda carregamento assíncrono das 7 instituições (+ opção "Todas as instituições")
    await expect(page.locator('#filtro-instituicao option')).toHaveCount(8);
    const opcoesInst = await page
      .locator('#filtro-instituicao option')
      .allTextContents();
    for (const inst of SETE_INSTITUICOES) {
      const chave = inst.includes('EV.G') ? 'ev.g' : inst.toLowerCase().split(' ')[0];
      expect(
        opcoesInst.some((o) => o.toLowerCase().includes(chave)),
        `Instituição esperada no filtro: ${inst} (opções: ${opcoesInst.join(', ')})`,
      ).toBe(true);
    }

    // Filtra por Curso em Vídeo (7ª instituição, acesso gratuito com certificado pago)
    await page.getByLabel('Instituição').selectOption({ label: 'Curso em Vídeo' });
    await page.getByRole('button', { name: 'Aplicar filtros' }).click();
    await expect(page.locator('app-cartao-curso').first()).toBeVisible();
    await expect(page.locator('app-cartao-curso').first()).toContainText('Curso em Vídeo');
    await expect(page.locator('app-cartao-curso').first()).toContainText(/Certificado pago/i);

    // Filtra por Udemy (cursos gratuitos sem certificado)
    await page.getByLabel('Instituição').selectOption({ label: 'Udemy' });
    await page.getByRole('button', { name: 'Aplicar filtros' }).click();
    await expect(page.locator('app-cartao-curso').first()).toBeVisible();
    await expect(page.locator('app-cartao-curso').first()).toContainText('Udemy');
    await expect(page.locator('app-cartao-curso').first()).toContainText(/Sem certificado|Não oferece certificado/i);

    // Combina Udemy + Somente certificado gratuito -> estado vazio coerente
    await page.getByLabel('Certificado').selectOption({ label: 'Somente certificado gratuito' });
    await page.getByRole('button', { name: 'Aplicar filtros' }).click();
    await expect(
      page.getByText('Nenhum curso gratuito encontrado para os filtros selecionados.'),
    ).toBeVisible();

    // Limpar filtros restaura listagem
    await page.getByRole('button', { name: 'Limpar filtros' }).click();
    await expect(page.locator('app-cartao-curso').first()).toBeVisible();
  });

  test('exibe metadados completos e links externos seguros (HTTPS, target=_blank, rel=noopener noreferrer)', async ({
    page,
    contaAutenticada,
  }) => {
    void contaAutenticada;
    await page.goto('/cursos');
    await expect(page.locator('app-cartao-curso').first()).toBeVisible();

    const links = page.locator('app-cartao-curso a[href]');
    const qtd = await links.count();
    expect(qtd).toBeGreaterThan(0);

    for (let i = 0; i < Math.min(qtd, 6); i++) {
      const link = links.nth(i);
      const href = await link.getAttribute('href');
      expect(href).toMatch(/^https:\/\//);
      expect(await link.getAttribute('target')).toBe('_blank');
      expect(await link.getAttribute('rel')).toContain('noopener');
      expect(await link.getAttribute('rel')).toContain('noreferrer');
    }

    // Filtra por IFRS para verificar selo de prazo de inscrição
    await page.getByLabel('Instituição').selectOption({ label: 'IFRS' });
    await page.getByRole('button', { name: 'Aplicar filtros' }).click();
    await expect(page.locator('app-cartao-curso').first()).toBeVisible();
    await expect(page.locator('app-cartao-curso').first()).toContainText(/Inscrições até|Certificado gratuito/);
  });

  test('filtro de disponibilidade permite alternar entre somente abertas e todas as ofertas', async ({
    page,
    contaAutenticada,
  }) => {
    void contaAutenticada;
    await page.goto('/cursos');
    await expect(page.locator('app-cartao-curso').first()).toBeVisible();
    await expect(
      page.getByText(/\d+ oferta\(s\) gratuita\(s\) disponível\(is\) em \d+ instituição\(ões\) com inscrições abertas\./i),
    ).toBeVisible();

    await page
      .getByLabel('Disponibilidade')
      .selectOption({ label: 'Todas as ofertas (inclui encerradas)' });
    await page.getByRole('button', { name: 'Aplicar filtros' }).click();
    await expect(page.locator('app-cartao-curso').first()).toBeVisible();
    await expect(
      page.getByText(/\d+ oferta\(s\) cadastrada\(s\) \(incluindo encerradas\) em \d+ instituição\(ões\)\./i),
    ).toBeVisible();
  });
});
