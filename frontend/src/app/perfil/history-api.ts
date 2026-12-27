import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { EMPTY, expand, last, map } from 'rxjs';

export interface ItemCatalogo {
  id: number;
  name: string;
}
export interface PaginaCatalogo {
  items: ItemCatalogo[];
  hasNext: boolean;
}

interface CompetenciasDoPerfil {
  skillIds: number[];
  items: ItemCatalogo[];
}
export interface DadosExperiencia {
  role: string;
  organization: string | null;
  startedOn: string | null;
  endedOn: string | null;
  description: string | null;
}
export interface Experiencia extends DadosExperiencia {
  id: number;
}

export type ConfiabilidadeDado = 'IDENTIFICADA' | 'INCOMPLETA' | 'REVISAO';

export interface CompetenciaAnalisada {
  id: number;
  name: string;
  confiabilidade: ConfiabilidadeDado;
  observacao: string | null;
}

export interface ContatoExtraido {
  nome: string | null;
  email: string | null;
  telefone: string | null;
  cidadeEstado: string | null;
  links: string[];
  confiabilidade: ConfiabilidadeDado;
}

export interface TextoExtraido {
  conteudo: string;
  confiabilidade: ConfiabilidadeDado;
}

export interface ExperienciaExtraida {
  role: string | null;
  organization: string | null;
  startedOn: string | null;
  endedOn: string | null;
  empregoAtual: boolean;
  periodoTexto: string | null;
  description: string | null;
  confiabilidade: ConfiabilidadeDado;
  aviso: string | null;
  possivelDuplicidade: boolean;
  experienciaExistenteId: number | null;
}

export interface FormacaoExtraida {
  institution: string | null;
  course: string | null;
  level: NivelFormacao | null;
  status: SituacaoFormacao | null;
  startedOn: string | null;
  endedOn: string | null;
  periodoTexto: string | null;
  confiabilidade: ConfiabilidadeDado;
}

export interface CertificacaoExtraida {
  name: string;
  institution: string | null;
  workloadHours: number | null;
  completionText: string | null;
  confiabilidade: ConfiabilidadeDado;
}

export interface IdiomaExtraido {
  language: string;
  level: NivelIdioma | null;
  confiabilidade: ConfiabilidadeDado;
}

export interface ResultadoAnaliseCurriculo {
  skills: ItemCatalogo[];
  competenciasDetalhadas?: CompetenciaAnalisada[];
  contato?: ContatoExtraido | null;
  resumo?: TextoExtraido | null;
  objetivo?: TextoExtraido | null;
  experiencias?: ExperienciaExtraida[];
  formacoes?: FormacaoExtraida[];
  certificacoes?: CertificacaoExtraida[];
  idiomas?: IdiomaExtraido[];
  avisos?: string[];
}

export interface ItemImportacaoExperiencia extends DadosExperiencia {
  substituirId?: number | null;
}

export interface ResultadoImportacaoExperiencias {
  importadas: Experiencia[];
  atualizadas: number;
  ignoradasPorDuplicidade: number;
}

export type NivelFormacao =
  | 'ENSINO_MEDIO'
  | 'TECNICO'
  | 'GRADUACAO'
  | 'POS_GRADUACAO'
  | 'MESTRADO'
  | 'DOUTORADO'
  | 'OUTRO';

export type SituacaoFormacao = 'CONCLUIDO' | 'EM_ANDAMENTO' | 'INTERROMPIDO';

export type NivelIdioma = 'BASICO' | 'INTERMEDIARIO' | 'AVANCADO' | 'FLUENTE' | 'NATIVO';

export type ModeloCurriculo = 'PROFISSIONAL_ATS' | 'MODERNO' | 'PRIMEIRO_EMPREGO';

export interface DadosFormacao {
  institution: string;
  course: string;
  level: NivelFormacao;
  status: SituacaoFormacao;
  startedOn: string | null;
  endedOn: string | null;
}

export interface FormacaoAcademica extends DadosFormacao {
  id: number;
}

export interface DadosCertificacao {
  name: string;
  institution: string | null;
  workloadHours: number | null;
  completedOn: string | null;
  credentialUrl: string | null;
}

export interface CertificacaoPessoal extends DadosCertificacao {
  id: number;
}

export interface DadosIdioma {
  language: string;
  proficiency: NivelIdioma;
}

export interface IdiomaUsuaria extends DadosIdioma {
  id: number;
}

export interface ConfiguracaoCurriculo {
  template: ModeloCurriculo;
  phone: string | null;
  cityState: string | null;
  objective: string | null;
  summary: string | null;
  linkedinUrl: string | null;
  githubUrl: string | null;
  portfolioUrl: string | null;
  projectsText: string | null;
  includeEmail: boolean;
  includePhone: boolean;
  includeLocation: boolean;
  includeObjective: boolean;
  includeSummary: boolean;
  includeExperiences: boolean;
  includeEducations: boolean;
  includeSkills: boolean;
  includeCertifications: boolean;
  includeLanguages: boolean;
  includeLinks: boolean;
  includeProjects: boolean;
  selectedExperienceIds: number[] | null;
  selectedSkillIds: number[] | null;
}

export interface DadosMeuCurriculo {
  name: string;
  email: string;
  desiredProfessionName: string | null;
  config: ConfiguracaoCurriculo;
  experiences: Experiencia[];
  skills: ItemCatalogo[];
  educations: FormacaoAcademica[];
  certifications: CertificacaoPessoal[];
  languages: IdiomaUsuaria[];
}

@Injectable({ providedIn: 'root' })
export class ApiHistoricoProfissional {
  private readonly http = inject(HttpClient);

  listarAreas(page: number) {
    return this.http.get<PaginaCatalogo>('/api/v1/catalog/areas', { params: { page } });
  }

  listarProfissoes(areaId: number, page: number) {
    return this.http.get<PaginaCatalogo>(`/api/v1/catalog/areas/${areaId}/professions`, {
      params: { page },
    });
  }

  localizarNomeProfissao(areaId: number, profissaoId: number) {
    const consultar = (pagina: number) =>
      this.listarProfissoes(areaId, pagina).pipe(
        map(({ items, hasNext }) => ({
          nome: items.find((item) => item.id === profissaoId)?.name,
          hasNext,
          pagina,
        })),
      );

    return consultar(0).pipe(
      expand(({ nome, hasNext, pagina }) => (!nome && hasNext ? consultar(pagina + 1) : EMPTY)),
      last(),
      map(({ nome }) => nome),
    );
  }

  listarCompetenciasCatalogo(page: number, busca: string) {
    return this.http.get<PaginaCatalogo>('/api/v1/catalog/skills', { params: { page, q: busca } });
  }

  consultarCompetenciasSelecionadas() {
    return this.http.get<CompetenciasDoPerfil>('/api/v1/profile/me/skills');
  }

  salvarCompetencias(skillIds: number[]) {
    return this.http.put<CompetenciasDoPerfil>('/api/v1/profile/me/skills', { skillIds });
  }

  analisarCurriculo(file: File) {
    const form = new FormData();
    form.append('file', file);
    return this.http.post<ResultadoAnaliseCurriculo>('/api/v1/resumes/analyze', form);
  }

  listarExperiencias(page: number) {
    return this.http.get<{ items: Experiencia[]; hasNext: boolean }>(
      '/api/v1/profile/me/experiences',
      { params: { page } },
    );
  }

  salvarExperiencia(input: DadosExperiencia, id?: number) {
    return id === undefined
      ? this.http.post<Experiencia>('/api/v1/profile/me/experiences', input)
      : this.http.put<Experiencia>(`/api/v1/profile/me/experiences/${id}`, input);
  }

  removerExperiencia(id: number) {
    return this.http.delete<void>(`/api/v1/profile/me/experiences/${id}`);
  }

  importarExperiencias(items: ItemImportacaoExperiencia[]) {
    return this.http.post<ResultadoImportacaoExperiencias>('/api/v1/profile/me/experiences/import', {
      items,
    });
  }

  listarFormacoes() {
    return this.http.get<FormacaoAcademica[]>('/api/v1/profile/me/educations');
  }

  salvarFormacao(input: DadosFormacao, id?: number) {
    return id === undefined
      ? this.http.post<FormacaoAcademica>('/api/v1/profile/me/educations', input)
      : this.http.put<FormacaoAcademica>(`/api/v1/profile/me/educations/${id}`, input);
  }

  removerFormacao(id: number) {
    return this.http.delete<void>(`/api/v1/profile/me/educations/${id}`);
  }

  listarCertificacoes() {
    return this.http.get<CertificacaoPessoal[]>('/api/v1/profile/me/certifications');
  }

  salvarCertificacao(input: DadosCertificacao, id?: number) {
    return id === undefined
      ? this.http.post<CertificacaoPessoal>('/api/v1/profile/me/certifications', input)
      : this.http.put<CertificacaoPessoal>(`/api/v1/profile/me/certifications/${id}`, input);
  }

  removerCertificacao(id: number) {
    return this.http.delete<void>(`/api/v1/profile/me/certifications/${id}`);
  }

  listarIdiomas() {
    return this.http.get<IdiomaUsuaria[]>('/api/v1/profile/me/languages');
  }

  salvarIdioma(input: DadosIdioma, id?: number) {
    return id === undefined
      ? this.http.post<IdiomaUsuaria>('/api/v1/profile/me/languages', input)
      : this.http.put<IdiomaUsuaria>(`/api/v1/profile/me/languages/${id}`, input);
  }

  removerIdioma(id: number) {
    return this.http.delete<void>(`/api/v1/profile/me/languages/${id}`);
  }

  consultarMeuCurriculo() {
    return this.http.get<DadosMeuCurriculo>('/api/v1/resumes/me');
  }

  salvarConfiguracaoCurriculo(config: ConfiguracaoCurriculo) {
    return this.http.put<ConfiguracaoCurriculo>('/api/v1/resumes/me/config', config);
  }

  exportarCurriculoPdf(config?: ConfiguracaoCurriculo) {
    return this.http.post('/api/v1/resumes/export', config ?? null, { responseType: 'blob' });
  }
}
