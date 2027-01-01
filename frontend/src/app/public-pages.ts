import { Component } from '@angular/core';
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
  imports: [RouterLink, Icone],
  styles: `
    .cartao-pitch {
      display: grid;
      gap: var(--esp-3);
      margin-top: var(--esp-3);
    }
    .metadados-pitch {
      display: flex;
      flex-wrap: wrap;
      gap: var(--esp-1);
      align-items: center;
    }
    .detalhes-pitch {
      margin: 0;
      display: grid;
      gap: 0.45rem;
    }
    .detalhes-pitch p {
      margin: 0;
    }
  `,
  template: `
    <div class="largura-publica pagina-pitch">
      <a routerLink="/">Voltar ao início</a>
      <h1>Pitch</h1>
      <section class="painel cartao-pitch" aria-labelledby="titulo-apresentacao-pitch">
        <div class="metadados-pitch">
          <span class="rotulo">Sisters Build 2026</span>
          <span class="rotulo sucesso">Vídeo oficial · 4 minutos e 55 segundos</span>
        </div>
        <h2 id="titulo-apresentacao-pitch">Protagoniza — Apresentação do projeto</h2>
        <div class="detalhes-pitch">
          <p><strong>Tema:</strong> Plataforma de oportunidades profissionais para mulheres</p>
          <p><strong>Autoria:</strong> Amanda Sá</p>
          <p><strong>Duração do vídeo:</strong> 4 minutos e 55 segundos</p>
        </div>
        <p class="texto-suave" style="margin: 0">
          Assista à apresentação completa do Protagoniza no YouTube, cobrindo o propósito social,
          as três jornadas profissionais, a orientação vocacional, o catálogo de cursos gratuitos,
          o gerador de currículo em PDF e a busca de vagas.
        </p>
        <div class="acoes">
          <a
            class="botao"
            href="https://youtu.be/Pr_uZ8Y7l54"
            target="_blank"
            rel="noopener noreferrer"
          >
            Assistir ao pitch no YouTube <app-icone nome="externa" />
          </a>
          <a class="botao secundario" routerLink="/como-usar">Como usar o Protagoniza</a>
          <a class="botao secundario" routerLink="/cadastro">Criar conta</a>
        </div>
      </section>
    </div>
  `,
})
export class PaginaPitch {}
