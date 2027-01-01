import { expect, test } from '../fixtures/protagoniza.fixture';
import { criarPdfMultilinha } from '../helpers/dados-teste';

test.describe('Meu currículo, extração estruturada e importação de experiências', () => {
  test('Jornada A — Primeiro emprego cria currículo sem experiências, cadastra formação/idioma e baixa PDF', async ({
    page,
    contaAutenticada,
  }) => {
    void contaAutenticada;
    await page.goto('/curriculo');
    await expect(page.getByRole('heading', { name: 'Meu currículo' })).toBeVisible();

    await page.getByLabel('Telefone (opcional)').fill('(11) 98765-0000');
    await page.getByLabel('Cidade e estado (opcional)').fill('Recife - PE');
    await page.getByRole('button', { name: 'Modelo: Primeiro emprego' }).click();
    await page.getByRole('button', { name: 'Salvar configuração' }).click();
    await expect(page.getByText('Configuração do currículo salva com sucesso.')).toBeVisible();

    await page.getByRole('tab', { name: /2\. Formação/i }).click();
    await page.getByLabel('Instituição', { exact: true }).fill('Universidade Exemplo');
    await page.getByLabel('Curso', { exact: true }).fill('Gestão Comercial');
    await page.getByRole('button', { name: 'Adicionar formação' }).click();
    await expect(page.getByText('Formação adicionada.')).toBeVisible();

    await page.getByLabel('Idioma', { exact: true }).fill('Inglês');
    await page.getByRole('button', { name: 'Adicionar idioma' }).click();
    await expect(page.getByText('Idioma adicionado.')).toBeVisible();

    await page.getByRole('tab', { name: /3\. Modelo/i }).click();
    await page.getByText('Primeiro emprego', { exact: true }).click();
    const previa = page.getByLabel('Pré-visualização do currículo');
    await expect(previa).toContainText('Gestão Comercial');
    await expect(previa).not.toContainText('Experiência profissional');

    // Garante legibilidade da pré-visualização A4 no modo escuro (Correção 1)
    await page.evaluate(() => document.documentElement.setAttribute('data-tema', 'escuro'));
    const estilosPrevia = await previa.evaluate((el) => {
      const h2 = el.querySelector('h2');
      return {
        bg: getComputedStyle(el).backgroundColor,
        color: getComputedStyle(el).color,
        h2Color: h2 ? getComputedStyle(h2).color : '',
      };
    });
    expect(estilosPrevia.bg).toBe('rgb(255, 255, 255)');
    expect(estilosPrevia.color).toBe('rgb(30, 41, 59)');
    expect(estilosPrevia.h2Color).not.toBe('rgb(241, 245, 249)');
    await page.evaluate(() => document.documentElement.removeAttribute('data-tema'));

    const [respExport] = await Promise.all([
      page.waitForResponse((r) => r.url().includes('/api/v1/resumes/export') && r.request().method() === 'POST'),
      page.getByRole('button', { name: 'Baixar PDF' }).click(),
    ]);
    expect(respExport.status()).toBe(200);
    expect(respExport.headers()['content-type']).toContain('application/pdf');
    await expect(page.getByText('PDF gerado com sucesso.')).toBeVisible();
  });

  test('Jornada B/C — Analisa PDF estruturado, importa experiência sem duplicar e exporta modelo Moderno', async ({
    page,
    contaAutenticada,
  }) => {
    void contaAutenticada;
    await page.goto('/perfil/competencias');
    await expect(page.getByRole('button', { name: 'Analisar PDF' })).toBeEnabled();

    const pdf = criarPdfMultilinha([
      'Carla Mendes',
      'carla.mendes@example.test | (11) 97777-1111 | Campinas - SP',
      'Resumo profissional',
      'Experiencia com Microsoft Excel e Customer Service.',
      'Experiencia profissional',
      'Assistente Comercial | Empresa Beta',
      '03/2022 - 12/2024',
      'Atendimento ao cliente e controle de pedidos.',
    ]);

    await page.locator('#resume').setInputFiles({
      name: 'curriculo-recolocacao.pdf',
      mimeType: 'application/pdf',
      buffer: pdf,
    });
    await page.getByRole('button', { name: 'Analisar PDF' }).click();

    await expect(page.getByRole('heading', { name: /Experiências identificadas \(1\)/i })).toBeVisible();
    await expect(page.getByLabel('Cargo ou função')).toHaveValue('Assistente Comercial');
    await page.getByRole('button', { name: 'Adicionar experiências selecionadas' }).click();
    await expect(page.getByText(/Importação concluída:/i)).toBeVisible();

    // Confirma que a experiência aparece em Experiências profissionais
    await page.goto('/perfil/experiencias');
    await expect(page.locator('strong', { hasText: 'Assistente Comercial' })).toBeVisible();

    // Exporta currículo no modelo Moderno com a experiência importada
    await page.goto('/curriculo');
    await page.getByRole('tab', { name: /3\. Modelo/i }).click();
    await page.getByText('Moderno', { exact: true }).click();
    await expect(page.getByLabel('Pré-visualização do currículo')).toContainText('Assistente Comercial');

    const [respExport] = await Promise.all([
      page.waitForResponse((r) => r.url().includes('/api/v1/resumes/export') && r.request().method() === 'POST'),
      page.getByRole('button', { name: 'Baixar PDF' }).click(),
    ]);
    expect(respExport.status()).toBe(200);
  });
});
