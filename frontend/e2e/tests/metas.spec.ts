import { configurarPerfilViaApi, expect, test } from '../fixtures/protagoniza.fixture';

test.describe('Metas e progresso — CRUD, conclusão, barra de progresso e persistência', () => {
  test('cria meta pessoal, renomeia, conclui, atualiza barra de progresso e persiste após F5 e novo login', async ({
    page,
    contaAutenticada,
    entrarPelaInterface,
  }) => {
    await page.goto('/metas');
    await expect(page.getByRole('heading', { name: 'Minhas metas' })).toBeVisible();
    await expect(page.getByText('Nenhuma meta cadastrada.')).toBeVisible();

    // Validação de título vazio
    await page.getByRole('button', { name: 'Adicionar meta' }).click();
    await expect(page.getByRole('alert')).toContainText('Informe o título da meta.');

    // Criar meta pessoal
    await page.getByLabel('Título da nova meta').fill('Concluir módulo de SQL básico');
    await page.getByRole('button', { name: 'Adicionar meta' }).click();
    await expect(page.getByText('Meta salva.')).toBeVisible();
    await expect(
      page.locator('.lista-metas strong', { hasText: 'Concluir módulo de SQL básico' }),
    ).toBeVisible();
    await expect(page.getByText('0 de 1 metas concluídas (0%)')).toBeVisible();

    // Renomear meta
    await page.getByRole('button', { name: /Editar Concluir módulo de SQL básico/ }).click();
    await page.getByLabel('Editar título da meta').fill('Concluir módulo de SQL intermediário');
    await page.getByRole('button', { name: 'Salvar edição' }).click();
    await expect(
      page.locator('.lista-metas strong', { hasText: 'Concluir módulo de SQL intermediário' }),
    ).toBeVisible();

    // Concluir meta -> progresso 100%
    await page.getByRole('button', { name: /Concluir Concluir módulo de SQL intermediário/ }).click();
    await expect(page.getByText('Meta concluída.')).toBeVisible();
    await expect(page.getByText('1 de 1 metas concluídas (100%)')).toBeVisible();

    // Persistência após F5
    await page.reload();
    await expect(page.getByText('1 de 1 metas concluídas (100%)')).toBeVisible();
    await expect(
      page.locator('.lista-metas strong', { hasText: 'Concluir módulo de SQL intermediário' }),
    ).toBeVisible();

    // Persistência após logout e novo login + reflexão na visão geral
    await page.getByRole('button', { name: 'Sair' }).click();
    await entrarPelaInterface(contaAutenticada);
    await page.goto('/metas');
    await expect(page.getByText('1 de 1 metas concluídas (100%)')).toBeVisible();
  });

  test('metas geradas a partir do plano aparecem com indicador "Do plano" e podem ser concluídas', async ({
    page,
    request,
    contaAutenticada,
  }) => {
    await configurarPerfilViaApi(request, contaAutenticada.tokenApi, {
      desiredCareerAreaId: 1,
      desiredProfessionId: 1,
      weeklyLearningHours: 4,
    });
    const ger = await request.post('/api/v1/plans', {
      headers: { Authorization: `Bearer ${contaAutenticada.tokenApi}` },
      data: {},
    });
    expect(ger.status()).toBe(200);

    await page.goto('/metas');
    await expect(page.getByText('Do plano').first()).toBeVisible();
    await expect(page.getByText(/0 de 5 metas concluídas \(0%\)/)).toBeVisible();

    await page.getByRole('button', { name: /^Concluir / }).first().click();
    await expect(page.getByText(/1 de 5 metas concluídas \(20%\)/)).toBeVisible();
  });
});
