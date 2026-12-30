import { Location } from '@angular/common';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Component, DestroyRef, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormBuilder, FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { finalize } from 'rxjs';
import { Icone } from '../compartilhado/icone';
import { Sessao } from './session';

@Component({
  imports: [ReactiveFormsModule, RouterLink, Icone],
  template: `
    <div class="auth-layout">
      <section class="auth-card painel" aria-labelledby="recuperar-titulo">
        <span class="icone-painel"><app-icone nome="arquivo" /></span>
        <h1 id="recuperar-titulo">Recuperar senha</h1>
        @if (enviado()) {
          <p class="aviso sucesso" role="status">
            Se houver uma conta com esse e-mail, você receberá um link para redefinir a senha.
          </p>
        } @else {
          <p class="texto-suave">Informe o e-mail usado no cadastro.</p>
          <form (submit)="$event.preventDefault(); solicitar()" novalidate>
            <div class="campo">
              <label for="recuperacao-email">E-mail</label>
              <input
                id="recuperacao-email"
                type="email"
                autocomplete="email"
                maxlength="254"
                [formControl]="email"
                required
              />
            </div>
            <button type="submit" class="botao" [disabled]="enviando()">
              Enviar link de recuperação
            </button>
          </form>
        }
        @if (enviando()) {
          <p role="status">Enviando solicitação…</p>
        }
        @if (erro()) {
          <p role="alert">{{ erro() }}</p>
        }
        <a routerLink="/entrar">Voltar ao login</a>
      </section>
    </div>
  `,
})
export class PaginaRecuperarSenha {
  private readonly http = inject(HttpClient);
  private readonly destruicao = inject(DestroyRef);
  protected readonly email = new FormControl('', {
    nonNullable: true,
    validators: [Validators.required, Validators.email],
  });
  protected readonly erro = signal('');
  protected readonly enviando = signal(false);
  protected readonly enviado = signal(false);

  protected solicitar(): void {
    if (this.enviando()) return;
    if (this.email.invalid) {
      this.erro.set('Informe um e-mail válido.');
      return;
    }
    this.erro.set('');
    this.enviando.set(true);
    this.http
      .post<void>('/api/v1/auth/password-reset/request', { email: this.email.value })
      .pipe(
        takeUntilDestroyed(this.destruicao),
        finalize(() => this.enviando.set(false)),
      )
      .subscribe({
        next: () => this.enviado.set(true),
        error: (erro: HttpErrorResponse) =>
          this.erro.set(
            erro.status === 429
              ? 'Aguarde alguns instantes e tente novamente.'
              : 'A recuperação de senha está indisponível. Tente novamente mais tarde.',
          ),
      });
  }
}

@Component({
  imports: [ReactiveFormsModule, RouterLink, Icone],
  template: `
    <div class="auth-layout">
      <section class="auth-card painel" aria-labelledby="redefinir-titulo">
        <span class="icone-painel"><app-icone nome="arquivo" /></span>
        <h1 id="redefinir-titulo">Redefinir senha</h1>
        @if (concluida()) {
          <p class="aviso sucesso" role="status">Senha alterada. Entre com a sua nova senha.</p>
        } @else if (!linkValido()) {
          <p role="alert">Link inválido ou expirado.</p>
          <p><a routerLink="/recuperar-senha">Solicitar um novo link</a></p>
        } @else {
          <form [formGroup]="form" (ngSubmit)="salvar()">
            <div class="campo">
              <label for="nova-senha">Nova senha</label>
              <input
                id="nova-senha"
                type="password"
                formControlName="senha"
                autocomplete="new-password"
                maxlength="256"
                aria-describedby="nova-senha-ajuda"
                required
              />
              <small id="nova-senha-ajuda" class="texto-suave"
                >Use entre 12 e 128 caracteres.</small
              >
            </div>
            <div class="campo">
              <label for="confirmar-senha">Confirme a nova senha</label>
              <input
                id="confirmar-senha"
                type="password"
                formControlName="confirmacao"
                maxlength="256"
                autocomplete="new-password"
                required
              />
            </div>
            <button type="submit" class="botao" [disabled]="enviando()">Salvar nova senha</button>
          </form>
        }
        @if (enviando()) {
          <p role="status">Salvando nova senha…</p>
        }
        @if (erro()) {
          <p role="alert">{{ erro() }}</p>
        }
        <a routerLink="/entrar">Voltar ao login</a>
      </section>
    </div>
  `,
})
export class PaginaRedefinirSenha {
  private readonly http = inject(HttpClient);
  private readonly sessao = inject(Sessao);
  private readonly destruicao = inject(DestroyRef);
  private readonly token = new URLSearchParams(inject(ActivatedRoute).snapshot.fragment ?? '').get(
    'token',
  );
  protected readonly linkValido = signal(/^[A-Za-z0-9_-]{43}$/.test(this.token ?? ''));
  protected readonly erro = signal('');
  protected readonly enviando = signal(false);
  protected readonly concluida = signal(false);
  protected readonly form = inject(FormBuilder).nonNullable.group({
    senha: ['', Validators.required],
    confirmacao: ['', Validators.required],
  });

  constructor() {
    if (this.token) {
      const local = inject(Location);
      local.replaceState('/redefinir-senha', '', local.getState());
    }
  }

  protected salvar(): void {
    if (!this.linkValido() || this.enviando()) return;
    const { senha, confirmacao } = this.form.getRawValue();
    const normalizada = senha.normalize('NFC');
    const tamanho = [...normalizada].length;
    if (!normalizada.trim() || tamanho < 12 || tamanho > 128) {
      this.erro.set('Use entre 12 e 128 caracteres.');
      return;
    }
    if (normalizada !== confirmacao.normalize('NFC')) {
      this.erro.set('As duas senhas precisam ser iguais.');
      return;
    }
    this.erro.set('');
    this.enviando.set(true);
    this.http
      .post<void>('/api/v1/auth/password-reset/confirm', {
        token: this.token,
        password: normalizada,
      })
      .pipe(
        takeUntilDestroyed(this.destruicao),
        finalize(() => this.enviando.set(false)),
      )
      .subscribe({
        next: () => {
          this.form.reset();
          this.sessao.encerrar();
          this.concluida.set(true);
        },
        error: (erro: HttpErrorResponse) => {
          if (erro.status === 400) {
            if (typeof erro.error?.detail === 'string' && erro.error.detail.includes('12 e 128')) {
              this.erro.set(erro.error.detail);
            } else {
              this.linkValido.set(false);
            }
          } else {
            this.erro.set('Não foi possível redefinir a senha. Tente novamente.');
          }
        },
      });
  }
}
