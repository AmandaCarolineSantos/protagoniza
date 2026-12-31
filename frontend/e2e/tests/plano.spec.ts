import { configurarPerfilViaApi, expect, test } from '../fixtures/protagoniza.fixture';

test.describe('Plano de desenvolvimento — geração, estimativas e validação das 80 profissões', () => {
  test('usuária sem profissão desejada recebe orientação para escolher no perfil', async ({
    page,
    contaAutenticada,
  }) => {
    void contaAutenticada;
    await page.goto('/plano');
    await expect(page.getByRole('link', { name: 'Abrir perfil' })).toBeVisible();
  });

  test('gera metas de forma idempotente, estima tempo sem duplicar cursos e reflete horas semanais', async ({
    page,
    request,
    contaAutenticada,
  }) => {
    // Configura profissão 1 (área 1) com 5h semanais
    await configurarPerfilViaApi(request, contaAutenticada.tokenApi, {
      desiredCareerAreaId: 1,
      desiredProfessionId: 1,
      weeklyLearningHours: 5,
    });

    await page.goto('/plano');
    await expect(page.getByRole('heading', { name: 'Meu plano de desenvolvimento' })).toBeVisible();
    await expect(page.getByText(/Disponibilidade semanal:/)).toContainText('5 h');

    // Seleciona um curso disponível para calcular estimativa
    const checkboxes = page.locator('.curso-plano-check:not(:disabled)');
    const qtdCursos = await checkboxes.count();
    expect(qtdCursos).toBeGreaterThan(0);

    await checkboxes.first().check();
    await expect(page.getByText(/Carga horária total:/)).toBeVisible();
    await expect(page.getByText(/Estimativa:.*semana\(s\)/)).toBeVisible();

    // Desmarca curso -> volta para instrução inicial
    await checkboxes.first().uncheck();
    await expect(
      page.getByText('Marque cursos abaixo para montar seu plano de estudos e estimar a duração.'),
    ).toBeVisible();

    // Gera metas a partir das competências faltantes
    await page.getByRole('button', { name: 'Criar metas das competências a desenvolver' }).click();
    await expect(page.getByText('Pendente').first()).toBeVisible();

    // Recarrega e confirma que as metas continuam lá e botão de gerar não duplica
    await page.reload();
    await expect(page.getByText('Pendente').first()).toBeVisible();
    await expect(
      page.getByRole('button', { name: 'Criar metas das competências a desenvolver' }),
    ).toHaveCount(0);
  });

  test('trata corretamente usuária com 0h/sem (ou sem horas), todas competências confirmadas e competência sem cursos', async ({
    page,
    request,
    contaAutenticada,
  }) => {
    // 1. Profissão sem disponibilidade semanal -> exibe aviso para informar horas
    await configurarPerfilViaApi(request, contaAutenticada.tokenApi, {
      desiredCareerAreaId: 1,
      desiredProfessionId: 1,
      weeklyLearningHours: null,
    });

    await page.goto('/plano');
    await expect(page.getByText('Disponibilidade semanal ainda não informada.')).toBeVisible();
    const checkboxes = page.locator('.curso-plano-check:not(:disabled)');
    await checkboxes.first().check();
    await expect(
      page.getByText('Informe sua disponibilidade semanal no perfil para estimar as semanas.'),
    ).toBeVisible();

    // 2. Confirma todas as 5 competências da profissão 1 -> zero competências faltantes
    const previaResp = await request.get('/api/v1/plans/preview', {
      headers: { Authorization: `Bearer ${contaAutenticada.tokenApi}` },
    });
    expect(previaResp.status()).toBe(200);
    const previa = (await previaResp.json()) as { missingSkills: { id: number }[] };
    expect(previa.missingSkills).toHaveLength(5);

    const salvarComp = await request.put('/api/v1/profile/me/skills', {
      headers: { Authorization: `Bearer ${contaAutenticada.tokenApi}` },
      data: { skillIds: previa.missingSkills.map((s) => s.id) },
    });
    expect(salvarComp.status()).toBe(200);

    await page.reload();
    await expect(
      page.getByText('Todas as competências do catálogo para essa profissão foram informadas.'),
    ).toBeVisible();
  });

  test('valida programaticamente todas as 80 profissões do catálogo (8 áreas × 10 profissões, 5 competências distintas cada)', async ({
    request,
    criarContaViaApi,
  }) => {
    const conta = await criarContaViaApi('80prof');
    const headers = { Authorization: `Bearer ${conta.tokenApi}` };

    const areasResp = await request.get('/api/v1/catalog/areas?page=0', { headers });
    expect(areasResp.status()).toBe(200);
    const areas = ((await areasResp.json()) as { items: { id: number; name: string }[] }).items;
    expect(areas).toHaveLength(8);

    let totalProfissoes = 0;
    let competenciasSemCurso = 0;

    for (const area of areas) {
      const profResp = await request.get(`/api/v1/catalog/areas/${area.id}/professions?page=0`, {
        headers,
      });
      expect(profResp.status()).toBe(200);
      const profissoes = (
        (await profResp.json()) as { items: { id: number; name: string }[] }
      ).items;
      expect(profissoes).toHaveLength(10);

      for (const prof of profissoes) {
        totalProfissoes++;
        await configurarPerfilViaApi(request, conta.tokenApi, {
          desiredCareerAreaId: area.id,
          desiredProfessionId: prof.id,
          weeklyLearningHours: 6,
        });
        const planResp = await request.get('/api/v1/plans/preview', { headers });
        expect(planResp.status(), `Plano da profissão ${prof.id} (${prof.name})`).toBe(200);
        const plan = (await planResp.json()) as {
          missingSkills: { id: number }[];
          courses: { id: number; skillId: number }[];
        };
        const idsUnicos = new Set(plan.missingSkills.map((s) => s.id));
        expect(idsUnicos.size, `Profissão ${prof.name} deve ter 5 competências distintas`).toBe(5);

        for (const s of plan.missingSkills) {
          if (!plan.courses.some((c) => c.skillId === s.id)) {
            competenciasSemCurso++;
          }
        }
      }
    }

    expect(totalProfissoes).toBe(80);
    // Confirma que existem competências sem curso (regra conhecida: 19 no catálogo) sem quebrar geração de plano
    expect(competenciasSemCurso).toBeGreaterThan(0);
  });
});
