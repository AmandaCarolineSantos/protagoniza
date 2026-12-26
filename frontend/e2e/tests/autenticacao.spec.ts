import { test, expect } from '../fixtures/protagoniza.fixture';
import { criarCredenciais } from '../helpers/dados-teste';

test.describe('Cadastro e autenticação', () => {
  test('valida campos obrigatórios, senha curta, cadastro válido, duplicado genérico e normalização de e-mail', async ({
    page,
    errosPagina,
  }) => {
    void errosPagina;
    const cred = criarCredenciais('cad');

    await page.goto('/cadastro');
    // Submissão com campos vazios / inválidos.
    await page.getByLabel('Nome').fill('Maria Ágatha Ção');
    await page.getByLabel('E-mail').fill('invalido');
    await page.getByLabel('Senha', { exact: true }).fill('curta');
    await page.getByRole('button', { name: 'Cadastrar' }).click();
    await expect(page.getByText('Informe um e-mail válido.')).toBeVisible();

    // Cadastro válido com espaços e maiúsculas no e-mail + acentos no nome.
    await page.getByLabel('E-mail').fill(`  ${cred.email.toUpperCase()}  `);
    await page.getByLabel('Senha', { exact: true }).fill(cred.senha);
    await page.getByRole('button', { name: 'Cadastrar' }).click();
    await expect(page).toHaveURL('/entrar');
    await expect(page.getByText(/Se o e-mail estiver disponível/)).toBeVisible();

    // Cadastro duplicado retorna a mesma mensagem genérica (privacidade).
    await page.goto('/cadastro');
    await page.getByLabel('Nome').fill('Outro Nome');
    await page.getByLabel('E-mail').fill(cred.email);
    await page.getByLabel('Senha', { exact: true }).fill('outra senha valida de teste');
    await page.getByRole('button', { name: 'Cadastrar' }).click();
    await expect(page).toHaveURL('/entrar');
    await expect(page.getByText(/Se o e-mail estiver disponível/)).toBeVisible();

    // Login com senha incorreta e conta inexistente exibem resposta genérica.
    await page.getByLabel('E-mail').fill(cred.email);
    await page.getByLabel('Senha', { exact: true }).fill('senha-errada-qualquer');
    await page.getByRole('button', { name: 'Entrar' }).click();
    await expect(page.getByRole('alert')).toContainText('Credenciais inválidas');

    await page.getByLabel('E-mail').fill('nao-existe-e2e@example.test');
    await page.getByLabel('Senha', { exact: true }).fill('senha-errada-qualquer');
    await page.getByRole('button', { name: 'Entrar' }).click();
    await expect(page.getByRole('alert')).toContainText('Credenciais inválidas');

    // Login válido com normalização de e-mail + logout.
    await page.getByLabel('E-mail').fill(cred.email.toUpperCase());
    await page.getByLabel('Senha', { exact: true }).fill(cred.senha);
    await page.getByRole('button', { name: 'Entrar' }).click();
    await expect(page).toHaveURL('/visao-geral');
    await expect(page.getByRole('heading', { level: 1 })).toContainText('Maria Ágatha Ção');

    await page.getByRole('button', { name: 'Sair' }).click();
    await expect(page).toHaveURL('/entrar');
  });

  test('redireciona rota protegida sem sessão e retorna à rota original após login', async ({
    page,
    criarContaViaApi,
    errosPagina,
  }) => {
    void errosPagina;
    const conta = await criarContaViaApi('retorno');

    await page.goto('/metas');
    await expect(page).toHaveURL(/\/entrar\?retorno=%2Fmetas/);

    await page.getByLabel('E-mail').fill(conta.email);
    await page.getByLabel('Senha', { exact: true }).fill(conta.senha);
    await page.getByRole('button', { name: 'Entrar' }).click();
    await expect(page).toHaveURL('/metas');
    await expect(page.getByRole('heading', { name: 'Minhas metas', exact: true })).toBeVisible();
  });
});
