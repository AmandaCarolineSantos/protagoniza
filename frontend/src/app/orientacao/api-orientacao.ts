import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';

export interface Pergunta {
  id: number;
  texto: string;
  alternativas: { id: number; texto: string }[];
}

export interface Afinidade {
  areaId: number;
  nome: string;
  pontos: number;
  indice: number;
}

@Injectable({ providedIn: 'root' })
export class ApiOrientacao {
  private readonly http = inject(HttpClient);

  consultarQuestionario() {
    return this.http.get<{ perguntas: Pergunta[] }>('/api/v1/orientacao/questionario');
  }

  calcularAfinidades(respostas: { perguntaId: number; alternativaId: number }[]) {
    return this.http.post<{ areas: Afinidade[] }>('/api/v1/orientacao/afinidades', { respostas });
  }
}
