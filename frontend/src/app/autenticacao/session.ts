import { HttpClient, HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { Injectable, computed, inject, signal } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { catchError, tap, throwError } from 'rxjs';

interface RespostaToken {
  accessToken: string;
  expiresAt: string;
}

@Injectable({ providedIn: 'root' })
export class Sessao {
  private readonly http = inject(HttpClient);
  private readonly token = signal<RespostaToken | null>(null);
  readonly authenticated = computed(() => this.token() !== null);

  cadastrar(name: string, email: string, password: string) {
    return this.http.post('/api/v1/auth/register', { name, email, password });
  }

  autenticar(email: string, password: string) {
    return this.http
      .post<RespostaToken>('/api/v1/auth/login', { email, password })
      .pipe(tap((token) => this.token.set(token)));
  }

  revogarAcesso() {
    return this.http.post<void>('/api/v1/account/logout', null).pipe(tap(() => this.encerrar()));
  }

  excluirConta(password: string) {
    return this.http.post<void>('/api/v1/account/deletion', { confirmed: true, password })
      .pipe(tap(() => this.encerrar()));
  }

  obterTokenDeAcesso(): string | null {
    const token = this.token();
    if (token && Date.parse(token.expiresAt) > Date.now()) {
      return token.accessToken;
    }
    this.encerrar();
    return null;
  }

  encerrar(): void {
    this.token.set(null);
  }
}

export const protegerRotaPrivada: CanActivateFn = () =>
  Boolean(inject(Sessao).obterTokenDeAcesso()) || inject(Router).createUrlTree(['/entrar']);

export const interceptarTokenDeAcesso: HttpInterceptorFn = (request, next) => {
  if (!request.url.startsWith('/api/') || request.url.startsWith('/api/v1/auth/')) {
    return next(request);
  }

  const session = inject(Sessao);
  const router = inject(Router);
  const token = session.obterTokenDeAcesso();
  const authenticatedRequest = token
    ? request.clone({ setHeaders: { Authorization: `Bearer ${token}` } })
    : request;
  return next(authenticatedRequest).pipe(
    catchError((error: unknown) => {
      if (error instanceof HttpErrorResponse && error.status === 401 && session.obterTokenDeAcesso() === token) {
        session.encerrar();
        void router.navigateByUrl('/entrar');
      }
      return throwError(() => error);
    }),
  );
};
