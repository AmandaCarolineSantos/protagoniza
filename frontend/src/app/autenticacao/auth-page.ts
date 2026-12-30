import { Component, DestroyRef, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { AbstractControl, FormBuilder, ReactiveFormsModule, ValidationErrors, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';
import { finalize } from 'rxjs';
import { Icone } from '../compartilhado/icone';
import { Sessao, destinoInternoSeguro } from './session';

@Component({
  imports: [ReactiveFormsModule, RouterLink, Icone],
  template: `
    <div class="auth-layout">
      <section class="auth-card painel" aria-labelledby="auth-titulo">
        <span class="icone-painel"><app-icone [nome]="registration ? 'perfil' : 'sair'" /></span>
        <h1 id="auth-titulo">{{ registration ? 'Criar conta' : 'Entrar' }}</h1>
        @if (mensagemCadastro) {
          <p class="aviso" role="status">Se o e-mail estiver disponível, sua conta foi criada. Tente entrar ou recuperar sua senha.</p>
        }
        @if (!registration && sessaoExpirada()) {
          <p class="aviso" role="status">Sua sessão expirou. Entre novamente para continuar de onde parou.</p>
        }
        @if (!registration && contaAlterada()) {
          <p class="aviso" role="status">Outra conta foi aberta em uma aba diferente. Entre novamente para continuar com segurança.</p>
        }
        <form [formGroup]="form" (ngSubmit)="enviar()">
          @if (registration) {
            <div class="campo">
              <label for="name">Nome</label>
              <input
                id="name"
                formControlName="name"
                autocomplete="name"
                maxlength="150"
                required
              />
              @if (form.controls.name.touched && form.controls.name.invalid) {
                <small role="alert">Informe seu nome.</small>
              }
            </div>
          }
          <div class="campo">
            <label for="email">E-mail</label>
            <input
              id="email"
              type="email"
              formControlName="email"
              autocomplete="email"
              maxlength="254"
              [attr.aria-invalid]="
                form.controls.email.touched && form.controls.email.invalid ? 'true' : null
              "
              [attr.aria-describedby]="
                form.controls.email.touched && form.controls.email.invalid ? 'erro-email' : null
              "
              required
            />
            @if (form.controls.email.touched && form.controls.email.invalid) {
              <small id="erro-email" role="alert">Informe um e-mail válido.</small>
            }
          </div>
          <div class="campo">
            <label for="password">Senha</label>
            <div class="senha">
              <input
                id="password"
                [type]="senhaVisivel() ? 'text' : 'password'"
                maxlength="256"
                formControlName="password"
                [autocomplete]="registration ? 'new-password' : 'current-password'"
                [attr.aria-describedby]="registration ? 'password-rules' : null"
                required
              />
              <button
                class="secundario"
                type="button"
                (click)="alternarSenha()"
                [attr.aria-label]="senhaVisivel() ? 'Ocultar senha' : 'Mostrar senha'"
                aria-controls="password"
              >
                <app-icone [nome]="senhaVisivel() ? 'olhoFechado' : 'olho'" />
              </button>
            </div>
            @if (registration) {
              <small id="password-rules" class="texto-suave">Use entre 12 e 128 caracteres.</small>
            }
          </div>
          @if (!registration) {
            <a routerLink="/recuperar-senha">Esqueci minha senha</a>
          }
          <button class="botao" type="submit" [disabled]="pending()">
            {{ registration ? 'Cadastrar' : 'Entrar' }}
          </button>
        </form>
        @if (pending()) {
          <p role="status" class="aviso">{{ registration ? 'Criando conta…' : 'Entrando…' }}</p>
        }
        @if (error()) {
          <p role="alert">{{ error() }}</p>
        }
        @if (registration) {
          <p>Já tem uma conta? <a routerLink="/entrar">Entrar</a></p>
        } @else {
          <p>Ainda não tem conta? <a routerLink="/cadastro">Criar conta</a></p>
        }
        @if (registration) {
          <p><a routerLink="/privacidade">Aviso de privacidade</a></p>
        }
      </section>
    </div>
  `,
})
export class PaginaAutenticacao {
  private readonly destruicao = inject(DestroyRef);
  private readonly session = inject(Sessao);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  protected readonly mensagemCadastro = this.router.currentNavigation()?.extras.state?.['cadastroRecebido'] === true;
  private readonly forms = inject(FormBuilder).nonNullable;
  protected readonly registration = this.route.snapshot.data['registration'] === true;
  private readonly destinoRetorno = destinoInternoSeguro(this.route.snapshot.queryParamMap.get('retorno'));
  protected readonly sessaoExpirada = signal(
    this.session.sessaoExpirada() || this.route.snapshot.queryParamMap.get('motivo') === 'expirada',
  );
  protected readonly contaAlterada = signal(
    this.session.contaAlteradaEmOutraAba() ||
      this.route.snapshot.queryParamMap.get('motivo') === 'conta-alterada',
  );
  protected readonly pending = signal(false);
  protected readonly senhaVisivel = signal(false);
  protected readonly error = signal('');
  protected readonly form = this.forms.group({
    name: ['', this.registration ? [Validators.required, Validators.maxLength(150)] : []],
    email: ['', [Validators.required, Validators.email, Validators.maxLength(254)]],
    password: [
      '',
      this.registration
        ? [Validators.required, PaginaAutenticacao.validarTamanhoNovaSenha]
        : [Validators.required, Validators.maxLength(256)],
    ],
  });

  private static validarTamanhoNovaSenha(control: AbstractControl<string>): ValidationErrors | null {
    const valor = control.value ?? '';
    if (!valor) return null;
    const normalizada = valor.normalize('NFC');
    const tamanho = [...normalizada].length;
    if (!normalizada.trim() || tamanho < 12 || tamanho > 128) {
      return { tamanhoSenha: true };
    }
    return null;
  }

  protected alternarSenha(): void {
    this.senhaVisivel.update((visivel) => !visivel);
  }

  protected enviar(): void {
    if (this.pending()) return;
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      if (
        this.registration &&
        this.form.controls.name.valid &&
        this.form.controls.email.valid &&
        this.form.controls.password.errors?.['tamanhoSenha']
      ) {
        this.error.set('Use entre 12 e 128 caracteres.');
      } else {
        this.error.set('Confira os campos obrigatórios.');
      }
      return;
    }
    this.error.set('');
    this.pending.set(true);
    const { name, email, password } = this.form.getRawValue();
    const request = this.registration
      ? this.session.cadastrar(name, email, password)
      : this.session.autenticar(email, password);
    request
      .pipe(takeUntilDestroyed(this.destruicao), finalize(() => this.pending.set(false)))
      .subscribe({
        next: () => {
          if (this.registration) {
            void this.router.navigateByUrl('/entrar', { state: { cadastroRecebido: true } });
          } else {
            this.session.limparAvisoExpiracao();
            void this.router.navigateByUrl(this.destinoRetorno ?? '/visao-geral');
          }
        },
        error: (error: HttpErrorResponse) =>
          this.error.set(
            error.error?.detail ??
              (this.registration ? 'Não foi possível cadastrar.' : 'Não foi possível entrar.'),
          ),
      });
  }
}
