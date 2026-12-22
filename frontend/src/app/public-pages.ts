import { Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Icone, NomeIcone } from './compartilhado/icone';

@Component({
  imports: [RouterLink, Icone],
  template: `
    <div class="largura-publica">
      <section class="apresentacao" aria-labelledby="titulo-inicio">
        <div>
          <h1 id="titulo-inicio">Oportunidades profissionais <em>para mulheres</em></h1>
          <p>
            Para quem busca o primeiro emprego, a recolocação profissional ou uma transição de
            carreira.
          </p>
          <div class="acoes">
            <a class="botao" routerLink="/cadastro">Criar conta <app-icone nome="seta" /></a>
            <a class="botao secundario" routerLink="/entrar">Entrar</a>
          </div>
        </div>
        <img
          class="apresentacao-imagem"
          src="protagoniza-apresentacao.webp"
          alt=""
          width="960"
          height="720"
          fetchpriority="high"
        />
      </section>
      <section class="recursos-publicos" aria-labelledby="titulo-recursos">
        <h2 id="titulo-recursos">Como o Protagoniza pode ajudar</h2>
        <ul class="grade-recursos">
          @for (recurso of recursos; track recurso.titulo) {
            <li class="painel">
              <span class="icone-painel"><app-icone [nome]="recurso.icone" /></span>
              <h3>{{ recurso.titulo }}</h3>
              <p>{{ recurso.descricao }}</p>
            </li>
          }
        </ul>
        <a class="link-acao" routerLink="/pitch">Acessar o pitch <app-icone nome="seta" /></a>
      </section>
    </div>
  `,
})
export class Inicio {
  protected readonly recursos: { titulo: string; descricao: string; icone: NomeIcone }[] = [
    {
      titulo: 'Orientação profissional',
      descricao: 'Explore áreas profissionais de interesse e consulte as profissões do catálogo.',
      icone: 'orientacao',
    },
    {
      titulo: 'Plano de desenvolvimento',
      descricao: 'Identifique competências e acompanhe suas metas profissionais.',
      icone: 'plano',
    },
    {
      titulo: 'Cursos e oportunidades',
      descricao: 'Consulte cursos gratuitos e oportunidades de emprego.',
      icone: 'curso',
    },
  ];
}

@Component({
  selector: 'app-video-pitch',
  imports: [Icone],
  template: `
    @if (origem(); as src) {
      <video controls preload="metadata" [src]="src">
        Seu navegador oferece download do <a [href]="src">vídeo do pitch</a>.
      </video>
    } @else {
      <div class="video-pendente">
        <app-icone nome="video" />
        <p>O vídeo do pitch ainda não está disponível.</p>
      </div>
    }
  `,
})
export class VideoPitch {
  readonly origem = input<string>();
}

@Component({
  imports: [RouterLink, VideoPitch],
  template: `
    <div class="largura-publica pagina-pitch">
      <a routerLink="/">Voltar ao início</a>
      <h1>Pitch</h1>
      <app-video-pitch />
    </div>
  `,
})
export class PaginaPitch {}
