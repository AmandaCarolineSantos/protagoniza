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

export interface RespostaOrientacao {
  perguntaId: number;
  alternativaId: number;
  versao?: number | null;
}

export interface ProgressoOrientacao {
  estado: 'NOT_STARTED' | 'IN_PROGRESS' | 'COMPLETED';
  etapaAtual: number;
  revisaoPendente: boolean;
  atualizadoEm: string | null;
  concluidoEm: string | null;
  respostas: RespostaOrientacao[];
  resultado: Afinidade[];
}

export interface RespostaSalva {
  perguntaId: number;
  alternativaId: number;
  versao?: number;
  totalRespondidas: number;
  revisaoPendente: boolean;
  atualizadoEm: string;
}

@Injectable({ providedIn: 'root' })
export class ApiOrientacao {
  private readonly http = inject(HttpClient);

  consultarQuestionario() {
    return this.http.get<{ perguntas: Pergunta[] }>('/api/v1/orientacao/questionario');
  }

  consultarProgresso() {
    return this.http.get<ProgressoOrientacao>('/api/v1/orientacao/progresso');
  }

  salvarResposta(
    perguntaId: number,
    alternativaId: number,
    etapaAtual?: number,
    versaoBase?: number,
  ) {
    return this.http.put<RespostaSalva>(`/api/v1/orientacao/respostas/${perguntaId}`, {
      alternativaId,
      ...(etapaAtual !== undefined ? { etapaAtual } : {}),
      ...(versaoBase !== undefined ? { versaoBase } : {}),
    });
  }

  atualizarEtapa(etapaAtual: number) {
    return this.http.put<void>('/api/v1/orientacao/progresso/etapa', { etapaAtual });
  }

  calcularAfinidades(respostas?: RespostaOrientacao[]) {
    return this.http.post<{ areas: Afinidade[] }>(
      '/api/v1/orientacao/afinidades',
      respostas ? { respostas } : {},
    );
  }

  reiniciar() {
    return this.http.post<void>('/api/v1/orientacao/reiniciar', { confirmado: true });
  }
}
