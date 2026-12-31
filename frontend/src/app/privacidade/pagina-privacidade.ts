import { Component } from '@angular/core';

@Component({
  template: `
    <article class="largura-publica empilhado" aria-labelledby="aviso-titulo">
      <header class="cabecalho-pagina">
        <h1 id="aviso-titulo">Aviso de privacidade</h1>
        <p>
          Este aviso explica como o Protagoniza coleta, utiliza, armazena e exclui dados pessoais
          na plataforma publicada. O documento descreve o funcionamento técnico real da aplicação
          e não constitui declaração de conformidade jurídica integral.
        </p>
      </header>

      <section class="painel">
        <h2>Responsável pelo tratamento e canal de atendimento</h2>
        <p>
          <strong>Responsável pelo tratamento:</strong> Amanda Sá, responsável pelo projeto
          Protagoniza.
        </p>
        <p>
          <strong>Canal de atendimento:</strong>{{ ' ' }}<a href="mailto:protagoniza.carreiras@gmail.com">protagoniza.carreiras&#64;gmail.com</a>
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
          idiomas, competências confirmadas, planos, cursos selecionados e status de acompanhamento
          de estudos, metas e preferências de montagem do currículo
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
          <strong>Registros técnicos de sessão e proteção contra abuso:</strong> para renovar sua
          sessão com segurança (duração máxima de 24 horas) sem interromper o preenchimento, o
          servidor armazena o hash criptográfico (nunca o token em texto puro) dos identificadores
          de sessão rotativos, datas de emissão, expiração e revogação, utilizando cookie
          <code>HttpOnly</code> restrito à plataforma. Também são mantidos contadores técnicos de
          envios de currículo e de consultas diárias à API de vagas para proteção contra abuso e
          preservação da cota compartilhada.
        </p>
      </section>

      <section class="painel">
        <h2>Bases legais de referência (LGPD)</h2>
        <p>
          O tratamento de dados no Protagoniza apoia-se, conforme cada finalidade, nas seguintes
          hipóteses previstas na Lei nº 13.709/2018 (LGPD):
        </p>
        <ul class="lista-simples">
          <li>
            <strong>Execução de serviço solicitado pela usuária:</strong> criação e manutenção da
            conta, autenticação, orientação profissional, plano de desenvolvimento, gestão de metas,
            montagem de currículo e busca de oportunidades.
          </li>
          <li>
            <strong>Consentimento:</strong> preenchimento voluntário de dados opcionais de perfil e
            currículo e envio de arquivo PDF para análise, podendo ser alterados ou excluídos a
            qualquer momento.
          </li>
          <li>
            <strong>Segurança e legítimo interesse operacional:</strong> proteção contra acessos
            indevidos, revogação de sessões, controle de cota de requisições e registros técnicos
            mínimos de operação.
          </li>
          <li>
            <strong>Cumprimento de obrigação legal ou regulatória:</strong> quando aplicável ao
            atendimento de solicitações ou exigências legais.
          </li>
        </ul>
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
        <h2>Serviços externos e transferência internacional de dados</h2>
        <p>
          <strong>Busca integrada de vagas (API Jooble):</strong> a integração REST da Jooble está
          ativa na plataforma. Quando você realiza uma busca em <strong>Oportunidades</strong>, o
          servidor envia à Jooble apenas o termo de busca (profissão desejada ou palavra-chave
          informada), a localização preenchida e o número da página — sem enviar nome, e-mail,
          currículo, gênero ou tempo de afastamento.
        </p>
        <p>
          <strong>Portais externos de cursos e empregos:</strong> os links para cursos gratuitos
          (7 instituições) e buscas em portais de emprego (Indeed, LinkedIn e Jooble) abrem
          diretamente os sites externos responsáveis pela inscrição ou candidatura. Ao abrir uma
          busca externa, o termo e a localização preenchidos seguem no endereço acessado pelo
          navegador. Cada plataforma aplica sua própria política de privacidade.
        </p>
        <p>
          <strong>E-mail transacional e cópias externas criptografadas:</strong> para recuperação de
          senha, o provedor SMTP (Gmail/Google) recebe o endereço de e-mail da destinatária e a
          mensagem com o link temporário. As cópias automáticas de segurança do banco de dados são
          criptografadas (AES-256-CBC com autenticação HMAC-SHA256) antes de sair do servidor e
          armazenadas em Google Drive dedicado ao projeto.
        </p>
        <p>
          <strong>Transferência internacional:</strong> o uso de serviços de terceiros como Jooble
          e Google (SMTP e Google Drive criptografado) pode envolver processamento ou armazenamento
          em servidores localizados fora do Brasil, sujeitos às políticas e salvaguardas dos
          respectivos provedores.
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
          ativas, tokens de recuperação, contadores individuais de uso e registros de controle de
          acesso. O catálogo compartilhado e o contador global agregado de cota diária (sem
          identificação pessoal) permanecem preservados.
        </p>
        <ul class="lista-simples">
          <li>
            <strong>Cópias automáticas de segurança (backups locais e Google Drive criptografado):</strong>
            expiração automática após 30 dias. Eventuais cópias manuais pontuais de pré-atualização
            mantidas no servidor são revisadas e descartadas manualmente após confirmação da
            estabilidade.
          </li>
          <li>
            <strong>Logs técnicos e de acesso (Nginx/containers e proxy reverso):</strong>
            rotacionados por tamanho nos containers (até 3 arquivos de 10 MiB por serviço, sem
            parâmetros de consulta nas URLs registradas pelo Nginx) com meta operacional de
            retenção máxima de 30 dias.
          </li>
          <li>
            <strong>Registros de envio de e-mail sob controle do projeto:</strong> retenção máxima
            de 7 dias (sem registro de senhas ou links de recuperação em logs); registros mantidos
            pelo provedor SMTP seguem a política do próprio provedor.
          </li>
        </ul>
        <p>
          Em caso de restauração de uma cópia de segurança anterior, o registro protegido de
          exclusões (identificadores técnicos) é reaplicado antes da liberação do ambiente,
          evitando que contas excluídas voltem a ficar disponíveis.
        </p>
      </section>

      <section class="painel">
        <h2>Atendimento às solicitações das usuárias</h2>
        <p>
          Você pode consultar, atualizar ou excluir seus dados diretamente na plataforma. Para
          dúvidas, exercício de direitos ou solicitações adicionais sobre seus dados pessoais
          (incluindo informações complementares de identificação da responsável quando necessárias),
          entre em contato pelo canal oficial de atendimento:{{ ' ' }}<a href="mailto:protagoniza.carreiras@gmail.com">protagoniza.carreiras&#64;gmail.com</a>.
        </p>
      </section>
    </article>
  `,
})
export class PaginaPrivacidade {}
