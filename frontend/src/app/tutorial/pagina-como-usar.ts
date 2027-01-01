import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Sessao } from '../autenticacao/session';
import { Icone, NomeIcone } from '../compartilhado/icone';

interface JornadaTutorial {
  titulo: string;
  icone: NomeIcone;
  paraQuem: string;
  caminhoSugerido: string;
  rota: string;
  rotuloAcao: string;
  requerLogin?: boolean;
}

interface PassoTutorial {
  numero: number;
  titulo: string;
  icone: NomeIcone;
  resumo: string;
  exemplo: string;
  rota: string;
  rotuloBotao: string;
  requerLogin?: boolean;
  imagem?: string;
  altImagem?: string;
}

const JORNADAS: JornadaTutorial[] = [
  {
    titulo: 'Primeiro emprego',
    icone: 'orientacao',
    paraQuem: 'Para quem está começando agora e ainda quer descobrir em qual área ou profissão se identifica mais.',
    caminhoSugerido:
      'Responda às 24 perguntas de orientação, explore as 80 profissões, gere seu plano de cursos gratuitos e monte seu currículo no modelo Primeiro emprego.',
    rota: '/orientacao',
    rotuloAcao: 'Ir para orientação profissional',
    requerLogin: true,
  },
  {
    titulo: 'Recolocação profissional',
    icone: 'trabalho',
    paraQuem: 'Para quem quer voltar ao mercado na mesma área após um período de afastamento ou pausa na carreira.',
    caminhoSugerido:
      'Atualize seu perfil (o tempo de afastamento é opcional e nunca exclui vagas), registre experiências anteriores, identifique atualizações no plano e busque vagas.',
    rota: '/perfil',
    rotuloAcao: 'Atualizar meu perfil',
    requerLogin: true,
  },
  {
    titulo: 'Transição de carreira',
    icone: 'plano',
    paraQuem: 'Para quem deseja migrar para uma nova profissão aproveitando o que já aprendeu em trabalhos anteriores.',
    caminhoSugerido:
      'Envie seu currículo em PDF (descartado após a leitura) para reconhecer competências transferíveis, escolha a nova profissão e acompanhe seu plano de estudos.',
    rota: '/perfil/competencias',
    rotuloAcao: 'Enviar currículo ou competências',
    requerLogin: true,
  },
];

const PASSOS: PassoTutorial[] = [
  {
    numero: 1,
    titulo: 'Como criar uma conta e entrar',
    icone: 'perfil',
    resumo:
      'Acesse Criar conta, informe seu nome, e-mail e uma senha entre 12 e 128 caracteres. Em seguida, entre com seu e-mail e senha na tela Entrar.',
    exemplo: 'Dica prática: use uma frase fácil de lembrar para você, como "minha carreira 2026".',
    rota: '/cadastro',
    rotuloBotao: 'Criar conta',
  },
  {
    numero: 2,
    titulo: 'Como preencher ou atualizar o perfil',
    icone: 'perfil',
    resumo:
      'Em Meu perfil, informe sua situação profissional, área desejada, profissão objetivo e quantas horas por semana você pode estudar. Você pode mudar essas informações a qualquer momento.',
    exemplo: 'Exemplo: se você pode estudar 4 horas por semana, o plano estima quantas semanas levará para concluir seus cursos.',
    rota: '/perfil',
    rotuloBotao: 'Abrir meu perfil',
    requerLogin: true,
  },
  {
    numero: 3,
    titulo: 'Como realizar a orientação profissional',
    icone: 'orientacao',
    resumo:
      'Responda às 24 perguntas situacionais com calma. Cada resposta é salva automaticamente — se precisar fechar a página, você continua exatamente de onde parou.',
    exemplo: 'Exemplo: você pode responder 10 perguntas hoje e completar as outras 14 amanhã sem perder nada.',
    rota: '/orientacao',
    rotuloBotao: 'Começar orientação',
    requerLogin: true,
  },
  {
    numero: 4,
    titulo: 'Como interpretar os resultados de afinidade',
    icone: 'orientacao',
    resumo:
      'Ao concluir, você vê seu Índice de afinidade de 0 a 100 nas 8 áreas profissionais. Esse índice serve para apoiar sua exploração (não é nota escolar, probabilidade de sucesso nem diagnóstico psicológico). Clique em qualquer área para ver as 10 profissões ligadas a ela.',
    exemplo: 'Exemplo: se Administração e Tecnologia aparecerem no topo, você pode comparar profissões das duas áreas antes de escolher.',
    rota: '/orientacao',
    rotuloBotao: 'Ver minhas afinidades',
    requerLogin: true,
    imagem: 'imagens/tutorial/orientacao-afinidades.png',
    altImagem: 'Tela de resultado de afinidade nas 8 áreas profissionais com dados fictícios',
  },
  {
    numero: 5,
    titulo: 'Como cadastrar experiências profissionais',
    icone: 'trabalho',
    resumo:
      'Em Experiências profissionais, registre empregos anteriores, estágios, trabalhos autônomos ou voluntários com cargo, organização, período e resumo das atividades.',
    exemplo: 'Exemplo: "Atendente de Loja — Comércio Local (03/2022 a 11/2024): atendimento ao público e controle de caixa".',
    rota: '/perfil/experiencias',
    rotuloBotao: 'Cadastrar experiências',
    requerLogin: true,
  },
  {
    numero: 6,
    titulo: 'Como enviar e revisar um currículo PDF',
    icone: 'upload',
    resumo:
      'Em Currículo e competências, envie um PDF de até 2 MiB (com texto selecionável). A plataforma sugere competências e experiências para você revisar e confirmar. O arquivo original não fica armazenado.',
    exemplo: 'Exemplo: se o PDF mencionar "Excel" e "Atendimento", basta marcar o que você realmente domina e salvar.',
    rota: '/perfil/competencias',
    rotuloBotao: 'Analisar currículo PDF',
    requerLogin: true,
  },
  {
    numero: 7,
    titulo: 'Como criar um currículo sem experiência anterior',
    icone: 'arquivo',
    resumo:
      'Em Meu currículo, você não precisa ter trabalhado antes. Cadastre sua formação escolar/acadêmica, cursos livres, idiomas, projetos pessoais e competências confirmadas, e use o assistente de resumo.',
    exemplo: 'Exemplo: o modelo "Primeiro emprego" destaca seu objetivo, estudos, cursos e competências no topo da página.',
    rota: '/curriculo',
    rotuloBotao: 'Montar meu currículo',
    requerLogin: true,
  },
  {
    numero: 8,
    titulo: 'Como gerar um currículo nos três modelos disponíveis',
    icone: 'arquivo',
    resumo:
      'Escolha entre Profissional / ATS, Moderno ou Primeiro emprego, visualize a prévia A4 em tempo real e clique em Baixar PDF. O PDF sempre mantém o layout profissional claro pronto para envio em processos seletivos.',
    exemplo: 'Exemplo: use "Profissional / ATS" para candidaturas em portais com triagem automática e "Moderno" para envio direto.',
    rota: '/curriculo',
    rotuloBotao: 'Escolher modelo e baixar PDF',
    requerLogin: true,
    imagem: 'imagens/tutorial/meu-curriculo-desktop.png',
    altImagem: 'Tela Meu currículo com pré-visualização A4 e modelos usando dados fictícios',
  },
  {
    numero: 9,
    titulo: 'Como salvar o plano de estudos e acompanhar cursos',
    icone: 'plano',
    resumo:
      'Em Meu plano de desenvolvimento, veja as 5 competências principais da sua profissão desejada e os cursos recomendados agrupados sem repetição (cada curso mostra todas as competências que atende). Marque os cursos que quer estudar e clique em Salvar meu plano de estudos. Depois, atualize o status de cada curso (Não iniciado, Em andamento ou Concluído) e, ao concluir, escolha se deseja registrá-lo no seu currículo após revisar os dados.',
    exemplo: 'Exemplo: salve 2 cursos no plano, altere um para Em andamento e acompanhe as horas concluídas e as semanas restantes também na Visão geral.',
    rota: '/plano',
    rotuloBotao: 'Abrir meu plano',
    requerLogin: true,
    imagem: 'imagens/tutorial/plano-desenvolvimento.png',
    altImagem: 'Tela de plano de desenvolvimento personalizado com dados fictícios',
  },
  {
    numero: 10,
    titulo: 'Como pesquisar, filtrar e adicionar cursos gratuitos',
    icone: 'curso',
    resumo:
      'Em Cursos gratuitos, pesquise por nome do curso, palavra-chave ou tecnologia em todo o catálogo, combine filtros por competência, instituição, certificado e inscrições abertas, e adicione ou remova cursos do seu plano diretamente no card.',
    exemplo: 'Exemplo: busque "Python" ou "Excel", clique em Adicionar ao meu plano e acompanhe o curso tanto no catálogo quanto em Meu plano de desenvolvimento.',
    rota: '/cursos',
    rotuloBotao: 'Explorar cursos gratuitos',
    requerLogin: true,
    imagem: 'imagens/tutorial/catalogo-cursos.png',
    altImagem: 'Catálogo de cursos gratuitos com filtros e selos usando dados fictícios',
  },
  {
    numero: 11,
    titulo: 'Como criar, acompanhar, reabrir e excluir metas',
    icone: 'meta',
    resumo:
      'Em Minhas metas, acompanhe o progresso geral separado entre Metas do meu plano e Minhas metas pessoais. Atualize cada meta para Pendente, Em andamento ou Concluída (podendo reabrir se marcou por engano), filtre por situação e exclua metas pessoais quando não fizerem mais sentido.',
    exemplo: 'Exemplo: crie uma meta pessoal como "Revisar meu currículo até sexta-feira", coloque Em andamento e acompanhe a barra de progresso subir ao concluir.',
    rota: '/metas',
    rotuloBotao: 'Gerenciar minhas metas',
    requerLogin: true,
  },
  {
    numero: 12,
    titulo: 'Como buscar oportunidades de emprego',
    icone: 'trabalho',
    resumo:
      'Em Oportunidades de emprego, pesquise vagas reais pela integração com a Jooble escolhendo a modalidade (Todas, Remoto, Híbrido ou Presencial — em Remoto, a cidade é opcional), ordene os resultados da página atual por relevância ou data, ou abra buscas prontas no Indeed, LinkedIn e Jooble em nova aba.',
    exemplo: 'Exemplo: digite "Recife" ou "São Paulo" e clique em Buscar vagas para ver vagas atualizadas com link direto para candidatura.',
    rota: '/oportunidades',
    rotuloBotao: 'Buscar oportunidades',
    requerLogin: true,
    imagem: 'imagens/tutorial/oportunidades-jooble-desktop.png',
    altImagem: 'Tela de oportunidades de emprego com busca integrada Jooble e links externos',
  },
  {
    numero: 13,
    titulo: 'Como recuperar a senha',
    icone: 'ajuda',
    resumo:
      'Se esquecer sua senha, clique em Esqueci minha senha na tela Entrar, informe seu e-mail e abra o link recebido na sua caixa de entrada para cadastrar uma nova senha (entre 12 e 128 caracteres).',
    exemplo: 'Dica: o link vale por 30 minutos e encerra automaticamente sessões antigas para proteger sua conta.',
    rota: '/recuperar-senha',
    rotuloBotao: 'Recuperar senha',
  },
  {
    numero: 14,
    titulo: 'Como excluir a conta e consultar a privacidade',
    icone: 'sair',
    resumo:
      'Você pode ler como seus dados são tratados no Aviso de privacidade a qualquer momento. Se quiser encerrar sua conta, acesse Meu perfil → Excluir minha conta, confirme e informe sua senha atual.',
    exemplo: 'Transparência: a exclusão remove seus dados pessoais da base ativa imediatamente e preserva o catálogo público de cursos.',
    rota: '/privacidade',
    rotuloBotao: 'Ler aviso de privacidade',
  },
];

@Component({
  imports: [RouterLink, Icone],
  styles: `
    .tutorial-container {
      padding-block: var(--esp-5) var(--esp-6);
    }
    .aviso-ordem-livre {
      border-left: 4px solid var(--roxo-acao);
    }
    .grade-jornadas {
      display: grid;
      grid-template-columns: repeat(3, minmax(0, 1fr));
      gap: var(--esp-3);
    }
    .cartao-jornada {
      display: flex;
      flex-direction: column;
      gap: var(--esp-2);
    }
    .cartao-jornada .rodape-cartao {
      margin-top: auto;
      padding-top: var(--esp-2);
    }
    .lista-passos {
      list-style: none;
      padding: 0;
      margin: 0;
      display: grid;
      gap: var(--esp-3);
    }
    .cartao-passo {
      display: grid;
      gap: var(--esp-2);
    }
    .cabecalho-passo {
      display: flex;
      align-items: center;
      gap: var(--esp-2);
      flex-wrap: wrap;
    }
    .numero-passo {
      display: inline-grid;
      place-items: center;
      width: 2rem;
      height: 2rem;
      border-radius: 999px;
      background: var(--roxo-acao);
      color: var(--texto-sobre-roxo);
      font-weight: 700;
      font-size: 0.9rem;
      flex: none;
    }
    .cabecalho-passo h3 {
      margin: 0;
    }
    .exemplo-passo {
      margin: 0;
      padding: var(--esp-2) var(--esp-3);
      border-radius: var(--raio-p);
      background: var(--lilas);
      color: var(--texto);
      font-size: 0.92rem;
    }
    .captura-tutorial {
      margin: var(--esp-1) 0;
      border-radius: var(--raio-p);
      border: 1px solid var(--borda);
      overflow: hidden;
      background: var(--fundo);
    }
    .captura-tutorial img {
      width: 100%;
      height: auto;
    }
    .captura-tutorial figcaption {
      padding: 0.5rem var(--esp-2);
      font-size: 0.85rem;
      color: var(--suave);
      border-top: 1px solid var(--borda);
    }
    .nota-login {
      font-size: 0.85rem;
      color: var(--suave);
    }
    @media (max-width: 56rem) {
      .grade-jornadas {
        grid-template-columns: minmax(0, 1fr);
      }
    }
  `,
  template: `
    <article class="largura-publica empilhado tutorial-container" aria-labelledby="tutorial-titulo">
      <header class="cabecalho-pagina">
        <span class="rotulo">Guia rápido da plataforma</span>
        <h1 id="tutorial-titulo">Como usar o Protagoniza</h1>
        <p>
          Um passo a passo simples e acolhedor para você aproveitar a orientação profissional, os
          cursos gratuitos, o gerador de currículo e as vagas de emprego no seu ritmo.
        </p>
      </header>

      <section class="painel aviso-ordem-livre" aria-label="Use no seu ritmo">
        <h2>Você escolhe por onde começar</h2>
        <p>
          Não é obrigatório seguir todas as etapas em uma ordem fixa. Se já sabe qual profissão
          deseja, pode ir direto ao perfil e ao plano de estudos; se ainda está decidindo, comece
          pela orientação profissional.
        </p>
        <div class="acoes">
          @if (sessao.authenticated()) {
            <a class="botao" routerLink="/visao-geral">Ir para minha área</a>
            <a class="botao secundario" routerLink="/orientacao">Fazer orientação profissional</a>
          } @else {
            <a class="botao" routerLink="/cadastro">Criar conta gratuita</a>
            <a class="botao secundario" routerLink="/entrar">Já tenho conta</a>
          }
        </div>
      </section>

      <section class="empilhado" aria-labelledby="jornadas-titulo">
        <div>
          <h2 id="jornadas-titulo">Escolha a jornada que mais combina com o seu momento</h2>
          <p class="texto-suave">
            O Protagoniza apoia três momentos diferentes de carreira, sempre com acesso gratuito.
          </p>
        </div>
        <div class="grade-jornadas">
          @for (jornada of jornadas; track jornada.titulo) {
            <article class="painel cartao-jornada">
              <span class="icone-painel"><app-icone [nome]="jornada.icone" /></span>
              <h3>{{ jornada.titulo }}</h3>
              <p>{{ jornada.paraQuem }}</p>
              <p class="texto-suave">{{ jornada.caminhoSugerido }}</p>
              <div class="rodape-cartao">
                <a class="link-acao" [routerLink]="jornada.rota">
                  {{ jornada.rotuloAcao }} <app-icone nome="seta" />
                </a>
              </div>
            </article>
          }
        </div>
      </section>

      <section class="empilhado" aria-labelledby="passos-titulo">
        <div>
          <h2 id="passos-titulo">Passo a passo completo (14 recursos)</h2>
          <p class="texto-suave">
            Consulte apenas o que precisar agora e volte sempre que tiver alguma dúvida.
          </p>
        </div>

        <ol class="lista-passos">
          @for (passo of passos; track passo.numero) {
            <li class="painel cartao-passo">
              <div class="cabecalho-passo">
                <span class="numero-passo" aria-hidden="true">{{ passo.numero }}</span>
                <span class="icone-painel" style="margin-bottom: 0"
                  ><app-icone [nome]="passo.icone"
                /></span>
                <h3>{{ passo.numero }}. {{ passo.titulo }}</h3>
              </div>
              <p>{{ passo.resumo }}</p>
              <p class="exemplo-passo">{{ passo.exemplo }}</p>
              @if (passo.imagem) {
                <figure class="captura-tutorial">
                  <img [src]="passo.imagem" [alt]="passo.altImagem ?? passo.titulo" loading="lazy" />
                  <figcaption>{{ passo.altImagem }}</figcaption>
                </figure>
              }
              <div class="acoes">
                <a class="botao secundario" [routerLink]="passo.rota">
                  {{ passo.rotuloBotao }} <app-icone nome="seta" />
                </a>
                @if (passo.numero === 14) {
                  <a class="link-acao" routerLink="/perfil/excluir-conta">
                    Ir para exclusão de conta <app-icone nome="seta" />
                  </a>
                }
                @if (passo.requerLogin && !sessao.authenticated()) {
                  <span class="nota-login">Requer login gratuito para abrir esta tela.</span>
                }
              </div>
            </li>
          }
        </ol>
      </section>
    </article>
  `,
})
export class PaginaComoUsar {
  protected readonly sessao = inject(Sessao);
  protected readonly jornadas = JORNADAS;
  protected readonly passos = PASSOS;
}
