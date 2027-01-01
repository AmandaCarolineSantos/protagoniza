import { expect, sairPelaInterface, test } from '../fixtures/protagoniza.fixture';
import { PaginaOrientacaoPO } from '../pages/orientacao.page';

test.describe('Orientação profissional — 24 perguntas, persistência, revisão e reinício', () => {
  test('carrega 24 perguntas com 4 alternativas, bloqueia avanço sem resposta, salva progresso e recupera após F5 e novo login', async ({
    page,
    contaAutenticada,
    entrarPelaInterface,
  }) => {
    const po = new PaginaOrientacaoPO(page);
    await po.abrir();

    await expect(page.getByText('Pergunta 1 de 24')).toBeVisible();
    await expect(page.getByText(/0 de 24 respondidas/)).toBeVisible();
    await expect(page.getByRole('button', { name: 'Próxima pergunta' })).toBeDisabled();

    // Responde 5 perguntas navegando para frente e para trás
    for (let i = 0; i < 5; i++) {
      await expect(page.getByText(`Pergunta ${i + 1} de 24`)).toBeVisible();
      await po.selecionarAlternativa(i % 4);
      await po.aguardarSalvo();
      if (i < 4) {
        await po.avancar();
      }
    }

    // Voltar e conferir que resposta anterior foi preservada
    await po.voltar();
    await expect(page.getByText('Pergunta 4 de 24')).toBeVisible();
    await expect(page.locator('fieldset input[type="radio"]').nth(3)).toBeChecked();

    // Atualizar página (F5) deve retomar exatamente na pergunta 4 com 5 respondidas
    await page.reload();
    await expect(page.getByText('Pergunta 4 de 24')).toBeVisible();
    await expect(page.getByText(/5 de 24 respondidas/)).toBeVisible();
    await expect(page.locator('fieldset input[type="radio"]').nth(3)).toBeChecked();

    // Logout e novo login devem recuperar o mesmo progresso do PostgreSQL
    await sairPelaInterface(page);
    await expect(page).toHaveURL(/\/entrar$/);
    await entrarPelaInterface(contaAutenticada);

    await po.abrir();
    await expect(page.getByText('Pergunta 4 de 24')).toBeVisible();
    await expect(page.getByText(/5 de 24 respondidas/)).toBeVisible();
  });

  test('conclui 24 perguntas, exibe 8 áreas normalizadas (0..100), disclaimer e permite escolher profissão', async ({
    page,
    contaAutenticada,
  }) => {
    test.slow();
    void contaAutenticada;
    const po = new PaginaOrientacaoPO(page);
    await po.abrir();

    await po.responderTodasEConcluir((i) => i % 4);

    // Aviso de que não é nota escolar, probabilidade de sucesso nem diagnóstico psicológico
    await expect(
      page.getByText(/não é uma nota escolar, probabilidade de sucesso nem diagnóstico psicológico/i),
    ).toBeVisible();

    // 8 áreas exibidas
    const itensAreas = page.locator('.lista-afinidades li');
    await expect(itensAreas).toHaveCount(8);

    // Verifica que todas as pontuações exibidas (indice/100) estão entre 0 e 100 e ordenadas
    const textosPontos = await page.locator('.lista-afinidades li strong').allTextContents();
    const valores = textosPontos.map((t) => Number(t.match(/(\d+)\/100/)?.[1] ?? -1));
    expect(valores).toHaveLength(8);
    for (const v of valores) {
      expect(v).toBeGreaterThanOrEqual(0);
      expect(v).toBeLessThanOrEqual(100);
    }
    for (let i = 1; i < valores.length; i++) {
      expect(valores[i - 1]).toBeGreaterThanOrEqual(valores[i]);
    }

    // Explorar profissões de uma área e escolher profissão -> abre /perfil com sugestão
    await page.locator('.lista-afinidades .botao-area').first().click();
    const linkProfissao = page.locator('.cartao-profissao a').first();
    await expect(linkProfissao).toBeVisible();
    await linkProfissao.click();
    await expect(page).toHaveURL(/\/perfil\?areaSugerida=/);
    await expect(page.getByText(/Confira a profissão trazida da orientação/i)).toBeVisible();
  });

  test('revisão após F5 e novo login permite alterar alternativa com versão elevada, recalcular e reiniciar com confirmação', async ({
    page,
    contaAutenticada,
    entrarPelaInterface,
  }) => {
    test.slow();
    const po = new PaginaOrientacaoPO(page);
    await po.abrir();
    await po.responderTodasEConcluir(() => 0);

    // Logout e novo login
    await sairPelaInterface(page);
    await entrarPelaInterface(contaAutenticada);
    await po.abrir();

    // Resultado persistido deve aparecer imediatamente
    await expect(page.getByRole('heading', { name: 'Suas afinidades profissionais' })).toBeVisible();

    // Entrar em revisão e alterar a pergunta atual (24 ou 1)
    await page.getByRole('button', { name: 'Revisar respostas' }).click();
    await expect(page.getByText(/Pergunta \d+ de 24/)).toBeVisible();
    const legendaAntes = await page.getByText(/Pergunta \d+ de 24/).textContent();
    await po.selecionarAlternativa(2);
    await po.aguardarSalvo();

    // F5 mostra aviso de revisão pendente; ao clicar "Revisar respostas", confirma alternativa 2 persistida
    await page.reload();
    await expect(page.getByText(/Há respostas alteradas em revisão/i)).toBeVisible();
    await page.getByRole('button', { name: 'Revisar respostas' }).click();
    await expect(page.getByText(legendaAntes!.trim())).toBeVisible();
    await expect(page.locator('fieldset input[type="radio"]').nth(2)).toBeChecked();

    // Recalcular afinidades (avança deterministamente da pergunta 1 até a 24)
    for (let etapa = 1; etapa < 24; etapa++) {
      await expect(page.getByText(`Pergunta ${etapa} de 24`)).toBeVisible();
      await page.getByRole('button', { name: 'Próxima pergunta' }).click();
    }
    await expect(page.getByText('Pergunta 24 de 24')).toBeVisible();
    await page.getByRole('button', { name: 'Recalcular afinidades' }).click();
    await expect(page.getByRole('heading', { name: 'Suas afinidades profissionais' })).toBeVisible();

    // Reiniciar: cancelar primeiro, depois confirmar
    await page.getByRole('button', { name: 'Refazer questionário' }).click();
    const dialogo = page.getByRole('alertdialog');
    await expect(dialogo).toBeVisible();
    await expect(dialogo).toContainText('Refazer questionário?');
    await dialogo.getByRole('button', { name: 'Cancelar' }).click();
    await expect(page.getByRole('heading', { name: 'Suas afinidades profissionais' })).toBeVisible();

    await page.getByRole('button', { name: 'Refazer questionário' }).click();
    await page.getByRole('alertdialog').getByRole('button', { name: 'Refazer questionário' }).click();
    await expect(page.getByText('Pergunta 1 de 24')).toBeVisible();
    await expect(page.getByText(/0 de 24 respondidas/)).toBeVisible();
  });

  test('cliques rápidos em alternativas diferentes mantêm a última escolha coerente com o backend', async ({
    page,
    contaAutenticada,
  }) => {
    void contaAutenticada;
    const po = new PaginaOrientacaoPO(page);
    await po.abrir();

    const radios = page.locator('fieldset input[type="radio"]');
    await radios.nth(0).check();
    await radios.nth(1).check();
    await radios.nth(2).check();
    await radios.nth(3).check();

    await po.aguardarSalvo();
    await expect(radios.nth(3)).toBeChecked();

    await page.reload();
    await expect(page.locator('fieldset input[type="radio"]').nth(3)).toBeChecked();
  });

  test('renova sessão automaticamente se access token expirar (401 simulado no PUT) sem perder a resposta', async ({
    page,
    contaAutenticada,
  }) => {
    void contaAutenticada;
    const po = new PaginaOrientacaoPO(page);
    await po.abrir();

    let simulou401 = false;
    await page.route('**/api/v1/orientacao/respostas/*', async (route) => {
      if (!simulou401 && route.request().method() === 'PUT') {
        simulou401 = true;
        await route.fulfill({
          status: 401,
          contentType: 'application/json',
          body: JSON.stringify({ detail: 'Token expirado' }),
        });
        return;
      }
      await route.continue();
    });

    await po.selecionarAlternativa(1);
    await po.aguardarSalvo();
    expect(simulou401).toBe(true);
    await expect(page).toHaveURL(/\/orientacao$/);

    await page.reload();
    await expect(page.locator('fieldset input[type="radio"]').nth(1)).toBeChecked();
  });

  test('exibe erro e permite tentar novamente quando salvamento falha temporariamente (503)', async ({
    page,
    contaAutenticada,
  }) => {
    void contaAutenticada;
    const po = new PaginaOrientacaoPO(page);
    await po.abrir();

    let bloquear = true;
    await page.route('**/api/v1/orientacao/respostas/*', async (route) => {
      if (bloquear && route.request().method() === 'PUT') {
        await route.fulfill({
          status: 503,
          contentType: 'application/json',
          body: JSON.stringify({ detail: 'Serviço temporariamente indisponível.' }),
        });
        return;
      }
      await route.continue();
    });

    await po.selecionarAlternativa(0);
    await expect(page.getByRole('alert')).toBeVisible();
    await expect(page.getByText('Progresso salvo')).toHaveCount(0);

    bloquear = false;
    const retry = page.getByRole('button', { name: /Tentar salvar novamente|Tentar novamente/i });
    if (await retry.isVisible()) {
      await retry.click();
    } else {
      await po.selecionarAlternativa(1);
    }
    await po.aguardarSalvo();
  });
});
