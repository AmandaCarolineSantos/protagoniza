import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { PaginaMeuCurriculo } from './pagina-meu-curriculo';

const dadosBase = {
  name: 'Fernanda Santos',
  email: 'fernanda@example.test',
  desiredProfessionName: 'Analista Administrativa',
  config: {
    template: 'PROFISSIONAL_ATS',
    phone: '(11) 99999-0000',
    cityState: 'São Paulo - SP',
    objective: 'Atuar como Analista Administrativa',
    summary: '',
    linkedinUrl: null,
    githubUrl: null,
    portfolioUrl: null,
    projectsText: null,
    includeEmail: true,
    includePhone: true,
    includeLocation: true,
    includeObjective: true,
    includeSummary: true,
    includeExperiences: true,
    includeEducations: true,
    includeSkills: true,
    includeCertifications: true,
    includeLanguages: true,
    includeLinks: true,
    includeProjects: false,
    selectedExperienceIds: null,
    selectedSkillIds: null,
  },
  experiences: [],
  skills: [{ id: 1, name: 'Excel' }],
  educations: [],
  certifications: [],
  languages: [],
};

describe('PaginaMeuCurriculo', () => {
  afterEach(() => {
    TestBed.inject(HttpTestingController).verify();
  });

  function criarComponente() {
    TestBed.configureTestingModule({
      imports: [PaginaMeuCurriculo],
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
    });
    const http = TestBed.inject(HttpTestingController);
    const fixture = TestBed.createComponent(PaginaMeuCurriculo);
    fixture.detectChanges();
    http.expectOne('/api/v1/resumes/me').flush(dadosBase);
    fixture.detectChanges();
    return { fixture, http };
  }

  it('gera modelo deterministico de resumo usando apenas dados confirmados e salva configuracao', async () => {
    const { fixture, http } = criarComponente();
    const el = fixture.nativeElement as HTMLElement;

    const botaoModelo = [...el.querySelectorAll('button')].find((b) =>
      b.textContent?.includes('Modelo: Primeiro emprego'),
    );
    botaoModelo?.click();
    fixture.detectChanges();
    await fixture.whenStable();

    const resumo = el.querySelector('#cv-summary') as HTMLTextAreaElement;
    expect(resumo.value).toContain('Analista Administrativa');
    expect(resumo.value).toContain('Excel');

    const botaoSalvar = [...el.querySelectorAll('button')].find((b) =>
      b.textContent?.includes('Salvar configuração'),
    );
    botaoSalvar?.click();
    const req = http.expectOne({ method: 'PUT', url: '/api/v1/resumes/me/config' });
    req.flush(req.request.body);
    fixture.detectChanges();

    expect(el.textContent).toContain('Configuração do currículo salva com sucesso.');
  });

  it('permite cadastrar formacao e alternar para aba de visualizacao ocultando secoes vazias', () => {
    const { fixture, http } = criarComponente();
    const el = fixture.nativeElement as HTMLElement;

    const abas = [...el.querySelectorAll('button[role="tab"]')];
    (abas[1] as HTMLButtonElement).click();
    fixture.detectChanges();

    const inst = el.querySelector('#edu-inst') as HTMLInputElement;
    const curso = el.querySelector('#edu-course') as HTMLInputElement;
    inst.value = 'Universidade Exemplo';
    inst.dispatchEvent(new Event('input'));
    curso.value = 'Administração';
    curso.dispatchEvent(new Event('input'));
    fixture.detectChanges();

    const addEdu = [...el.querySelectorAll('button')].find((b) =>
      b.textContent?.includes('Adicionar formação'),
    );
    addEdu?.click();
    http.expectOne({ method: 'POST', url: '/api/v1/profile/me/educations' }).flush({
      id: 10,
      institution: 'Universidade Exemplo',
      course: 'Administração',
      level: 'GRADUACAO',
      status: 'CONCLUIDO',
      startedOn: null,
      endedOn: null,
    });
    fixture.detectChanges();

    (abas[2] as HTMLButtonElement).click();
    fixture.detectChanges();

    const previa = el.querySelector('.previa-a4') as HTMLElement;
    expect(previa.textContent).toContain('Fernanda Santos');
    expect(previa.textContent).toContain('Administração');
    expect(previa.textContent).not.toContain('Experiência profissional');
  });
});
