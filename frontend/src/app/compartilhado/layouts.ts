import { Component, DestroyRef, ElementRef, inject, signal, viewChild } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { finalize } from 'rxjs';
import { Sessao } from '../autenticacao/session';
import { Icone, NomeIcone } from './icone';
import { SeletorTema } from './seletor-tema';

@Component({
  imports: [RouterOutlet, RouterLink, Icone, SeletorTema],
  template: `
    <a class="pular" href="#conteudo">Ir para o conteúdo</a>
    <header class="publico-topo">
      <div class="largura-publica publico-barra">
        <a class="marca" routerLink="/"
          ><span class="marca-simbolo"><app-icone nome="marca" /></span>Protagoniza</a
        >
        <nav aria-label="Navegação principal">
          <a class="publico-link" routerLink="/como-usar">Como usar</a>
          <a class="publico-link" routerLink="/pitch">Pitch</a>
          <app-seletor-tema [compacto]="true" />
          @if (sessao.authenticated()) {
            <a class="botao" routerLink="/visao-geral">Minha área</a>
          } @else {
            <a class="publico-link" routerLink="/entrar">Entrar</a>
            <a class="botao" routerLink="/cadastro">Criar conta</a>
          }
        </nav>
      </div>
    </header>
    <main id="conteudo" tabindex="-1" class="publico-conteudo"><router-outlet /></main>
    <footer class="publico-rodape">
      <div class="largura-publica publico-barra">
        <a class="marca" routerLink="/">Protagoniza</a>
        <div class="acoes">
          <a routerLink="/como-usar">Como usar</a>
          <a routerLink="/privacidade">Aviso de privacidade</a>
        </div>
      </div>
    </footer>
  `,
})
export class LayoutPublico {
  protected readonly sessao = inject(Sessao);
}

const rotasPrivadas: { rota: string; titulo: string; icone: NomeIcone }[] = [
  { rota: '/visao-geral', titulo: 'Visão geral', icone: 'inicio' },
  { rota: '/perfil', titulo: 'Meu perfil', icone: 'perfil' },
  { rota: '/perfil/experiencias', titulo: 'Experiências profissionais', icone: 'trabalho' },
  { rota: '/perfil/competencias', titulo: 'Currículo e competências', icone: 'arquivo' },
  { rota: '/curriculo', titulo: 'Meu currículo', icone: 'arquivo' },
  { rota: '/orientacao', titulo: 'Orientação profissional', icone: 'orientacao' },
  { rota: '/plano', titulo: 'Meu plano de desenvolvimento', icone: 'plano' },
  { rota: '/cursos', titulo: 'Cursos gratuitos', icone: 'curso' },
  { rota: '/oportunidades', titulo: 'Oportunidades de emprego', icone: 'trabalho' },
  { rota: '/metas', titulo: 'Minhas metas', icone: 'meta' },
  { rota: '/como-usar', titulo: 'Como usar', icone: 'ajuda' },
];

@Component({
  imports: [RouterOutlet, RouterLink, RouterLinkActive, Icone, SeletorTema],
  styles: `
    .bloco-tema-lateral {
      grid-column: 1 / -1;
      margin-top: var(--esp-3);
      padding-top: var(--esp-3);
      border-top: 1px solid var(--borda);
      display: grid;
      gap: 0.45rem;
    }
    .bloco-tema-lateral .rotulo-secao-tema {
      margin: 0;
      font-size: 0.8rem;
      font-weight: 650;
      color: var(--suave);
      padding-inline: 0.25rem;
    }
    .rodape-privado {
      margin-top: var(--esp-5);
      padding-top: var(--esp-3);
      border-top: 1px solid var(--borda);
      display: flex;
      flex-wrap: wrap;
      justify-content: space-between;
      gap: var(--esp-2);
      font-size: 0.9rem;
    }
  `,
  template: `
    <a class="pular" href="#conteudo">Ir para o conteúdo</a>
    <div class="area-privada">
      <aside class="lateral">
        <div class="lateral-topo">
          <a class="marca" routerLink="/visao-geral" (click)="irAoConteudo()"
            ><span class="marca-simbolo"><app-icone nome="marca" /></span>Protagoniza</a
          >
          <button
            class="menu-movel botao secundario"
            type="button"
            aria-controls="navegacao-privada"
            [attr.aria-expanded]="menuAberto()"
            (click)="alternarMenu()"
          >
            <app-icone nome="menu" /> Menu
          </button>
        </div>
        <nav
          id="navegacao-privada"
          aria-label="Área autenticada"
          [class.menu-aberto]="menuAberto()"
        >
          @for (item of rotas; track item.rota) {
            <a
              [routerLink]="item.rota"
              routerLinkActive="active"
              [routerLinkActiveOptions]="{
                paths: 'exact',
                queryParams: 'ignored',
                matrixParams: 'ignored',
                fragment: 'ignored',
              }"
              ariaCurrentWhenActive="page"
              (click)="irAoConteudo()"
              ><app-icone [nome]="item.icone" />{{ item.titulo }}</a
            >
          }
          <div class="bloco-tema-lateral">
            <p class="rotulo-secao-tema">Tema da interface</p>
            <app-seletor-tema [bloco]="true" />
          </div>
          <button class="botao-sair" type="button" [disabled]="saindo()" (click)="sair()">
            <app-icone nome="sair" /> Sair
          </button>
          @if (erroSaida()) {
            <p role="alert">{{ erroSaida() }}</p>
          }
        </nav>
      </aside>
      <main id="conteudo" #conteudo tabindex="-1" class="conteudo-privado">
        @if (sessao.falhaTemporariaConexao()) {
          <p role="alert">
            Não foi possível validar sua sessão por uma falha temporária de conexão. Tente navegar
            novamente em instantes.
          </p>
        }
        <router-outlet />
        <footer class="rodape-privado">
          <span class="texto-suave">Protagoniza</span>
          <div class="acoes">
            <a routerLink="/como-usar">Como usar</a>
            <a routerLink="/privacidade">Aviso de privacidade</a>
          </div>
        </footer>
      </main>
    </div>
  `,
})
export class LayoutPrivado {
  private readonly destruicao = inject(DestroyRef);
  protected readonly sessao = inject(Sessao);
  private readonly router = inject(Router);
  private readonly conteudo = viewChild.required<ElementRef<HTMLElement>>('conteudo');
  protected readonly menuAberto = signal(false);
  protected readonly rotas = rotasPrivadas;
  protected readonly saindo = signal(false);
  protected readonly erroSaida = signal('');

  protected alternarMenu(): void {
    this.menuAberto.update((aberto) => !aberto);
  }

  protected irAoConteudo(): void {
    this.menuAberto.set(false);
    this.conteudo().nativeElement.focus();
  }

  protected sair(): void {
    if (this.saindo()) return;
    if (!this.sessao.obterTokenDeAcesso()) {
      void this.router.navigateByUrl('/entrar');
      return;
    }
    this.erroSaida.set('');
    this.saindo.set(true);
    this.sessao.revogarAcesso()
      .pipe(takeUntilDestroyed(this.destruicao), finalize(() => this.saindo.set(false)))
      .subscribe({
        next: () => void this.router.navigateByUrl('/entrar', { replaceUrl: true }),
        error: () => this.erroSaida.set('Não foi possível encerrar a sessão. Tente novamente.'),
      });
  }
}
