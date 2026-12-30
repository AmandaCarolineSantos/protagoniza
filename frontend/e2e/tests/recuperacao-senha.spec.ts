import { test, expect } from '../fixtures/protagoniza.fixture';
import { aguardarEmailRecuperacao } from '../helpers/dados-teste';

test.describe('Recuperação de senha via Mailpit', () => {
  test('envia link para conta existente, rejeita token inválido/reutilizado, troca senha e revoga sessões anteriores', async ({
    page,
    request,
    criarContaViaApi,
    errosPagina,
  }) => {
    void errosPagina;
    const conta = await criarContaViaApi('rec');

    // Conta inexistente recebe mensagem genérica.
    await page.goto('/recuperar-senha');
    await page.getByLabel('E-mail').fill('inexistente-rec@example.test');
    await page.getByRole('button', { name: /Enviar/i }).click();
    await expect(page.getByRole('status')).toContainText('Se houver uma conta');

    // Conta existente recebe e-mail real no Mailpit (recarrega formulário após estado enviado).
    await page.reload();
    await page.getByLabel('E-mail').fill(conta.email);
    await page.getByRole('button', { name: /Enviar/i }).click();
    await expect(page.getByRole('status')).toContainText('Se houver uma conta');

    const emailRecebido = await aguardarEmailRecuperacao(conta.email);
    expect(emailRecebido.token.length).toBe(43);

    // Abre o link real e valida limites de senha (11 e 129) e divergência de confirmação.
    await page.goto(emailRecebido.link);
    await expect(page.getByText('Use entre 12 e 128 caracteres.')).toBeVisible();
    for (const invalida of ['a'.repeat(11), 'b'.repeat(129)]) {
      await page.getByLabel('Nova senha', { exact: true }).fill(invalida);
      await page.getByLabel('Confirme a nova senha').fill(invalida);
      await page.getByRole('button', { name: /Redefinir|Salvar/i }).click();
      await expect(page.getByRole('alert')).toContainText('Use entre 12 e 128 caracteres.');
    }

    const novaSenha = 'Senha12Reset';
    await page.getByLabel('Nova senha', { exact: true }).fill(novaSenha);
    await page.getByLabel('Confirme a nova senha').fill('outra senha diferente');
    await page.getByRole('button', { name: /Redefinir|Salvar/i }).click();
    await expect(page.getByRole('alert')).toContainText('precisam ser iguais');

    // Confirmação válida.
    await page.getByLabel('Confirme a nova senha').fill(novaSenha);
    await page.getByRole('button', { name: /Redefinir|Salvar/i }).click();
    await expect(page.getByRole('status')).toContainText('Senha alterada');

    // Reutilização do mesmo token falha (400).
    const reuso = await request.post('/api/v1/auth/password-reset/confirm', {
      data: { token: emailRecebido.token, password: 'terceira senha segura e2e' },
    });
    expect(reuso.status()).toBe(400);

    // Token inválido falha (400).
    const invalido = await request.post('/api/v1/auth/password-reset/confirm', {
      data: { token: 'x'.repeat(43), password: 'terceira senha segura e2e' },
    });
    expect(invalido.status()).toBe(400);

    // Token JWT anterior foi revogado pela mudança de password_version.
    const acessoAntigo = await request.get('/api/v1/profile/me', {
      headers: { Authorization: `Bearer ${conta.tokenApi}` },
    });
    expect(acessoAntigo.status()).toBe(401);

    // Login com senha antiga falha; login com nova senha funciona.
    await page.goto('/entrar');
    await page.getByLabel('E-mail').fill(conta.email);
    await page.getByLabel('Senha', { exact: true }).fill(conta.senha);
    await page.getByRole('button', { name: 'Entrar' }).click();
    await expect(page.getByRole('alert')).toContainText('Credenciais inválidas');

    await page.getByLabel('Senha', { exact: true }).fill(novaSenha);
    await page.getByRole('button', { name: 'Entrar' }).click();
    await expect(page).toHaveURL('/visao-geral');
  });
});
