import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { EMPTY, expand, map, reduce } from 'rxjs';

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

const LIMITE_PAGINAS_METAS = 100;

@Injectable({ providedIn: 'root' })
export class ApiMetas {
  private readonly http = inject(HttpClient);
  private readonly url = '/api/v1/goals';

  listar(page: number) {
    return this.http.get<PaginaResultadosMetas>(this.url, { params: { page } });
  }

  /** Percorre todas as páginas paginadas preservando o contrato atual da API. */
  listarTodas() {
    const consultarPagina = (pagina: number) =>
      this.listar(pagina).pipe(map((resposta) => ({ ...resposta, pagina })));

    return consultarPagina(0).pipe(
      expand(({ hasNext, pagina }) =>
        hasNext && pagina + 1 < LIMITE_PAGINAS_METAS ? consultarPagina(pagina + 1) : EMPTY,
      ),
      reduce(
        (acumulado, atual) => ({
          items: [...acumulado.items, ...atual.items],
          paginasCarregadas: acumulado.paginasCarregadas + 1,
        }),
        { items: [] as Meta[], paginasCarregadas: 0 },
      ),
    );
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
