import { test as base, expect, type APIRequestContext, type Page } from '@playwright/test';
import { criarCredenciais, type CredenciaisFicticias } from '../helpers/dados-teste';

export interface ContaE2E extends CredenciaisFicticias {
  tokenApi: string;
}

export interface FixturesProtagoniza {
  errosPagina: string[];
  criarContaViaApi: (prefixo?: string) => Promise<ContaE2E>;
  entrarPelaInterface: (credenciais: CredenciaisFicticias) => Promise<void>;
  contaAutenticada: ContaE2E;
}

export const test = base.extend<FixturesProtagoniza>({
  errosPagina: async ({ page }, use) => {
    const erros: string[] = [];
    page.on('pageerror', (err) => erros.push(`pageerror: ${err.message}`));
    await use(erros);
    expect(erros, 'Não devem ocorrer exceções JavaScript não tratadas').toEqual([]);
  },

  criarContaViaApi: async ({ request }, use) => {
    await use(async (prefixo = 'usr') => {
      const cred = criarCredenciais(prefixo);
      const reg = await request.post('/api/v1/auth/register', {
        data: { name: cred.nome, email: cred.email, password: cred.senha },
      });
      expect(reg.status()).toBe(202);
      const login = await request.post('/api/v1/auth/login', {
        data: { email: cred.email, password: cred.senha },
      });
      expect(login.status()).toBe(200);
      const corpo = (await login.json()) as { accessToken: string };
      return { ...cred, tokenApi: corpo.accessToken };
    });
  },

  entrarPelaInterface: async ({ page }, use) => {
    await use(async (cred: CredenciaisFicticias) => {
      await page.goto('/entrar');
      await page.getByLabel('E-mail').fill(cred.email);
      await page.getByLabel('Senha', { exact: true }).fill(cred.senha);
      await page.getByRole('button', { name: 'Entrar' }).click();
      await page.waitForURL(/\/visao-geral|\/orientacao|\/perfil|\/metas|\/plano|\/cursos|\/oportunidades/);
    });
  },

  contaAutenticada: async ({ page, criarContaViaApi, entrarPelaInterface, errosPagina }, use) => {
    void errosPagina;
    const conta = await criarContaViaApi('auth');
    await entrarPelaInterface(conta);
    await use(conta);
  },
});

export { expect };

export async function sairPelaInterface(page: Page): Promise<void> {
  const botaoSair = page.getByRole('button', { name: 'Sair' });
  if (!(await botaoSair.isVisible())) {
    const botaoMenu = page.getByRole('button', { name: 'Menu' });
    if (await botaoMenu.isVisible()) {
      await botaoMenu.click();
    }
  }
  await botaoSair.click();
}

export async function verificarSemRolagemHorizontal(page: Page): Promise<void> {
  const dimensoes = await page.evaluate(() => ({
    scrollWidth: document.documentElement.scrollWidth,
    innerWidth: window.innerWidth,
  }));
  expect(
    dimensoes.scrollWidth,
    `Rolagem horizontal detectada: scrollWidth=${dimensoes.scrollWidth} > innerWidth=${dimensoes.innerWidth}`,
  ).toBeLessThanOrEqual(dimensoes.innerWidth);
}

export async function configurarPerfilViaApi(
  request: APIRequestContext,
  token: string,
  dados: Record<string, unknown>,
): Promise<void> {
  const atualResp = await request.get('/api/v1/profile/me', {
    headers: { Authorization: `Bearer ${token}` },
  });
  expect(atualResp.status()).toBe(200);
  const atual = (await atualResp.json()) as Record<string, unknown>;
  delete atual['email'];
  const putResp = await request.put('/api/v1/profile/me', {
    headers: { Authorization: `Bearer ${token}` },
    data: { ...atual, ...dados },
  });
  expect(putResp.status()).toBe(200);
}
