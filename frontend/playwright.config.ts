import { defineConfig, devices } from '@playwright/test';

const baseURL = process.env['PROTAGONIZA_E2E_URL'] ?? 'http://127.0.0.1:18090';
const timeout = Number(process.env['PROTAGONIZA_E2E_TIMEOUT'] ?? '45000');
const workers = process.env['PROTAGONIZA_E2E_WORKERS']
  ? Number(process.env['PROTAGONIZA_E2E_WORKERS'])
  : 2;

const fluxosCriticos = [
  /navegacao\.spec\.ts/,
  /autenticacao\.spec\.ts/,
  /orientacao\.spec\.ts/,
  /sessao\.spec\.ts/,
  /metas\.spec\.ts/,
  /responsividade\.spec\.ts/,
  /jornadas\.spec\.ts/,
  /tutorial-e-temas\.spec\.ts/,
  /acompanhamento-estudos\.spec\.ts/,
];

export default defineConfig({
  testDir: './e2e/tests',
  fullyParallel: true,
  forbidOnly: Boolean(process.env['CI']),
  retries: Number(process.env['PROTAGONIZA_E2E_RETRIES'] ?? '0'),
  workers,
  timeout,
  expect: {
    timeout: 10_000,
  },
  outputDir: 'test-results/artifacts',
  reporter: [
    ['list'],
    ['html', { outputFolder: 'playwright-report', open: 'never' }],
    ['junit', { outputFile: 'test-results/junit-e2e.xml' }],
    ['json', { outputFile: 'test-results/results-e2e.json' }],
  ],
  use: {
    baseURL,
    locale: 'pt-BR',
    timezoneId: 'America/Sao_Paulo',
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
    actionTimeout: 15_000,
    navigationTimeout: 20_000,
  },
  projects: [
    {
      name: 'chromium-desktop',
      use: {
        ...devices['Desktop Chrome'],
        viewport: { width: 1280, height: 800 },
      },
    },
    {
      name: 'firefox-desktop',
      testMatch: fluxosCriticos,
      use: {
        ...devices['Desktop Firefox'],
        viewport: { width: 1280, height: 800 },
      },
    },
    {
      name: 'webkit-desktop',
      testMatch: fluxosCriticos,
      use: {
        ...devices['Desktop Safari'],
        viewport: { width: 1280, height: 800 },
      },
    },
    {
      name: 'android-emulado',
      testMatch: [
        /navegacao\.spec\.ts/,
        /orientacao\.spec\.ts/,
        /responsividade\.spec\.ts/,
        /cursos\.spec\.ts/,
        /metas\.spec\.ts/,
        /tutorial-e-temas\.spec\.ts/,
        /acompanhamento-estudos\.spec\.ts/,
      ],
      use: {
        ...devices['Pixel 7'],
        viewport: { width: 360, height: 800 },
      },
    },
    {
      name: 'iphone-emulado',
      testMatch: [
        /navegacao\.spec\.ts/,
        /orientacao\.spec\.ts/,
        /responsividade\.spec\.ts/,
        /cursos\.spec\.ts/,
        /metas\.spec\.ts/,
        /tutorial-e-temas\.spec\.ts/,
        /acompanhamento-estudos\.spec\.ts/,
      ],
      use: {
        ...devices['iPhone 14'],
        viewport: { width: 390, height: 844 },
      },
    },
  ],
});
