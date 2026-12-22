import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';

export interface Meta {
  id: number;
  title: string;
  developmentPlanId: number | null;
  completedAt: string | null;
}

export interface PaginaResultadosMetas {
  items: Meta[];
  hasNext: boolean;
}

export interface ProgressoMetas {
  completed: number;
  total: number;
  percent: number;
}

@Injectable({ providedIn: 'root' })
export class ApiMetas {
  private readonly http = inject(HttpClient);
  private readonly url = '/api/v1/goals';

  listar(page: number) {
    return this.http.get<PaginaResultadosMetas>(this.url, { params: { page } });
  }

  consultarProgresso() {
    return this.http.get<ProgressoMetas>(this.url + '/progress');
  }

  criar(title: string) {
    return this.http.post<Meta>(this.url, { title });
  }

  renomear(id: number, title: string) {
    return this.http.patch<Meta>(`${this.url}/${id}`, { title });
  }

  concluir(id: number) {
    return this.http.post<Meta>(`${this.url}/${id}/completion`, null);
  }
}
