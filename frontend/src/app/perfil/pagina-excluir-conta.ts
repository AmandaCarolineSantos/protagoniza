import { HttpErrorResponse } from '@angular/common/http';
import { Component, DestroyRef, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { finalize } from 'rxjs';
import { Sessao } from '../autenticacao/session';

@Component({
  imports: [ReactiveFormsModule, RouterLink],
  template: `
    <header class="cabecalho-pagina"><h1>Excluir minha conta</h1></header>
    <section class="painel empilhado" aria-label="Confirmação de exclusão da conta">
      <p>Esta ação é permanente. Ela elimina sua conta, perfil, experiências, competências, planos, metas e progresso. O catálogo de profissões e cursos é compartilhado.</p>
      <p>Consulte o <a routerLink="/privacidade">aviso de privacidade</a> para saber como são tratadas cópias de segurança e registros operacionais.</p>
      <form [formGroup]="formulario" (ngSubmit)="excluir()">
        <div class="campo">
          <label for="senha-exclusao">Confirme sua senha atual</label>
          <input id="senha-exclusao" type="password" autocomplete="current-password" formControlName="senha" maxlength="256" required />
        </div>
        <div>
          <input id="confirmar-exclusao" type="checkbox" formControlName="confirmacao" />
          <label for="confirmar-exclusao">Confirmo que quero excluir minha conta permanentemente.</label>
        </div>
        <div class="acoes">
          <button type="submit" [disabled]="enviando() || formulario.invalid">Excluir conta permanentemente</button>
          <a routerLink="/perfil">Cancelar</a>
        </div>
      </form>
      @if (enviando()) { <p role="status">Excluindo conta…</p> }
      @if (erro()) { <p role="alert" class="aviso erro">{{ erro() }}</p> }
    </section>
  `,
})
export class PaginaExcluirConta {
  private readonly sessao = inject(Sessao);
  private readonly router = inject(Router);
  private readonly destruicao = inject(DestroyRef);
  protected readonly enviando = signal(false);
  protected readonly erro = signal('');
  protected readonly formulario = new FormGroup({
    senha: new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.maxLength(256)] }),
    confirmacao: new FormControl(false, { nonNullable: true, validators: Validators.requiredTrue }),
  });

  protected excluir(): void {
    if (this.formulario.invalid || this.enviando()) return;
    this.erro.set('');
    this.enviando.set(true);
    this.sessao.excluirConta(this.formulario.controls.senha.value)
      .pipe(takeUntilDestroyed(this.destruicao), finalize(() => this.enviando.set(false)))
      .subscribe({
        next: () => void this.router.navigateByUrl('/', { replaceUrl: true }),
        error: (erro: HttpErrorResponse) => {
          this.formulario.controls.senha.reset();
          this.erro.set(erro.status === 403 ? 'Não foi possível confirmar sua senha.' :
            erro.status === 429 ? 'Aguarde um pouco antes de tentar novamente.' : 'Não foi possível excluir a conta. Tente novamente.');
        },
      });
  }
}
