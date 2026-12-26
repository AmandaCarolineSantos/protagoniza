import { expect, test } from '../fixtures/protagoniza.fixture';

test.describe('Segurança — isolamento entre contas, IDOR e revogação de tokens', () => {
  test('impede acesso cruzado (IDOR) a metas e experiências de outra usuária', async ({
    request,
    criarContaViaApi,
  }) => {
    const contaA = await criarContaViaApi('idor-a');
    const contaB = await criarContaViaApi('idor-b');

    const hdrA = { Authorization: `Bearer ${contaA.tokenApi}` };
    const hdrB = { Authorization: `Bearer ${contaB.tokenApi}` };

    // Conta A cria meta e experiência
    const metaResp = await request.post('/api/v1/goals', {
      headers: hdrA,
      data: { title: 'Meta privada da Conta A' },
    });
    expect(metaResp.status()).toBe(201);
    const metaA = (await metaResp.json()) as { id: number };

    const expResp = await request.post('/api/v1/profile/me/experiences', {
      headers: hdrA,
      data: {
        role: 'Analista Privada A',
        organization: 'Org A',
        startedOn: '2022-01-01',
        endedOn: null,
        description: 'Privado',
      },
    });
    expect(expResp.status()).toBe(201);
    const expA = (await expResp.json()) as { id: number };

    // Conta B não enxerga nem consegue modificar/excluir recursos da Conta A
    const listarMetasB = await request.get('/api/v1/goals?page=0', { headers: hdrB });
    expect(((await listarMetasB.json()) as { items: unknown[] }).items).toHaveLength(0);

    const renomearB = await request.patch(`/api/v1/goals/${metaA.id}`, {
      headers: hdrB,
      data: { title: 'Tentativa IDOR' },
    });
    expect([403, 404]).toContain(renomearB.status());

    const concluirB = await request.post(`/api/v1/goals/${metaA.id}/completion`, { headers: hdrB });
    expect([403, 404]).toContain(concluirB.status());

    const alterarExpB = await request.put(`/api/v1/profile/me/experiences/${expA.id}`, {
      headers: hdrB,
      data: {
        role: 'Tentativa IDOR',
        organization: 'Org B',
        startedOn: '2022-01-01',
        endedOn: null,
        description: null,
      },
    });
    expect([403, 404]).toContain(alterarExpB.status());
  });

  test('logout revoga o access token imediatamente no backend', async ({
    request,
    criarContaViaApi,
  }) => {
    const conta = await criarContaViaApi('revog');
    const headers = { Authorization: `Bearer ${conta.tokenApi}` };

    expect((await request.get('/api/v1/profile/me', { headers })).status()).toBe(200);
    expect((await request.post('/api/v1/account/logout', { headers })).status()).toBe(204);
    expect((await request.get('/api/v1/profile/me', { headers })).status()).toBe(401);
  });

  test('URLs da aplicação nunca expõem senha ou access token na barra de endereços', async ({
    page,
    contaAutenticada,
  }) => {
    for (const rota of ['/visao-geral', '/perfil', '/orientacao', '/plano', '/cursos', '/metas']) {
      await page.goto(rota);
      const urlAtual = page.url();
      expect(urlAtual).not.toContain(contaAutenticada.senha);
      expect(urlAtual).not.toContain(contaAutenticada.tokenApi);
      expect(urlAtual).not.toMatch(/access_token=|password=|token=/i);
    }
  });
});
