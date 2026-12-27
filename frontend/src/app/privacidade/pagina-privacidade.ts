import { Component } from '@angular/core';

@Component({
  template: `
    <article class="largura-publica empilhado" aria-labelledby="aviso-titulo">
      <header class="cabecalho-pagina">
        <h1 id="aviso-titulo">Aviso de privacidade</h1>
        <p>
          Versão para revisão antes da publicação. Proposta de texto para aprovação da participante
          antes da abertura do cadastro ao público. Este documento descreve o funcionamento técnico
          da plataforma e não constitui declaração de conformidade jurídica integral.
        </p>
      </header>

      <section class="painel">
        <h2>Responsável pelo tratamento e canal de atendimento</h2>
        <p>
          <strong>Responsável:</strong> Amanda Caroline Sá da Silva Santos, responsável pelo
          Protagoniza.
        </p>
        <p>
          <strong>Canal de atendimento:</strong>
          <a href="mailto:protagoniza.carreiras@gmail.com">protagoniza.carreiras&#64;gmail.com</a>
        </p>
        <p>
          O cadastro aberto ao público será liberado somente após a validação das pendências
          operacionais e de segurança do ambiente de produção.
        </p>
      </section>

      <section class="painel">
        <h2>Dados pessoais coletados e finalidades</h2>
        <p>
          <strong>Dados obrigatórios para conta e acesso:</strong> nome, e-mail e senha (armazenada
          exclusivamente em forma de hash PBKDF2-HMAC-SHA256, nunca em texto puro), utilizados para
          criar, autenticar e proteger sua conta.
        </p>
        <p>
          <strong>Dados opcionais do perfil e acompanhamento:</strong> situação profissional, tempo
          de afastamento do mercado (opcional; ausência não impede nenhuma jornada e não filtra
          vagas), área profissional anterior, área e profissão desejadas, disponibilidade semanal de
          estudo, experiências profissionais, formação acadêmica, cursos e certificações pessoais,
          idiomas, competências confirmadas, planos, metas e preferências de montagem do currículo
          (modelo selecionado, telefone/cidade opcionais, objetivo, resumo, links profissionais e
          seções visíveis). Esses dados são usados para montar seu plano de desenvolvimento
          personalizado, acompanhar seu progresso e gerar seu currículo sob demanda.
        </p>
        <p>
          <strong>Questionário de orientação profissional:</strong> as respostas às 24 perguntas, o
          progresso do preenchimento (etapa atual e estado de revisão) e o último resultado de
          afinidade nas 8 áreas ficam salvos na sua conta para permitir retomar o preenchimento,
          revisar alternativas e consultar suas afinidades em novos acessos. Você pode reiniciar o
          questionário a qualquer momento. O resultado serve apenas para explorar caminhos
          profissionais; não constitui diagnóstico psicológico nem garantia de aptidão ou sucesso
          profissional.
        </p>
        <p>
          <strong>Registros técnicos de gerenciamento de sessão:</strong> para renovar sua sessão
          com segurança sem interromper o preenchimento, o servidor armazena o hash criptográfico
          (nunca o token em texto puro) dos identificadores de sessão rotativos, datas de emissão,
          expiração e revogação, utilizando cookie <code>HttpOnly</code> restrito à plataforma.
        </p>
      </section>

      <section class="painel">
        <h2>Processamento e descarte de currículos PDF</h2>
        <p>
          O arquivo PDF enviado (até 2 MiB e 10 páginas com texto selecionável) é utilizado apenas
          durante a análise para sugerir competências do catálogo e estruturar informações
          profissionais para revisão. O arquivo original não é armazenado permanentemente e o texto
          extraído é descartado ao término do processamento, sem registro em logs. Permanecem no
          perfil somente as competências, experiências, formações, certificações e idiomas que
          você confirmar e salvar. Os currículos exportados em PDF na área <strong>Meu currículo</strong>
          também são gerados sob demanda em memória e não ficam armazenados no servidor.
        </p>
      </section>

      <section class="painel">
        <h2>Exclusão da conta e prazos de retenção</h2>
        <p>
          Na área de perfil, escolha <strong>Excluir minha conta</strong>, confirme a decisão e
          informe sua senha atual. A exclusão encerra imediatamente a sessão e elimina, em operação
          transacional na base ativa, sua conta, perfil, experiências, formação acadêmica,
          certificações pessoais, idiomas, preferências de currículo, competências pessoais,
          respostas e resultados do questionário vocacional, planos, metas, progresso, sessões
          ativas, tokens de recuperação e registros de controle de acesso. O
          catálogo compartilhado de áreas, profissões, competências e cursos permanece preservado.
        </p>
        <ul class="lista-simples">
          <li><strong>Cópias de segurança (backups):</strong> retenção máxima de 30 dias.</li>
          <li><strong>Logs de acesso do Nginx:</strong> retenção máxima de 30 dias (IP, método, caminho sem parâmetros de consulta, status HTTP e tamanho da resposta).</li>
          <li><strong>Registros de envio de e-mail sob controle do projeto:</strong> retenção máxima de 7 dias; registros mantidos pelo provedor SMTP seguem a política do próprio provedor.</li>
        </ul>
        <p>
          Em caso de restauração de uma cópia de segurança anterior, as exclusões de contas
          registradas são reaplicadas antes da liberação do ambiente, evitando que contas excluídas
          voltem a ficar disponíveis.
        </p>
      </section>

      <section class="painel">
        <h2>Plataformas externas de cursos e empregos</h2>
        <p>
          Os links de cursos gratuitos e de busca em portais de emprego (Indeed, LinkedIn e Jooble)
          abrem diretamente os sites externos responsáveis pela inscrição ou candidatura. Ao abrir
          uma busca externa, o termo e a localização preenchidos seguem no endereço acessado pelo
          navegador. Cada plataforma aplica sua própria política de privacidade.
        </p>
        <p>
          Caso a integração REST da Jooble seja ativada futuramente, o servidor enviará apenas o
          nome da profissão desejada, a localização informada e os parâmetros de paginação (sem
          nome, e-mail, gênero ou tempo de afastamento). Para recuperação de senha, o provedor SMTP
          recebe o endereço de e-mail da destinatária e a mensagem com o link temporário.
        </p>
      </section>

      <section class="painel">
        <h2>Atendimento às solicitações das usuárias</h2>
        <p>
          Você pode consultar, atualizar ou excluir seus dados diretamente na plataforma. Para
          dúvidas ou solicitações adicionais sobre seus dados pessoais, entre em contato pelo canal
          oficial de atendimento:
          <a href="mailto:protagoniza.carreiras@gmail.com">protagoniza.carreiras&#64;gmail.com</a>.
        </p>
      </section>
    </article>
  `,
})
export class PaginaPrivacidade {}
