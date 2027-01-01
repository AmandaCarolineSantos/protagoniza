import { configurarPerfilViaApi, expect, test } from '../fixtures/protagoniza.fixture';

test.describe('Oportunidades de emprego — portais externos e cenários Jooble', () => {
  test('usuária sem profissão vê orientação e pode digitar termo manual com acentos para gerar links HTTPS', async ({
    page,
    contaAutenticada,
  }) => {
    void contaAutenticada;
    await page.goto('/oportunidades');
    await expect(page.getByRole('heading', { name: 'Oportunidades de emprego' })).toBeVisible();
    await expect(
      page.getByRole('link', { name: 'Escolha seu objetivo profissional no perfil' }),
    ).toBeVisible();

    await page.getByLabel('Profissão ou termo de pesquisa').fill('Analista de Gestão Pública');
    await page.getByLabel('Cidade ou região (opcional nos portais)').fill('São Paulo');

    const links = page.locator('.portais a[href]');
    await expect(links).toHaveCount(3);
    for (let i = 0; i < 3; i++) {
      const link = links.nth(i);
      expect(await link.getAttribute('href')).toMatch(/^https:\/\//);
      expect(await link.getAttribute('target')).toBe('_blank');
      expect(await link.getAttribute('rel')).toContain('noopener');
    }
  });

  test('pré-preenche profissão do perfil e trata Jooble desativada (HTTP 503 real)', async ({
    page,
    request,
    contaAutenticada,
  }) => {
    await configurarPerfilViaApi(request, contaAutenticada.tokenApi, {
      desiredCareerAreaId: 1,
      desiredProfessionId: 1,
    });

    await page.goto('/oportunidades');
    await expect(page.getByLabel('Profissão ou termo de pesquisa')).not.toHaveValue('');

    // Sem localização -> validação local
    await page.getByRole('button', { name: 'Buscar vagas da Jooble' }).click();
    await expect(page.getByRole('alert')).toContainText('Informe a cidade ou região.');

    // Com localização -> backend real retorna 503 (Jooble desativada sem chave)
    await page.getByLabel('Cidade ou região (opcional nos portais)').fill('Recife');
    await page.getByRole('button', { name: 'Buscar vagas da Jooble' }).click();
    await expect(page.getByRole('heading', { name: 'Provedor indisponível' })).toBeVisible();
    await expect(page.getByRole('alert')).toBeVisible();
  });

  test('[MOCK] trata respostas simuladas da Jooble: lista com/sem salário, vazio e HTTP 429', async ({
    page,
    request,
    contaAutenticada,
  }) => {
    await configurarPerfilViaApi(request, contaAutenticada.tokenApi, {
      desiredCareerAreaId: 1,
      desiredProfessionId: 1,
    });

    await page.goto('/oportunidades');
    await page.getByLabel('Cidade ou região (opcional nos portais)').fill('Belo Horizonte');

    // Cenário A: 2 vagas (uma com salário, outra sem)
    await page.route('**/api/v1/opportunities**', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          items: [
            {
              title: 'Desenvolvedora Backend Júnior',
              company: 'Empresa Exemplo A',
              location: 'Belo Horizonte, MG',
              description: 'Vaga demonstrativa para validação de layout.',
              salary: 'R$ 4.500',
              listingUrl: 'https://br.jooble.org/desc/exemplo-1',
            },
            {
              title: 'Analista de Sistemas',
              company: 'Empresa Exemplo B',
              location: 'Remoto',
              description: 'Vaga demonstrativa sem remuneração informada.',
              salary: null,
              listingUrl: 'https://br.jooble.org/desc/exemplo-2',
            },
          ],
          hasNext: false,
        }),
      });
    });

    await page.getByRole('button', { name: 'Buscar vagas da Jooble' }).click();
    await expect(page.getByText('Desenvolvedora Backend Júnior')).toBeVisible();
    await expect(page.getByText('R$ 4.500')).toBeVisible();
    await expect(page.getByText('Analista de Sistemas')).toBeVisible();

    // Cenário B: lista vazia
    await page.unroute('**/api/v1/opportunities**');
    await page.route('**/api/v1/opportunities**', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ items: [], hasNext: false }),
      });
    });
    await page.getByRole('button', { name: 'Buscar vagas da Jooble' }).click();
    await expect(page.getByText('Nenhuma vaga disponível para esta consulta.')).toBeVisible();

    // Cenário C: HTTP 429
    await page.unroute('**/api/v1/opportunities**');
    await page.route('**/api/v1/opportunities**', async (route) => {
      await route.fulfill({
        status: 429,
        contentType: 'application/json',
        body: JSON.stringify({ detail: 'Limite de consultas atingido. Aguarde antes de tentar novamente.' }),
      });
    });
    await page.getByRole('button', { name: 'Buscar vagas da Jooble' }).click();
    await expect(page.getByRole('alert')).toContainText(/Limite de consultas/i);
  });

  test('[MOCK] permite busca remota sem cidade, exibe total reportado e ordena página atual localmente', async ({
    page,
    contaAutenticada,
  }) => {
    void contaAutenticada;
    await page.goto('/oportunidades');

    let chamadas = 0;
    await page.route('**/api/v1/opportunities**', async (route) => {
      chamadas++;
      expect(route.request().url()).toContain('modality=REMOTO');
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          items: [
            {
              title: 'Vaga sem data',
              company: 'Empresa A',
              location: 'Remoto',
              listingUrl: 'https://br.jooble.org/desc/sem-data',
              publishedAt: null,
            },
            {
              title: 'Vaga antiga',
              company: 'Empresa B',
              location: 'Remoto',
              listingUrl: 'https://br.jooble.org/desc/antiga',
              publishedAt: '2026-10-15',
            },
            {
              title: 'Vaga recente',
              company: 'Empresa C',
              location: 'Remoto',
              listingUrl: 'https://br.jooble.org/desc/recente',
              publishedAt: '2026-12-30',
            },
          ],
          reportedTotal: 58,
          hasNext: true,
        }),
      });
    });

    await page.getByLabel('Modalidade de trabalho').selectOption('REMOTO');
    await page.getByRole('button', { name: 'Buscar vagas da Jooble' }).click();

    await expect(page.getByText(/58 vagas reportadas pelo provedor · 3 exibidas nesta página\./)).toBeVisible();
    await expect(page.locator('.grade-cards h2 a')).toHaveText([
      'Vaga sem data',
      'Vaga antiga',
      'Vaga recente',
    ]);

    await page.getByLabel('Ordenar resultados desta página').selectOption('RECENTES');
    await expect(page.locator('.grade-cards h2 a')).toHaveText([
      'Vaga recente',
      'Vaga antiga',
      'Vaga sem data',
    ]);

    await page.getByLabel('Ordenar resultados desta página').selectOption('ANTIGAS');
    await expect(page.locator('.grade-cards h2 a')).toHaveText([
      'Vaga antiga',
      'Vaga recente',
      'Vaga sem data',
    ]);
    expect(chamadas).toBe(1);
  });
});
