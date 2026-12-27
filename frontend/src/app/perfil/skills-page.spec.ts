import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { PaginaCompetencias } from './skills-page';
import { ItemCatalogo } from './history-api';

describe('Seleção de competências', () => {
  let pagina: ComponentFixture<PaginaCompetencias>;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [PaginaCompetencias],
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
    });
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  function abrir(salvas: ItemCatalogo[]) {
    pagina = TestBed.createComponent(PaginaCompetencias);
    pagina.detectChanges();
    http.expectOne('/api/v1/profile/me/skills').flush({
      skillIds: salvas.map(({ id }) => id),
      items: salvas,
    });
    http
      .expectOne((pedido) => pedido.url === '/api/v1/catalog/skills')
      .flush({
        items: [],
        hasNext: false,
      });
    pagina.detectChanges();
  }

  function buscar(termo: string, resultados: ItemCatalogo[]) {
    const campo = pagina.nativeElement.querySelector('#busca-competencias') as HTMLInputElement;
    campo.value = termo;
    campo.dispatchEvent(new Event('input'));
    campo.form?.dispatchEvent(new Event('submit'));
    const pedido = http.expectOne((requisicao) => requisicao.url === '/api/v1/catalog/skills');
    expect(pedido.request.params.get('q')).toBe(termo);
    expect(pedido.request.params.get('page')).toBe('0');
    pedido.flush({ items: resultados, hasNext: false });
    pagina.detectChanges();
  }

  function botao(texto: string): HTMLButtonElement {
    return Array.from(
      (pagina.nativeElement as HTMLElement).querySelectorAll<HTMLButtonElement>('button'),
    ).find((elemento) => elemento.textContent?.trim() === texto)!;
  }

  function marcar(nome: string) {
    const rotulo = Array.from(
      pagina.nativeElement.querySelectorAll('label') as NodeListOf<HTMLLabelElement>,
    ).find((elemento) => elemento.textContent?.trim() === nome)!;
    (rotulo.control as HTMLInputElement).click();
    pagina.detectChanges();
  }

  it('mantém a competência salva e a seleção nova ao trocar o termo de busca', () => {
    abrir([{ id: 7, name: 'Comunicação' }]);
    expect(pagina.nativeElement.textContent).toContain('Comunicação');

    buscar('excel', [{ id: 12, name: 'Planilhas' }]);
    marcar('Planilhas');
    buscar('edição', []);

    expect(pagina.nativeElement.textContent).toContain('Nenhuma competência encontrada');
    expect(pagina.nativeElement.textContent).toContain('Planilhas');
    botao('Salvar seleção').click();
    const salvar = http.expectOne({ method: 'PUT', url: '/api/v1/profile/me/skills' });
    expect(salvar.request.body).toEqual({ skillIds: [7, 12] });
    salvar.flush({
      skillIds: [7, 12],
      items: [
        { id: 7, name: 'Comunicação' },
        { id: 12, name: 'Planilhas' },
      ],
    });
    pagina.detectChanges();
    expect(botao('Salvar seleção').disabled).toBe(true);
  });

  it('exige que a usuária marque a sugestão do PDF antes de salvar', () => {
    abrir([]);
    const arquivo = new File(['%PDF'], 'curriculo.pdf', { type: 'application/pdf' });
    const campo = pagina.nativeElement.querySelector('#resume') as HTMLInputElement;
    Object.defineProperty(campo, 'files', { value: { item: () => arquivo } });
    botao('Analisar PDF').click();
    http.expectOne({ method: 'POST', url: '/api/v1/resumes/analyze' }).flush({
      skills: [{ id: 4, name: 'Organização' }],
    });
    pagina.detectChanges();

    expect(botao('Salvar seleção').disabled).toBe(true);
    marcar('Organização');
    expect(botao('Salvar seleção').disabled).toBe(false);
  });
});
