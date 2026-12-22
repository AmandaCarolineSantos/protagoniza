import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';

export type SituacaoProfissional = 'FIRST_JOB' | 'RETURNING_TO_WORK' | 'CAREER_TRANSITION';

export interface DadosPerfil {
  name: string;
  employmentSituation: SituacaoProfissional | null;
  monthsAway: number | null;
  previousCareerAreaId: number | null;
  desiredCareerAreaId: number | null;
  desiredProfessionId: number | null;
  weeklyLearningHours: number | null;
}

export interface Perfil extends DadosPerfil {
  email: string;
}

@Injectable({ providedIn: 'root' })
export class ApiPerfil {
  private readonly http = inject(HttpClient);

  consultar() {
    return this.http.get<Perfil>('/api/v1/profile/me');
  }

  salvar(details: DadosPerfil) {
    return this.http.put<Perfil>('/api/v1/profile/me', details);
  }
}
