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
    return this.http.post<{ skills: ItemCatalogo[] }>('/api/v1/resumes/analyze', form);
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
}
