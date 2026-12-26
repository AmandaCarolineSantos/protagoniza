import { expect, test } from '../fixtures/protagoniza.fixture';
import {
  criarArquivoFalsoPdf,
  criarPdfAcimaDeDoisMib,
  criarPdfCifradoSimulado,
  criarPdfCorrompido,
  criarPdfSemTexto,
  criarPdfValido,
} from '../helpers/dados-teste';

test.describe('Currículo PDF — validação, sugestões e limite de taxa', () => {
  test('exibe aviso de que o PDF original não é armazenado permanentemente', async ({
    page,
    contaAutenticada,
  }) => {
    void contaAutenticada;
    await page.goto('/perfil/competencias');
    await expect(
      page.getByText(/O PDF original não é armazenado permanentemente/i),
    ).toBeVisible();
  });

  test('analisa PDF válido com competência conhecida e permite confirmar na seleção', async ({
    page,
    contaAutenticada,
  }) => {
    void contaAutenticada;
    await page.goto('/perfil/competencias');
    await expect(page.getByRole('button', { name: 'Analisar PDF' })).toBeEnabled();

    const pdf = criarPdfValido('Experiencia com Excel avancado, SQL e Comunicacao');
    await page.locator('#resume').setInputFiles({
      name: 'curriculo-valido.pdf',
      mimeType: 'application/pdf',
      buffer: pdf,
    });
    await page.getByRole('button', { name: 'Analisar PDF' }).click();

    await expect(page.getByRole('heading', { name: 'Sugestões do currículo' })).toBeVisible();
    const sugestoes = page.locator('section').first().locator('input[type="checkbox"]');
    const total = await sugestoes.count();
    expect(total).toBeGreaterThan(0);

    await sugestoes.first().check();
    await page.getByRole('button', { name: 'Salvar seleção' }).click();
    await expect(page.getByText('Competências salvas.')).toBeVisible();
  });

  test('analisa PDF válido sem competências reconhecidas', async ({ page, contaAutenticada }) => {
    void contaAutenticada;
    await page.goto('/perfil/competencias');
    await expect(page.getByRole('button', { name: 'Analisar PDF' })).toBeEnabled();

    const pdf = criarPdfValido('Texto totalmente generico sem correspondencia catalogada xyz123');
    await page.locator('#resume').setInputFiles({
      name: 'sem-match.pdf',
      mimeType: 'application/pdf',
      buffer: pdf,
    });
    await page.getByRole('button', { name: 'Analisar PDF' }).click();

    await expect(
      page.getByText('Nenhuma competência do catálogo foi encontrada no texto.'),
    ).toBeVisible();
  });

  test('rejeita PDF sem texto selecionável, vazio, corrompido, cifrado, falso e > 2 MiB e recupera após erro', async ({
    page,
    contaAutenticada,
  }) => {
    void contaAutenticada;
    await page.goto('/perfil/competencias');
    await expect(page.getByRole('button', { name: 'Analisar PDF' })).toBeEnabled();

    // 1. Acima de 2 MiB (barrado no cliente)
    await page.locator('#resume').setInputFiles({
      name: 'grande.pdf',
      mimeType: 'application/pdf',
      buffer: criarPdfAcimaDeDoisMib(),
    });
    await page.getByRole('button', { name: 'Analisar PDF' }).click();
    await expect(page.getByRole('alert')).toContainText(/2 MB/i);

    // 2. Extensão incorreta / arquivo falso
    await page.locator('#resume').setInputFiles({
      name: 'falso.txt',
      mimeType: 'text/plain',
      buffer: criarArquivoFalsoPdf(),
    });
    await page.getByRole('button', { name: 'Analisar PDF' }).click();
    await expect(page.getByRole('alert')).toBeVisible();

    // 3. PDF vazio (0 bytes)
    await page.locator('#resume').setInputFiles({
      name: 'vazio.pdf',
      mimeType: 'application/pdf',
      buffer: Buffer.alloc(0),
    });
    await page.getByRole('button', { name: 'Analisar PDF' }).click();
    await expect(page.getByRole('alert')).toBeVisible();

    // 4. PDF corrompido
    await page.locator('#resume').setInputFiles({
      name: 'corrompido.pdf',
      mimeType: 'application/pdf',
      buffer: criarPdfCorrompido(),
    });
    await page.getByRole('button', { name: 'Analisar PDF' }).click();
    await expect(page.getByRole('alert')).toBeVisible();

    // 5. PDF cifrado simulado
    await page.locator('#resume').setInputFiles({
      name: 'cifrado.pdf',
      mimeType: 'application/pdf',
      buffer: criarPdfCifradoSimulado(),
    });
    await page.getByRole('button', { name: 'Analisar PDF' }).click();
    await expect(page.getByRole('alert')).toBeVisible();
  });

  test('PDF sem texto selecionável retorna feedback claro e permite novo envio válido', async ({
    page,
    contaAutenticada,
  }) => {
    void contaAutenticada;
    await page.goto('/perfil/competencias');
    await expect(page.getByRole('button', { name: 'Analisar PDF' })).toBeEnabled();

    await page.locator('#resume').setInputFiles({
      name: 'sem-texto.pdf',
      mimeType: 'application/pdf',
      buffer: criarPdfSemTexto(),
    });
    await page.getByRole('button', { name: 'Analisar PDF' }).click();
    await expect(page.getByRole('alert')).toBeVisible();

    // Recuperação enviando PDF válido na sequência
    await page.locator('#resume').setInputFiles({
      name: 'recuperado.pdf',
      mimeType: 'application/pdf',
      buffer: criarPdfValido('Conhecimento pratico em SQL e Excel'),
    });
    await page.getByRole('button', { name: 'Analisar PDF' }).click();
    await expect(page.getByRole('heading', { name: 'Sugestões do currículo' })).toBeVisible();
  });

  test('aciona limite de taxa (HTTP 429) após 5 envios em 60s e exibe mensagem amigável', async ({
    page,
    contaAutenticada,
  }) => {
    void contaAutenticada;
    await page.goto('/perfil/competencias');
    await expect(page.getByRole('button', { name: 'Analisar PDF' })).toBeEnabled();

    const pdf = criarPdfValido('Experiencia com Excel e SQL');
    for (let i = 0; i < 5; i++) {
      const respPromessa = page.waitForResponse((r) => r.url().includes('/api/v1/resumes/analyze'));
      await page.locator('#resume').setInputFiles({
        name: `envio-${i}.pdf`,
        mimeType: 'application/pdf',
        buffer: pdf,
      });
      await page.getByRole('button', { name: 'Analisar PDF' }).click();
      const resp = await respPromessa;
      expect(resp.status()).toBe(200);
    }

    // 6º envio na mesma janela deve retornar 429
    const sextoPromessa = page.waitForResponse((r) => r.url().includes('/api/v1/resumes/analyze'));
    await page.locator('#resume').setInputFiles({
      name: 'envio-6.pdf',
      mimeType: 'application/pdf',
      buffer: pdf,
    });
    await page.getByRole('button', { name: 'Analisar PDF' }).click();
    const sexto = await sextoPromessa;
    expect(sexto.status()).toBe(429);
    await expect(page.getByRole('alert')).toContainText(/limite de envios/i);
  });
});
