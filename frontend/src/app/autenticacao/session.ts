import {
  HttpClient,
  HttpErrorResponse,
  HttpEvent,
  HttpHandlerFn,
  HttpInterceptorFn,
  HttpRequest,
} from '@angular/common/http';
import { DestroyRef, Injectable, computed, inject, signal } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import {
  Observable,
  catchError,
  finalize,
  from,
  map,
  of,
  shareReplay,
  switchMap,
  tap,
  throwError,
} from 'rxjs';

export interface RespostaToken {
  accessToken: string;
  expiresAt: string;
}

export type ResultadoRenovacao =
  | { status: 'ok'; accessToken: string }
  | { status: 'invalida' }
  | { status: 'temporaria'; erro: unknown };

type MensagemSessao =
  | { tipo: 'renovada'; token: RespostaToken; contaId: string | null }
  | { tipo: 'encerrada' };

const MARGEM_RENOVACAO_MS = 30_000;
const CABECALHO_SESSAO = { 'X-Protagoniza-Sessao': '1' };
const POSTS_IDEMPOTENTES = new Set([
  '/api/v1/orientacao/afinidades',
  '/api/v1/plans/preview/estimate',
  '/api/v1/plans',
]);

export function destinoInternoSeguro(url: string | null | undefined): string | null {
  if (!url) return null;
  const limpo = url.trim();
  if (!limpo.startsWith('/') || limpo.startsWith('//') || limpo.includes('\\')) {
    return null;
  }
  const rotasPublicas = ['/entrar', '/cadastro', '/recuperar-senha', '/redefinir-senha'];
  if (
    rotasPublicas.some(
      (rota) => limpo === rota || limpo.startsWith(rota + '?') || limpo.startsWith(rota + '#'),
    )
  ) {
    return null;
  }
  return limpo;
}

export function extrairContaDoJwt(accessToken: string): string | null {
  const partes = accessToken.split('.');
  if (partes.length !== 3) return null;
  try {
    const base64 = partes[1].replace(/-/g, '+').replace(/_/g, '/');
    const preenchido = base64 + '='.repeat((4 - (base64.length % 4)) % 4);
    const payload = JSON.parse(atob(preenchido)) as { sub?: unknown };
    return typeof payload.sub === 'string' && payload.sub.length > 0 ? payload.sub : null;
  } catch {
    return null;
  }
}

export function requisicaoPodeRepetirApos401(request: HttpRequest<unknown>): boolean {
  if (request.method === 'GET' || request.method === 'HEAD' || request.method === 'PUT' || request.method === 'DELETE') {
    return true;
  }
  if (request.method === 'POST') {
    return POSTS_IDEMPOTENTES.has(request.url);
  }
  return false;
}

@Injectable({ providedIn: 'root' })
export class Sessao {
  private readonly http = inject(HttpClient);
  private readonly router = inject(Router);
  private readonly destruicao = inject(DestroyRef);
  private readonly token = signal<RespostaToken | null>(null);
  private readonly canal: BroadcastChannel | null =
    typeof BroadcastChannel !== 'undefined' ? new BroadcastChannel('protagoniza-sessao') : null;
  private renovacaoEmAndamento: Observable<ResultadoRenovacao> | null = null;
  private sessaoDefinitivamenteInvalida = false;

  readonly authenticated = computed(() => this.token() !== null);
  readonly sessaoExpirada = signal(false);
  readonly contaAtual = signal<string | null>(null);
  readonly contaAlteradaEmOutraAba = signal(false);
  readonly falhaTemporariaConexao = signal(false);

  constructor() {
    if (this.canal) {
      this.canal.onmessage = (evento: MessageEvent<MensagemSessao>) => {
        this.processarMensagemOutraAba(evento.data);
      };
      this.destruicao.onDestroy(() => this.canal?.close());
    }
  }

  /** Exposto para testes determinísticos de sincronização entre abas. */
  processarMensagemOutraAba(dados: MensagemSessao | null | undefined): void {
    if (!dados) return;
    if (dados.tipo === 'renovada' && dados.token?.accessToken && dados.token?.expiresAt) {
      const novaConta = dados.contaId ?? extrairContaDoJwt(dados.token.accessToken);
      const contaAnterior = this.contaAtual();
      if (contaAnterior && novaConta && contaAnterior !== novaConta) {
        // Outra aba autenticou uma conta diferente: descarta o estado local desta aba para impedir mistura de dados.
        this.token.set(null);
        this.contaAtual.set(null);
        this.sessaoDefinitivamenteInvalida = true;
        this.contaAlteradaEmOutraAba.set(true);
        void this.router.navigate(['/entrar'], { queryParams: { motivo: 'conta-alterada' } });
        return;
      }
      this.token.set(dados.token);
      if (novaConta) {
        this.contaAtual.set(novaConta);
      }
      this.sessaoExpirada.set(false);
      this.sessaoDefinitivamenteInvalida = false;
      this.contaAlteradaEmOutraAba.set(false);
    } else if (dados.tipo === 'encerrada') {
      this.token.set(null);
      this.contaAtual.set(null);
      this.sessaoDefinitivamenteInvalida = true;
    }
  }

  cadastrar(name: string, email: string, password: string) {
    return this.http.post('/api/v1/auth/register', { name, email, password });
  }

  autenticar(email: string, password: string) {
    return this.http
      .post<RespostaToken>('/api/v1/auth/login', { email, password }, { withCredentials: true })
      .pipe(
        tap((token) => {
          this.aplicarToken(token);
        }),
      );
  }

  renovarDetalhado(opcoes?: {
    tokenRejeitado?: string | null;
    contaEsperada?: string | null;
  }): Observable<ResultadoRenovacao> {
    if (this.renovacaoEmAndamento) {
      return this.renovacaoEmAndamento;
    }
    const tokenRejeitado = opcoes?.tokenRejeitado ?? null;
    const contaEsperada = opcoes?.contaEsperada ?? this.contaAtual();
    const executarRefresh = (): Observable<ResultadoRenovacao> =>
      this.http
        .post<RespostaToken>('/api/v1/auth/refresh', null, {
          headers: CABECALHO_SESSAO,
          withCredentials: true,
        })
        .pipe(
          map((token): ResultadoRenovacao => {
            this.aplicarToken(token);
            return { status: 'ok', accessToken: token.accessToken };
          }),
          catchError((erro: unknown): Observable<ResultadoRenovacao> => {
            if (erro instanceof HttpErrorResponse && (erro.status === 401 || erro.status === 403)) {
              this.token.set(null);
              this.sessaoDefinitivamenteInvalida = true;
              return of({ status: 'invalida' });
            }
            // Falha temporária (rede status 0, 429, 503, 5xx): não encerra sessão nem redireciona.
            return of({ status: 'temporaria', erro });
          }),
        );

    const coordenado$: Observable<ResultadoRenovacao> =
      typeof navigator !== 'undefined' && navigator.locks?.request
        ? from(
            new Promise<ResultadoRenovacao>((resolve) => {
              void navigator.locks.request('protagoniza-sessao-refresh', () => {
                // Reutiliza o token em memória apenas se for diferente do token rejeitado,
                // pertencer à mesma conta e não estiver próximo da expiração.
                const jaAtualizado = this.obterTokenDeAcesso();
                const contaAtual = this.contaAtual();
                const mesmaConta = !contaEsperada || !contaAtual || contaAtual === contaEsperada;
                if (
                  jaAtualizado &&
                  jaAtualizado !== tokenRejeitado &&
                  mesmaConta &&
                  !this.precisaRenovarProativamente()
                ) {
                  resolve({ status: 'ok', accessToken: jaAtualizado });
                  return Promise.resolve();
                }
                return new Promise<void>((liberarLock) => {
                  executarRefresh().subscribe({
                    next: (res) => {
                      resolve(res);
                      liberarLock();
                    },
                    error: (err) => {
                      resolve({ status: 'temporaria', erro: err });
                      liberarLock();
                    },
                  });
                });
              });
            }),
          )
        : executarRefresh();

    this.renovacaoEmAndamento = coordenado$.pipe(
      finalize(() => {
        this.renovacaoEmAndamento = null;
      }),
      shareReplay(1),
    );
    return this.renovacaoEmAndamento;
  }

  renovar(): Observable<string | null> {
    return this.renovarDetalhado().pipe(
      map((res) => (res.status === 'ok' ? res.accessToken : null)),
    );
  }

  garantirSessaoAtiva(): Observable<'ativa' | 'invalida' | 'temporaria'> {
    if (this.obterTokenDeAcesso()) {
      this.falhaTemporariaConexao.set(false);
      return of('ativa');
    }
    if (this.sessaoDefinitivamenteInvalida) {
      return of('invalida');
    }
    return this.renovarDetalhado().pipe(
      map((res) => {
        if (res.status === 'ok') {
          this.falhaTemporariaConexao.set(false);
          return 'ativa';
        }
        if (res.status === 'temporaria') {
          this.falhaTemporariaConexao.set(true);
          return 'temporaria';
        }
        return 'invalida';
      }),
    );
  }

  revogarAcesso() {
    const temToken = this.obterTokenDeAcesso() !== null;
    const requisicao = temToken
      ? this.http.post<void>('/api/v1/account/logout', null, { withCredentials: true })
      : this.http.post<void>('/api/v1/auth/logout', null, {
          headers: CABECALHO_SESSAO,
          withCredentials: true,
        });
    return requisicao.pipe(
      catchError(() => of(undefined)),
      tap(() => this.encerrar(false, true)),
    );
  }

  excluirConta(password: string) {
    return this.http
      .post<void>('/api/v1/account/deletion', { confirmed: true, password }, { withCredentials: true })
      .pipe(tap(() => this.encerrar(false, true)));
  }

  obterTokenDeAcesso(): string | null {
    const token = this.token();
    if (token && Date.parse(token.expiresAt) > Date.now()) {
      return token.accessToken;
    }
    if (token) {
      this.token.set(null);
    }
    return null;
  }

  precisaRenovarProativamente(): boolean {
    const token = this.token();
    if (!token) {
      return false;
    }
    return Date.parse(token.expiresAt) - Date.now() <= MARGEM_RENOVACAO_MS;
  }

  encerrar(expirada = false, notificarAbas = false): void {
    this.token.set(null);
    this.contaAtual.set(null);
    this.sessaoExpirada.set(expirada);
    this.falhaTemporariaConexao.set(false);
    this.sessaoDefinitivamenteInvalida = true;
    if (notificarAbas) {
      this.canal?.postMessage({ tipo: 'encerrada' } satisfies MensagemSessao);
    }
  }

  limparAvisoExpiracao(): void {
    this.sessaoExpirada.set(false);
    this.contaAlteradaEmOutraAba.set(false);
    this.falhaTemporariaConexao.set(false);
  }

  private aplicarToken(token: RespostaToken): void {
    const contaId = extrairContaDoJwt(token.accessToken);
    this.token.set(token);
    this.contaAtual.set(contaId);
    this.sessaoExpirada.set(false);
    this.sessaoDefinitivamenteInvalida = false;
    this.contaAlteradaEmOutraAba.set(false);
    this.falhaTemporariaConexao.set(false);
    this.canal?.postMessage({ tipo: 'renovada', token, contaId } satisfies MensagemSessao);
  }
}

export const protegerRotaPrivada: CanActivateFn = (_route, state) => {
  const sessao = inject(Sessao);
  const router = inject(Router);
  return sessao.garantirSessaoAtiva().pipe(
    map((estado) => {
      if (estado === 'ativa') {
        return true;
      }
      if (estado === 'temporaria') {
        // Falha temporária (rede, 429, 503): cancela a navegação sem deslogar nem redirecionar para /entrar.
        return false;
      }
      const destino = destinoInternoSeguro(state.url);
      return router.createUrlTree(['/entrar'], {
        queryParams: destino ? { retorno: destino } : undefined,
      });
    }),
  );
};

function enviarComToken(
  request: HttpRequest<unknown>,
  next: HttpHandlerFn,
  token: string | null,
): Observable<HttpEvent<unknown>> {
  const comCredenciais =
    request.url === '/api/v1/account/logout' || request.url === '/api/v1/account/deletion';
  const atualizada = token
    ? request.clone({
        setHeaders: { Authorization: `Bearer ${token}` },
        withCredentials: comCredenciais || request.withCredentials,
      })
    : comCredenciais
      ? request.clone({ withCredentials: true })
      : request;
  return next(atualizada);
}

export const interceptarTokenDeAcesso: HttpInterceptorFn = (request, next) => {
  if (
    !request.url.startsWith('/api/') ||
    request.url.startsWith('/api/v1/auth/') ||
    request.url === '/api/v1/status'
  ) {
    return next(request);
  }

  const session = inject(Sessao);
  const router = inject(Router);
  const semRepeticao =
    request.url === '/api/v1/account/logout' || request.url === '/api/v1/account/deletion';
  const contaAntes = session.contaAtual();

  const prepararToken$ = session.precisaRenovarProativamente()
    ? session.renovarDetalhado().pipe(
        map((res) => (res.status === 'ok' ? res.accessToken : session.obterTokenDeAcesso())),
      )
    : of(session.obterTokenDeAcesso());

  return prepararToken$.pipe(
    switchMap((tokenInicial) =>
      enviarComToken(request, next, tokenInicial).pipe(
        catchError((error: unknown) => {
          if (!(error instanceof HttpErrorResponse) || error.status !== 401) {
            return throwError(() => error);
          }
          if (semRepeticao) {
            session.encerrar(true);
            return throwError(() => error);
          }
          // Tenta renovar a sessão no máximo uma vez por ciclo de falha 401,
          // informando o token rejeitado para o Web Lock não reutilizá-lo.
          return session
            .renovarDetalhado({ tokenRejeitado: tokenInicial, contaEsperada: contaAntes })
            .pipe(
              switchMap((resultado) => {
                if (resultado.status === 'temporaria') {
                  // Erro temporário (rede, 429, 503): preserva a tela e o formulário sem deslogar.
                  return throwError(() => resultado.erro ?? error);
                }
                if (resultado.status === 'invalida') {
                  session.encerrar(true);
                  const destino = destinoInternoSeguro(router.url);
                  void router.navigate(['/entrar'], {
                    queryParams: {
                      motivo: 'expirada',
                      ...(destino ? { retorno: destino } : {}),
                    },
                  });
                  return throwError(() => error);
                }
                const contaDepois = session.contaAtual();
                if (contaAntes && contaDepois && contaAntes !== contaDepois) {
                  return throwError(() => error);
                }
                if (!requisicaoPodeRepetirApos401(request)) {
                  return throwError(
                    () =>
                      new HttpErrorResponse({
                        status: 409,
                        statusText: 'Session Refreshed',
                        url: request.url,
                        error: {
                          detail:
                            'Sua sessão foi renovada com segurança. Clique novamente para enviar.',
                        },
                      }),
                  );
                }
                return enviarComToken(request, next, resultado.accessToken).pipe(
                  catchError((erroRepeticao: unknown) => {
                    if (
                      erroRepeticao instanceof HttpErrorResponse &&
                      erroRepeticao.status === 401
                    ) {
                      session.encerrar(true);
                      const destino = destinoInternoSeguro(router.url);
                      void router.navigate(['/entrar'], {
                        queryParams: {
                          motivo: 'expirada',
                          ...(destino ? { retorno: destino } : {}),
                        },
                      });
                    }
                    return throwError(() => erroRepeticao);
                  }),
                );
              }),
            );
        }),
      ),
    ),
  );
};
