import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { ItemCatalogo } from '../perfil/history-api';

export type ClassificacaoCertificado = 'GRATUITO' | 'PAGO' | 'NAO_OFERECE' | 'NAO_INFORMADO';

export function rotuloCertificado(tipo: ClassificacaoCertificado | null | undefined): string {
  switch (tipo) {
    case 'GRATUITO':
      return 'Certificado gratuito';
    case 'PAGO':
      return 'Certificado pago';
    case 'NAO_OFERECE':
      return 'Não oferece certificado';
    default:
      return 'Certificado não informado';
  }
}

export function formatarCargaHoraria(minutos: number | null | undefined): string {
  if (minutos === null || minutos === undefined) {
    return 'Carga horária indisponível';
  }
  if (minutos < 60) {
    return `${minutos} min`;
  }
  const horas = Math.floor(minutos / 60);
  const resto = minutos % 60;
  return resto === 0 ? `${horas} h` : `${horas} h ${resto} min (${minutos} min)`;
}

export function formatarDataCivil(data: string | null | undefined): string {
  return data ? data.split('-').reverse().join('/') : '';
}

export type StatusCursoEstudo = 'NAO_INICIADO' | 'EM_ANDAMENTO' | 'CONCLUIDO';

export function rotuloStatusCursoEstudo(status: StatusCursoEstudo | null | undefined): string {
  switch (status) {
    case 'EM_ANDAMENTO':
      return 'Em andamento';
    case 'CONCLUIDO':
      return 'Concluído';
    default:
      return 'Não iniciado';
  }
}

export interface FiltrosCursos {
  skillId?: number | null;
  institution?: string | null;
  freeCertificate?: boolean;
  availableOnly?: boolean;
  query?: string | null;
}

export interface CursoEstudo {
  courseId: number;
  title: string;
  institution: string;
  durationMinutes: number | null;
  accessUrl: string;
  certificateType: ClassificacaoCertificado;
  enrollmentDeadline: string | null;
  enrollmentOpen: boolean;
  language?: string | null;
  lastVerifiedAt?: string | null;
  skillNames: string[];
  status: StatusCursoEstudo;
  addedAt: string;
  startedAt: string | null;
  completedAt: string | null;
  addedToResume: boolean;
}

export interface IndicadoresEstudo {
  totalCourses: number;
  notStartedCount: number;
  inProgressCount: number;
  completedCount: number;
  completionPercent: number;
  totalMinutes: number;
  completedMinutes: number;
  remainingMinutes: number;
  coursesWithoutDuration: number;
  remainingDurationIncomplete: boolean;
  weeklyLearningHours: number | null;
  estimatedRemainingWeeks: number | null;
}

export interface ResumoPlanoEstudos {
  courses: CursoEstudo[];
  summary: IndicadoresEstudo;
}

export interface DadosInclusaoCurriculo {
  name: string;
  institution: string | null;
  workloadHours: number | null;
  completedOn: string | null;
}

export interface ResultadoInclusaoCurriculo {
  certificationId: number;
  name: string;
  institution: string | null;
  workloadHours: number | null;
  completedOn: string | null;
}

export interface Curso {
  id: number;
  title: string;
  institution: string;
  description: string;
  durationMinutes: number | null;
  accessUrl: string;
  free: boolean;
  certificateType: ClassificacaoCertificado;
  enrollmentDeadline: string | null;
  enrollmentOpen: boolean;
  language?: string | null;
  lastVerifiedAt?: string | null;
  skillNames: string[];
}

export interface PreviaPlano {
  target: ItemCatalogo & { weeklyLearningHours: number | null };
  existingSkills: ItemCatalogo[];
  missingSkills: ItemCatalogo[];
  courses: (Omit<Curso, 'description' | 'free' | 'skillNames'> & { skillId: number })[];
  goals: { id: number; title: string; completedAt: string | null }[];
  skillsWithExpiredOffers?: number[];
}

export interface EstimativaPlano {
  totalMinutes: number | null;
  estimatedWeeks: number | null;
}

export type ModalidadeVaga = 'TODAS' | 'REMOTO' | 'HIBRIDO' | 'PRESENCIAL';

export interface Oportunidade {
  title: string;
  company: string | null;
  location: string | null;
  source: string | null;
  listingUrl: string;
  description: string | null;
  salary: string | null;
  publishedAt?: string | null;
}

@Injectable({ providedIn: 'root' })
export class ApiCapacitacao {
  private readonly http = inject(HttpClient);

  listarCursos(page: number, filtros: FiltrosCursos | number | null = null) {
    const params: Record<string, string | number | boolean> = { page };
    if (typeof filtros === 'number') {
      params['skillId'] = filtros;
    } else if (filtros) {
      if (filtros.skillId != null) params['skillId'] = filtros.skillId;
      if (filtros.institution) params['institution'] = filtros.institution;
      if (filtros.freeCertificate) params['freeCertificate'] = true;
      if (filtros.availableOnly === false) params['availableOnly'] = false;
      if (filtros.query && filtros.query.trim()) params['query'] = filtros.query.trim();
    }
    return this.http.get<{
      items: Curso[];
      hasNext: boolean;
      total?: number;
      institutionCount?: number;
    }>('/api/v1/courses', {
      params,
    });
  }

  listarInstituicoes(availableOnly = true) {
    const params: Record<string, boolean> = {};
    if (availableOnly === false) params['availableOnly'] = false;
    return this.http.get<{ items: string[] }>('/api/v1/courses/institutions', { params });
  }

  consultarPlano() {
    return this.http.get<PreviaPlano>('/api/v1/plans/preview');
  }

  gerarPlano() {
    return this.http.post<PreviaPlano>('/api/v1/plans', {});
  }

  estimarPlano(courseIds: number[]) {
    return this.http.post<EstimativaPlano>('/api/v1/plans/preview/estimate', { courseIds });
  }

  consultarPlanoEstudos() {
    return this.http.get<ResumoPlanoEstudos>('/api/v1/study-plan');
  }

  salvarPlanoEstudos(courseIds: number[]) {
    return this.http.put<ResumoPlanoEstudos>('/api/v1/study-plan/courses', { courseIds });
  }

  adicionarCursoPlanoEstudos(courseId: number) {
    return this.http.post<ResumoPlanoEstudos>(`/api/v1/study-plan/courses/${courseId}`, {});
  }

  atualizarStatusCursoEstudo(courseId: number, status: StatusCursoEstudo) {
    return this.http.patch<ResumoPlanoEstudos>(`/api/v1/study-plan/courses/${courseId}/status`, {
      status,
    });
  }

  removerCursoPlanoEstudos(courseId: number) {
    return this.http.delete<ResumoPlanoEstudos>(`/api/v1/study-plan/courses/${courseId}`);
  }

  adicionarCursoAoCurriculo(courseId: number, dados: DadosInclusaoCurriculo) {
    return this.http.post<ResultadoInclusaoCurriculo>(
      `/api/v1/study-plan/courses/${courseId}/resume-certification`,
      dados,
    );
  }

  buscarOportunidades(
    location: string,
    page: number,
    keywords?: string,
    modality: ModalidadeVaga = 'TODAS',
  ) {
    const params: Record<string, string | number> = {};
    if (location && location.trim()) {
      params['location'] = location.trim();
    }
    params['page'] = page;
    if (keywords && keywords.trim()) {
      params['keywords'] = keywords.trim();
    }
    if (modality && modality !== 'TODAS') {
      params['modality'] = modality;
    }
    return this.http.get<{ items: Oportunidade[]; reportedTotal: number; hasNext: boolean }>(
      '/api/v1/opportunities',
      { params },
    );
  }
}
