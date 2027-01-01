import { configurarPerfilViaApi, expect, test } from '../fixtures/protagoniza.fixture';

test.describe('Jornada integrada — acompanhamento de estudos, catálogo, currículo, metas e experiências', () => {
  test('seleciona curso no catálogo, salva plano, persiste após F5, conclui, inclui no currículo, exporta PDF e reflete na visão geral', async ({
    page,
    request,
    contaAutenticada,
  }) => {
    test.slow();
    const violacoesCsp: string[] = [];
    page.on('console', (msg) => {
      if (msg.text().toLowerCase().includes('content security policy')) {
        violacoesCsp.push(msg.text());
      }
    });

    await configurarPerfilViaApi(request, contaAutenticada.tokenApi, {
      desiredCareerAreaId: 1,
      desiredProfessionId: 1,
      weeklyLearningHours: 5,
    });

    // 1. Busca no catalogo de cursos gratuitos e adiciona curso ao plano
    await page.goto('/cursos');
    await page.locator('#busca-cursos').fill('python');
    const respBusca = page.waitForResponse(
      (res) => res.url().includes('/api/v1/courses') && res.url().includes('query=python') && res.status() === 200,
    );
    await page.getByRole('button', { name: 'Aplicar filtros' }).click();
    await respBusca;
    const botaoAdicionar = page.getByRole('button', { name: 'Adicionar ao meu plano' }).first();
    await expect(botaoAdicionar).toBeVisible();
    const respAdd = page.waitForResponse(
      (res) => res.url().includes('/api/v1/study-plan/courses/') && res.request().method() === 'POST',
    );
    await botaoAdicionar.click();
    await respAdd;
    await expect(page.getByText('No meu plano').first()).toBeVisible();
    await expect(page.getByRole('button', { name: 'Remover do plano' }).first()).toBeVisible();

    // 2. Abre /plano, confirma curso vindo do catalogo, marca curso da previa, salva e recarrega (F5)
    await page.goto('/plano');
    await expect(page.getByRole('heading', { name: 'Meus cursos selecionados' })).toBeVisible();

    const checkboxPrevia = page.locator('.curso-plano-check:not(:disabled)').first();
    await expect(checkboxPrevia).toBeVisible();
    if (!(await checkboxPrevia.isChecked())) {
      await checkboxPrevia.check();
    }
    await page.getByRole('button', { name: 'Salvar meu plano de estudos' }).first().click();
    await expect(page.getByText('Plano de estudos salvo com sucesso.')).toBeVisible();

    await page.reload();
    await expect(page.locator('.card-curso-salvo').first()).toBeVisible();

    // 3. Altera status para Em andamento e depois Concluido -> convite de curriculo
    const selectStatus = page.locator('.card-curso-salvo select').first();
    await selectStatus.selectOption('EM_ANDAMENTO');
    await expect(page.getByText(/atualizado para Em andamento/i)).toBeVisible();

    await selectStatus.selectOption('CONCLUIDO');
    await expect(
      page.getByText('Parabéns! Você concluiu este curso. Deseja adicioná-lo ao seu currículo?'),
    ).toBeVisible();

    await page.getByRole('button', { name: 'Adicionar ao meu currículo' }).first().click();
    await page.getByRole('button', { name: 'Confirmar inclusão no currículo' }).click();
    await expect(page.getByText('No meu currículo').first()).toBeVisible();

    // 4. Confere resumo na Visao geral
    await page.goto('/visao-geral');
    await expect(page.getByRole('heading', { name: 'Acompanhamento de estudos' })).toBeVisible();
    await expect(page.getByRole('link', { name: /Continuar meus estudos/i })).toBeVisible();

    // 5. Confere curso no Meu curriculo e gera PDF
    await page.goto('/curriculo');
    await expect(page.getByRole('heading', { name: 'Meu currículo' })).toBeVisible();
    const pdfResp = await request.post('/api/v1/resumes/export', {
      headers: { Authorization: `Bearer ${contaAutenticada.tokenApi}` },
    });
    expect(pdfResp.status()).toBe(200);
    expect(pdfResp.headers()['content-type']).toContain('application/pdf');

    expect(violacoesCsp).toEqual([]);
  });

  test('edita, altera status, reabre e exclui meta pessoal, e edita/exclui experiência profissional', async ({
    page,
    contaAutenticada,
  }) => {
    void contaAutenticada;

    // Metas: criar, colocar Em andamento, concluir, reabrir e excluir
    await page.goto('/metas');
    await page.getByRole('button', { name: /Nova meta/i }).click();
    await page.locator('#goal-title').fill('Organizar portfólio de estudos');
    await page.getByRole('button', { name: 'Salvar meta' }).click();
    await expect(
      page.locator('.card-meta-titulo', { hasText: 'Organizar portfólio de estudos' }),
    ).toBeVisible();

    const selectMeta = page.locator('.card-meta select').first();
    await selectMeta.selectOption('EM_ANDAMENTO');
    await expect(page.getByText('Meta atualizada para em andamento.')).toBeVisible();

    await selectMeta.selectOption('CONCLUIDA');
    await expect(page.getByText('Meta marcada como concluída.')).toBeVisible();

    await page.getByRole('button', { name: /Reabrir meta/i }).first().click();
    await expect(page.getByText('Meta reaberta como pendente.')).toBeVisible();

    await page.getByRole('button', { name: /Excluir/i }).first().click();
    await page.getByRole('button', { name: 'Confirmar exclusão' }).click();
    await expect(page.getByText('Meta pessoal excluída com sucesso.')).toBeVisible();

    // Experiencias: criar, editar e excluir com confirmacao
    await page.goto('/perfil/experiencias');
    await page.locator('#role').fill('Analista Administrativa');
    await page.locator('#organization').fill('Empresa Modelo S.A.');
    await page.getByRole('button', { name: 'Adicionar experiência' }).click();
    await expect(
      page.locator('.lista-simples strong', { hasText: 'Analista Administrativa' }),
    ).toBeVisible();

    await page.getByRole('button', { name: /Editar/i }).first().click();
    await page.locator('#role').fill('Analista Administrativa Plena');
    await page.getByRole('button', { name: 'Salvar edição' }).click();
    await expect(
      page.locator('.lista-simples strong', { hasText: 'Analista Administrativa Plena' }),
    ).toBeVisible();

    await page.getByRole('button', { name: /Excluir/i }).first().click();
    await page.getByRole('button', { name: 'Confirmar exclusão' }).click();
    await expect(page.getByText(/Experiência excluída/i)).toBeVisible();
  });
});
