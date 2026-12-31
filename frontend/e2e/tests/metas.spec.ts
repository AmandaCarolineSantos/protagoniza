import {
  configurarPerfilViaApi,
  expect,
  sairPelaInterface,
  test,
  verificarSemRolagemHorizontal,
} from '../fixtures/protagoniza.fixture';

test.describe('Metas e progresso — criação, separação, filtros, confirmação e persistência', () => {
  test('estado vazio, criação, cancelamento, validação, limite 255, edição, conclusão com confirmação e persistência (F5 + relogin)', async ({
    page,
    contaAutenticada,
    entrarPelaInterface,
  }) => {
    await page.goto('/metas');
    await expect(page.getByRole('heading', { name: 'Minhas metas', exact: true })).toBeVisible();
    await expect(page.locator('.progresso-percentual')).toHaveText('0%');
    await expect(page.getByText(/Comece criando uma meta pessoal/i)).toBeVisible();
    // Exemplos ilustrativos exibidos sem terem sido cadastrados
    await expect(page.getByText('Atualizar meu currículo')).toBeVisible();

    // Abre "+ Nova meta" e cancela
    await page.getByRole('button', { name: /Nova meta/i }).click();
    await expect(page.getByLabel('Título da meta')).toBeFocused();
    await page.getByRole('button', { name: 'Cancelar' }).click();
    await expect(page.getByLabel('Título da meta')).toHaveCount(0);

    // Validação de título vazio
    await page.getByRole('button', { name: /Nova meta/i }).click();
    await page.getByLabel('Título da meta').fill('   ');
    await page.getByRole('button', { name: 'Salvar meta' }).click();
    await expect(page.getByRole('alert')).toContainText('Informe o título da meta.');

    // Respeito ao limite de 255 caracteres (atributo maxlength)
    const textoLongo = 'A'.repeat(270);
    await page.getByLabel('Título da meta').fill(textoLongo);
    await expect(page.getByLabel('Título da meta')).toHaveValue('A'.repeat(255));
    await expect(page.getByText('255/255')).toBeVisible();

    // Criar meta pessoal válida
    await page.getByLabel('Título da meta').fill('Concluir módulo de SQL básico');
    await page.getByRole('button', { name: 'Salvar meta' }).click();
    await expect(page.getByText('Meta salva com sucesso.')).toBeVisible();
    await expect(
      page.locator('[aria-label="Lista de metas pessoais"] .card-meta-titulo', {
        hasText: 'Concluir módulo de SQL básico',
      }),
    ).toBeVisible();

    // Editar e cancelar edição
    await page.getByRole('button', { name: /Editar Concluir módulo de SQL básico/ }).click();
    await page.getByLabel('Título da meta').fill('Alteração cancelada');
    await page.getByRole('button', { name: 'Cancelar' }).click();
    await expect(
      page.locator('[aria-label="Lista de metas pessoais"] .card-meta-titulo', {
        hasText: 'Concluir módulo de SQL básico',
      }),
    ).toBeVisible();

    // Editar e salvar edição
    await page.getByRole('button', { name: /Editar Concluir módulo de SQL básico/ }).click();
    await page.getByLabel('Título da meta').fill('Concluir módulo de SQL intermediário');
    await page.getByRole('button', { name: 'Salvar meta' }).click();
    await expect(page.getByText('Meta atualizada com sucesso.')).toBeVisible();
    await expect(
      page.locator('[aria-label="Lista de metas pessoais"] .card-meta-titulo', {
        hasText: 'Concluir módulo de SQL intermediário',
      }),
    ).toBeVisible();

    // Solicitar conclusão e cancelar confirmação
    await page
      .getByRole('button', { name: /Marcar como concluída Concluir módulo de SQL intermediário/ })
      .click();
    await expect(
      page.getByText(
        'Deseja marcar esta meta como concluída? Caso marque por engano, você poderá reabri-la a qualquer momento.',
      ),
    ).toBeVisible();
    await page.getByRole('button', { name: 'Cancelar' }).click();
    await expect(page.locator('.progresso-percentual')).toHaveText('0%');

    // Confirmar conclusão -> 100%
    await page
      .getByRole('button', { name: /Marcar como concluída Concluir módulo de SQL intermediário/ })
      .click();
    await page.getByRole('button', { name: 'Confirmar conclusão' }).click();
    await expect(page.getByText('Meta marcada como concluída.')).toBeVisible();
    await expect(page.locator('.progresso-percentual')).toHaveText('100%');
    await expect(page.getByText(/Parabéns!/i)).toBeVisible();

    // Persistência após F5
    await page.reload();
    await expect(page.locator('.progresso-percentual')).toHaveText('100%');
    await expect(
      page.locator('[aria-label="Lista de metas pessoais"] .card-meta-titulo', {
        hasText: 'Concluir módulo de SQL intermediário',
      }),
    ).toBeVisible();

    // Persistência após logout/login + consistência na visão geral
    await sairPelaInterface(page);
    await entrarPelaInterface(contaAutenticada);
    await expect(page.getByText(/1 de 1 metas concluídas/)).toBeVisible();
    await expect(page.getByText('100%')).toBeVisible();
  });

  test('separa metas do plano e pessoais, não permite editar metas do plano, valida atalho e consistência com /plano e /visao-geral', async ({
    page,
    request,
    contaAutenticada,
  }) => {
    await configurarPerfilViaApi(request, contaAutenticada.tokenApi, {
      desiredCareerAreaId: 1,
      desiredProfessionId: 1,
      weeklyLearningHours: 4,
    });

    // Gera metas do plano (5 metas) e garante idempotência (2ª chamada não duplica)
    const g1 = await request.post('/api/v1/plans', {
      headers: { Authorization: `Bearer ${contaAutenticada.tokenApi}` },
      data: {},
    });
    expect(g1.status()).toBe(200);
    const g2 = await request.post('/api/v1/plans', {
      headers: { Authorization: `Bearer ${contaAutenticada.tokenApi}` },
      data: {},
    });
    expect(g2.status()).toBe(200);

    // Cria 1 meta pessoal
    const mp = await request.post('/api/v1/goals', {
      headers: { Authorization: `Bearer ${contaAutenticada.tokenApi}` },
      data: { title: 'Organizar meu LinkedIn' },
    });
    expect(mp.status()).toBe(201);

    await page.goto('/metas');
    const listaPlano = page.locator('[aria-label="Lista de metas do plano de desenvolvimento"]');
    const listaPessoais = page.locator('[aria-label="Lista de metas pessoais"]');

    await expect(listaPlano.locator('.card-meta')).toHaveCount(5);
    await expect(listaPessoais.locator('.card-meta')).toHaveCount(1);
    await expect(listaPlano.getByRole('button', { name: /Editar/ })).toHaveCount(0);

    // Concluir 1 meta do plano -> 1 de 6 = 17%
    await listaPlano.getByRole('button', { name: /Marcar como concluída/ }).first().click();
    await page.getByRole('button', { name: 'Confirmar conclusão' }).click();
    await expect(page.locator('.progresso-percentual')).toHaveText('17%');
    await expect(page.getByText(/Você concluiu 1 de 6 metas/i)).toBeVisible();

    // Filtros: Pendentes (5), Concluídas (1), Todas (6)
    await page.getByRole('button', { name: /Pendentes \(5\)/ }).click();
    await expect(listaPlano.locator('.card-meta')).toHaveCount(4);
    await expect(listaPessoais.locator('.card-meta')).toHaveCount(1);

    await page.getByRole('button', { name: /Concluídas \(1\)/ }).click();
    await expect(listaPlano.locator('.card-meta')).toHaveCount(1);
    await expect(page.getByText('Nenhuma meta pessoal encontrada para o filtro selecionado.')).toBeVisible();

    await page.getByRole('button', { name: /Todas \(6\)/ }).click();
    await expect(listaPlano.locator('.card-meta')).toHaveCount(5);

    // Atalho "Consultar meu plano" abre /plano e seleciona curso sem concluir meta automaticamente
    await page.getByRole('link', { name: /Consultar meu plano/i }).first().click();
    await expect(page).toHaveURL(/\/plano$/);
    const checkCurso = page.locator('.curso-plano-check:not(:disabled)').first();
    if (await checkCurso.isVisible()) {
      await checkCurso.check();
      await expect(page.getByText(/Carga horária total:/)).toBeVisible();
    }
    // Progresso permanece 1 de 6 (selecionar curso não concluiu nenhuma meta)
    await page.goto('/visao-geral');
    await expect(page.getByText(/1 de 6 metas concluídas/)).toBeVisible();
  });

  test('ordenação, filtros e separação por origem funcionam corretamente com múltiplas páginas (> 20 metas)', async ({
    page,
    request,
    contaAutenticada,
  }) => {
    const headers = { Authorization: `Bearer ${contaAutenticada.tokenApi}` };
    // Cria 22 metas pessoais (2 páginas no backend: 20 + 2) e conclui a mais recente (página 0)
    let ultimoId = 0;
    for (let i = 1; i <= 22; i++) {
      const r = await request.post('/api/v1/goals', {
        headers,
        data: { title: `Meta paginada ${String(i).padStart(2, '0')}` },
      });
      expect(r.status()).toBe(201);
      ultimoId = ((await r.json()) as { id: number }).id;
    }
    const concl = await request.post(`/api/v1/goals/${ultimoId}/completion`, { headers });
    expect(concl.status()).toBe(200);

    await page.goto('/metas');
    await expect(page.getByRole('button', { name: /Todas \(22\)/ })).toBeVisible();
    await expect(page.getByRole('button', { name: /Pendentes \(21\)/ })).toBeVisible();
    await expect(page.getByRole('button', { name: /Concluídas \(1\)/ })).toBeVisible();

    // A primeira meta exibida na lista deve ser pendente (mesmo que a concluída tenha ID maior)
    const primeiroCard = page.locator('[aria-label="Lista de metas pessoais"] .card-meta').first();
    await expect(primeiroCard).toContainText('Pendente');

    // Filtro Concluídas exibe a meta concluída
    await page.getByRole('button', { name: /Concluídas \(1\)/ }).click();
    await expect(page.locator('[aria-label="Lista de metas pessoais"] .card-meta')).toHaveCount(1);
    await expect(page.locator('[aria-label="Lista de metas pessoais"] .card-meta').first()).toContainText(
      'Meta paginada 22',
    );
  });

  test('[MOCK] preserva texto do formulário em falha temporária 503 e recupera ao tentar novamente', async ({
    page,
    contaAutenticada,
  }) => {
    void contaAutenticada;
    await page.goto('/metas');
    await page.getByRole('button', { name: /Nova meta/i }).click();
    await page.getByLabel('Título da meta').fill('Meta preservada durante 503');

    let bloquear = true;
    await page.route('**/api/v1/goals', async (route) => {
      if (bloquear && route.request().method() === 'POST') {
        await route.fulfill({
          status: 503,
          contentType: 'application/json',
          body: JSON.stringify({ detail: 'Serviço temporariamente indisponível.' }),
        });
        return;
      }
      await route.continue();
    });

    await page.getByRole('button', { name: 'Salvar meta' }).click();
    await expect(page.getByRole('alert')).toContainText('Serviço temporariamente indisponível.');
    await expect(page.getByLabel('Título da meta')).toHaveValue('Meta preservada durante 503');

    bloquear = false;
    await page.getByRole('button', { name: 'Salvar meta' }).click();
    await expect(page.getByText('Meta salva com sucesso.')).toBeVisible();
  });

  test('formulário "+ Nova meta" abre/fecha sem rolagem horizontal no celular (360x800)', async ({
    page,
    contaAutenticada,
  }) => {
    void contaAutenticada;
    await page.setViewportSize({ width: 360, height: 800 });
    await page.goto('/metas');
    await verificarSemRolagemHorizontal(page);
    await page.getByRole('button', { name: /Nova meta/i }).click();
    await expect(page.getByLabel('Título da meta')).toBeVisible();
    await verificarSemRolagemHorizontal(page);
    await page.getByRole('button', { name: 'Cancelar' }).click();
    await expect(page.getByLabel('Título da meta')).toHaveCount(0);
  });
});
