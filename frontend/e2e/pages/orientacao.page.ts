import { expect, type Page } from '@playwright/test';

export class PaginaOrientacaoPO {
  constructor(private readonly page: Page) {}

  async abrir(): Promise<void> {
    await this.page.goto('/orientacao');
    await expect(this.page.getByRole('heading', { name: 'Orientação profissional' })).toBeVisible();
  }

  async selecionarAlternativa(indice: number): Promise<void> {
    const radios = this.page.locator('fieldset input[type="radio"]');
    await expect(radios).toHaveCount(4);
    await radios.nth(indice).check();
  }

  async aguardarSalvo(): Promise<void> {
    await expect(this.page.getByText('Progresso salvo')).toBeVisible();
  }

  async avancar(): Promise<void> {
    await this.page
      .getByRole('button', { name: /Próxima pergunta|Calcular afinidades|Recalcular afinidades/ })
      .click();
  }

  async voltar(): Promise<void> {
    await this.page.getByRole('button', { name: 'Anterior' }).click();
  }

  async responderTodasEConcluir(escolherIndice: (etapaZeroBased: number) => number = () => 0): Promise<void> {
    for (let i = 0; i < 24; i++) {
      await expect(this.page.getByText(`Pergunta ${i + 1} de 24`)).toBeVisible();
      await this.selecionarAlternativa(escolherIndice(i));
      await this.aguardarSalvo();
      await this.avancar();
    }
    await expect(this.page.getByRole('heading', { name: 'Suas afinidades profissionais' })).toBeVisible();
  }
}
