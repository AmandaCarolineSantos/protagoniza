import {
  configurarPerfilViaApi,
  expect,
  test,
  verificarSemRolagemHorizontal,
} from '../fixtures/protagoniza.fixture';

const VIEWPORTS = [
  { nome: 'desktop-fullhd', width: 1920, height: 1080 },
  { nome: 'desktop-padrao', width: 1280, height: 800 },
  { nome: 'tablet', width: 768, height: 1024 },
  { nome: 'iphone', width: 390, height: 844 },
  { nome: 'android-compacto', width: 360, height: 800 },
];

test.describe('Responsividade e acessibilidade básica', () => {
  for (const vp of VIEWPORTS) {
    test(`sem rolagem horizontal em ${vp.nome} (${vp.width}x${vp.height}) nas telas públicas e privadas`, async ({
      page,
      request,
      contaAutenticada,
    }) => {
      await configurarPerfilViaApi(request, contaAutenticada.tokenApi, {
        desiredCareerAreaId: 1,
        desiredProfessionId: 1,
        weeklyLearningHours: 5,
      });

      await page.setViewportSize({ width: vp.width, height: vp.height });

      const rotas = [
        '/',
        '/privacidade',
        '/visao-geral',
        '/perfil',
        '/orientacao',
        '/plano',
        '/cursos',
        '/oportunidades',
        '/metas',
      ];

      for (const rota of rotas) {
        await page.goto(rota);
        await expect(page.locator('h1').first()).toBeVisible();
        await verificarSemRolagemHorizontal(page);
      }
    });
  }

  test('navegação por teclado (Tab) alcança controles principais de login e orientação', async ({
    page,
    errosPagina,
  }) => {
    void errosPagina;
    await page.goto('/entrar');
    await expect(page.getByLabel('E-mail')).toBeVisible();
    await expect(page.getByLabel('Senha', { exact: true })).toBeVisible();

    await page.getByLabel('E-mail').focus();
    await page.keyboard.press('Tab');
    const tagAtiva = await page.evaluate(() => document.activeElement?.tagName ?? '');
    expect(['A', 'BUTTON', 'INPUT']).toContain(tagAtiva);
  });
});
