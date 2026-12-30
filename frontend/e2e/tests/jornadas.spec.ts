import { expect, sairPelaInterface, test } from '../fixtures/protagoniza.fixture';
import { criarCredenciais, criarPdfValido } from '../helpers/dados-teste';
import { PaginaOrientacaoPO } from '../pages/orientacao.page';

test.describe('Jornadas completas de ponta a ponta (5 perfis)', () => {
  test('Jornada 1 — Primeiro emprego (sem profissão inicial -> orientação -> profissão -> plano -> metas -> cursos)', async ({
    page,
    errosPagina,
  }) => {
    void errosPagina;
    test.slow();
    const cred = criarCredenciais('j1-primeiro');

    // Cadastro pela interface (redireciona para /entrar com aviso genérico)
    await page.goto('/cadastro');
    await page.getByLabel('Nome').fill(cred.nome);
    await page.getByLabel('E-mail').fill(cred.email);
    await page.getByLabel('Senha', { exact: true }).fill(cred.senha);
    await page.getByRole('button', { name: 'Cadastrar' }).click();
    await expect(page).toHaveURL(/\/entrar$/);

    // Login com a conta recém-criada
    await page.getByLabel('E-mail').fill(cred.email);
    await page.getByLabel('Senha', { exact: true }).fill(cred.senha);
    await page.getByRole('button', { name: 'Entrar' }).click();
    await expect(page).toHaveURL(/\/visao-geral$/);

    // Perfil: primeiro emprego, sem afastamento preenchido, 6h/sem
    await page.goto('/perfil');
    await page.getByLabel(/Situação profissional/i).selectOption('FIRST_JOB');
    await page.getByLabel(/Horas disponíveis por semana/i).fill('6');
    await page.getByRole('button', { name: 'Salvar perfil' }).click();
    await expect(page.getByText('Perfil salvo.')).toBeVisible();

    // Orientação completa (24 perguntas) -> escolher 1ª profissão da 1ª área -> salvar no perfil
    const po = new PaginaOrientacaoPO(page);
    await po.abrir();
    await po.responderTodasEConcluir(() => 0);
    await page.locator('.lista-afinidades .botao-area').first().click();
    await page.locator('.cartao-profissao a').first().click();
    await expect(page).toHaveURL(/\/perfil\?areaSugerida=/);
    await page.getByRole('button', { name: 'Salvar perfil' }).click();
    await expect(page.getByText('Perfil salvo.')).toBeVisible();

    // Plano -> gerar metas
    await page.goto('/plano');
    await page.getByRole('button', { name: 'Criar metas das competências a desenvolver' }).click();
    await expect(page.getByText('Pendente').first()).toBeVisible();

    // Metas -> concluir 1 meta (com confirmação)
    await page.goto('/metas');
    await page.getByRole('button', { name: /Marcar como concluída/ }).first().click();
    await page.getByRole('button', { name: 'Confirmar conclusão' }).click();
    await expect(page.locator('.progresso-percentual')).toHaveText('20%');
    await expect(page.getByText(/Você concluiu 1 de 5 metas/i)).toBeVisible();

    // Cursos -> catálogo carregado
    await page.goto('/cursos');
    await expect(page.locator('app-cartao-curso').first()).toBeVisible();
  });

  test('Jornada 2 — Recolocação profissional (afastamento + experiência + PDF -> plano -> oportunidades)', async ({
    page,
    contaAutenticada,
  }) => {
    void contaAutenticada;

    await page.goto('/perfil');
    await page.getByLabel(/Situação profissional/i).selectOption('RETURNING_TO_WORK');
    await page.getByLabel(/Meses de afastamento/i).fill('18');
    await expect(page.getByLabel(/Área desejada/i).locator('option')).toHaveCount(9);
    await page.getByLabel(/Área desejada/i).selectOption({ index: 1 });
    await expect(page.getByLabel(/Profissão desejada/i).locator('option')).toHaveCount(11);
    await page.getByLabel(/Profissão desejada/i).selectOption({ index: 1 });
    await page.getByLabel(/Horas disponíveis por semana/i).fill('8');
    await page.getByRole('button', { name: 'Salvar perfil' }).click();
    await expect(page.getByText('Perfil salvo.')).toBeVisible();

    // Experiência anterior
    await page.goto('/perfil/experiencias');
    await page.getByLabel('Função ou atividade').fill('Assistente Administrativa');
    await page.getByLabel(/Organização/i).fill('Empresa Alpha');
    await page.getByLabel(/Data de início/i).fill('2020-02-01');
    await page.getByLabel(/Data de término/i).fill('2024-06-30');
    await page.getByRole('button', { name: /Adicionar experiência/i }).click();
    await expect(
      page.locator('.lista-simples strong', { hasText: 'Assistente Administrativa' }),
    ).toBeVisible();

    // Currículo PDF
    await page.goto('/perfil/competencias');
    await expect(page.getByRole('button', { name: 'Analisar PDF' })).toBeEnabled();
    await page.locator('#resume').setInputFiles({
      name: 'recolocacao.pdf',
      mimeType: 'application/pdf',
      buffer: criarPdfValido('Atuacao com Excel, Comunicacao e Gestao de projetos'),
    });
    await page.getByRole('button', { name: 'Analisar PDF' }).click();
    await expect(page.getByRole('heading', { name: 'Sugestões do currículo' })).toBeVisible();

    // Plano e Oportunidades
    await page.goto('/plano');
    await expect(page.getByRole('heading', { name: 'Meu plano de desenvolvimento' })).toBeVisible();

    await page.goto('/oportunidades');
    await expect(page.getByLabel('Profissão ou termo de pesquisa')).not.toHaveValue('');
    await expect(page.locator('.portais a[href]')).toHaveCount(3);
  });

  test('Jornada 3 — Transição de carreira (área anterior != área desejada -> plano e metas personalizadas)', async ({
    page,
    contaAutenticada,
  }) => {
    void contaAutenticada;

    await page.goto('/perfil');
    await page.getByLabel(/Situação profissional/i).selectOption('CAREER_TRANSITION');
    await expect(page.getByLabel(/Área anterior/i).locator('option')).toHaveCount(9);
    await page.getByLabel(/Área anterior/i).selectOption({ index: 2 });
    await page.getByLabel(/Área desejada/i).selectOption({ index: 1 });
    await expect(page.getByLabel(/Profissão desejada/i).locator('option')).toHaveCount(11);
    await page.getByLabel(/Profissão desejada/i).selectOption({ index: 2 });
    await page.getByLabel(/Horas disponíveis por semana/i).fill('10');
    await page.getByRole('button', { name: 'Salvar perfil' }).click();
    await expect(page.getByText('Perfil salvo.')).toBeVisible();

    await page.goto('/plano');
    await expect(page.getByRole('heading', { name: 'Meu plano de desenvolvimento' })).toBeVisible();
    await page.getByRole('button', { name: 'Criar metas das competências a desenvolver' }).click();
    await expect(page.getByText('Pendente').first()).toBeVisible();

    await page.goto('/metas');
    await page.getByRole('button', { name: /Nova meta/i }).click();
    await page.getByLabel('Título da meta').fill('Montar portfólio de transição');
    await page.getByRole('button', { name: 'Salvar meta' }).click();
    await expect(
      page.locator('[aria-label="Lista de metas pessoais"] .card-meta-titulo', {
        hasText: 'Montar portfólio de transição',
      }),
    ).toBeVisible();
  });

  test('Jornada 4 — Recuperação do questionário (parcial -> F5 -> logout -> login -> conclusão)', async ({
    page,
    contaAutenticada,
    entrarPelaInterface,
  }) => {
    const po = new PaginaOrientacaoPO(page);
    await po.abrir();

    for (let i = 0; i < 3; i++) {
      await po.selecionarAlternativa(1);
      await po.aguardarSalvo();
      await po.avancar();
    }
    await page.reload();
    await expect(page.getByText('Pergunta 4 de 24')).toBeVisible();

    await sairPelaInterface(page);
    await entrarPelaInterface(contaAutenticada);
    await po.abrir();
    await expect(page.getByText('Pergunta 4 de 24')).toBeVisible();
    await expect(page.getByText(/3 de 24 respondidas/)).toBeVisible();
  });

  test('Jornada 5 — Segurança e privacidade (aviso -> exclusão -> bloqueio de reentrada)', async ({
    page,
    contaAutenticada,
  }) => {
    await page.goto('/privacidade');
    await expect(page.locator('a[href="mailto:protagoniza.carreiras@gmail.com"]').first()).toBeVisible();

    await page.goto('/perfil/excluir-conta');
    await page.getByLabel('Confirme sua senha atual').fill(contaAutenticada.senha);
    await page.getByLabel('Confirmo que quero excluir minha conta permanentemente.').check();
    await page.getByRole('button', { name: 'Excluir conta permanentemente' }).click();
    await expect(page).toHaveURL(/\/$/);

    await page.goto('/entrar');
    await page.getByLabel('E-mail').fill(contaAutenticada.email);
    await page.getByLabel('Senha', { exact: true }).fill(contaAutenticada.senha);
    await page.getByRole('button', { name: 'Entrar' }).click();
    await expect(page.getByRole('alert')).toBeVisible();
  });
});
