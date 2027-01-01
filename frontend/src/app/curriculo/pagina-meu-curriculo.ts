import { HttpErrorResponse } from '@angular/common/http';
import { Component, DestroyRef, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { finalize } from 'rxjs';
import {
  ApiHistoricoProfissional,
  CertificacaoPessoal,
  ConfiguracaoCurriculo,
  DadosMeuCurriculo,
  FormacaoAcademica,
  IdiomaUsuaria,
  ModeloCurriculo,
  NivelFormacao,
  NivelIdioma,
  SituacaoFormacao,
} from '../perfil/history-api';

type AbaCurriculo = 'dados' | 'formacao' | 'visualizar';

@Component({
  imports: [FormsModule, RouterLink],
  template: `
    <header class="cabecalho-pagina">
      <h1>Meu currículo</h1>
      <p>
        Monte seu currículo profissional com os dados já cadastrados no Protagoniza, personalize as
        seções e exporte em PDF com texto selecionável.
      </p>
    </header>

    @if (carregando()) {
      <p role="status">Carregando dados do seu currículo…</p>
    }

    @if (erro()) {
      <p role="alert">{{ erro() }}</p>
    }
    @if (sucesso()) {
      <p class="aviso sucesso" role="status">{{ sucesso() }}</p>
    }

    @if (dados(); as atual) {
      <div class="abas-curriculo" role="tablist" aria-label="Etapas do currículo">
        <button
          type="button"
          role="tab"
          [attr.aria-selected]="aba() === 'dados'"
          [class.ativa]="aba() === 'dados'"
          (click)="aba.set('dados')"
        >
          1. Dados e personalização
        </button>
        <button
          type="button"
          role="tab"
          [attr.aria-selected]="aba() === 'formacao'"
          [class.ativa]="aba() === 'formacao'"
          (click)="aba.set('formacao')"
        >
          2. Formação, certificações e idiomas
        </button>
        <button
          type="button"
          role="tab"
          [attr.aria-selected]="aba() === 'visualizar'"
          [class.ativa]="aba() === 'visualizar'"
          (click)="aba.set('visualizar')"
        >
          3. Modelo, visualização e PDF
        </button>
      </div>

      @if (aba() === 'dados') {
        <div class="empilhado">
          <section class="painel">
            <h2>Contato e links profissionais (opcionais)</h2>
            <p class="texto-suave">
              Nome e e-mail vêm do seu perfil. Não solicitamos foto, idade, gênero, estado civil,
              CPF ou endereço residencial completo.
            </p>
            <div class="grade-campos-exp">
              <div>
                <label for="cv-phone">Telefone (opcional)</label>
                <input id="cv-phone" type="text" maxlength="40" [(ngModel)]="cfg.phone" placeholder="(11) 99999-0000" />
              </div>
              <div>
                <label for="cv-city">Cidade e estado (opcional)</label>
                <input id="cv-city" type="text" maxlength="100" [(ngModel)]="cfg.cityState" placeholder="São Paulo - SP" />
              </div>
              <div>
                <label for="cv-linkedin">LinkedIn (opcional)</label>
                <input id="cv-linkedin" type="url" maxlength="300" [(ngModel)]="cfg.linkedinUrl" placeholder="https://linkedin.com/in/..." />
              </div>
              <div>
                <label for="cv-github">GitHub (opcional)</label>
                <input id="cv-github" type="url" maxlength="300" [(ngModel)]="cfg.githubUrl" placeholder="https://github.com/..." />
              </div>
              <div>
                <label for="cv-portfolio">Portfólio (opcional)</label>
                <input id="cv-portfolio" type="url" maxlength="300" [(ngModel)]="cfg.portfolioUrl" placeholder="https://..." />
              </div>
            </div>
            <div class="checks-inline">
              <label class="check"><input type="checkbox" [(ngModel)]="cfg.includeEmail" /> Exibir e-mail</label>
              <label class="check"><input type="checkbox" [(ngModel)]="cfg.includePhone" /> Exibir telefone</label>
              <label class="check"><input type="checkbox" [(ngModel)]="cfg.includeLocation" /> Exibir cidade/UF</label>
              <label class="check"><input type="checkbox" [(ngModel)]="cfg.includeLinks" /> Exibir links</label>
            </div>
          </section>

          <section class="painel">
            <h2>Objetivo e resumo profissional</h2>
            <label for="cv-objective">Objetivo profissional</label>
            <input id="cv-objective" type="text" maxlength="400" [(ngModel)]="cfg.objective" />

            <div class="assistente-escrita">
              <p><strong>Assistente de escrita (modelos editáveis):</strong></p>
              <p class="texto-suave">
                Gere uma estrutura inicial usando apenas seus dados confirmados no perfil e edite
                livremente. Não substitui sua revisão pessoal.
              </p>
              <div class="acoes-inline">
                <button type="button" class="secundario" (click)="aplicarModeloResumo('primeiro')">
                  Modelo: Primeiro emprego
                </button>
                <button type="button" class="secundario" (click)="aplicarModeloResumo('retorno')">
                  Modelo: Retorno ao mercado
                </button>
                <button type="button" class="secundario" (click)="aplicarModeloResumo('transicao')">
                  Modelo: Transição de carreira
                </button>
              </div>
            </div>

            <label for="cv-summary">Resumo profissional</label>
            <textarea id="cv-summary" rows="4" maxlength="1500" [(ngModel)]="cfg.summary"></textarea>

            <div class="checks-inline">
              <label class="check"><input type="checkbox" [(ngModel)]="cfg.includeObjective" /> Incluir objetivo</label>
              <label class="check"><input type="checkbox" [(ngModel)]="cfg.includeSummary" /> Incluir resumo</label>
            </div>
          </section>

          <section class="painel">
            <h2>Seções e itens incluídos</h2>
            <p class="texto-suave">Seções vazias são ocultadas automaticamente no currículo final.</p>
            <div class="checks-inline">
              <label class="check"><input type="checkbox" [(ngModel)]="cfg.includeExperiences" /> Experiências ({{ atual.experiences.length }})</label>
              <label class="check"><input type="checkbox" [(ngModel)]="cfg.includeEducations" /> Formação ({{ atual.educations.length }})</label>
              <label class="check"><input type="checkbox" [(ngModel)]="cfg.includeSkills" /> Competências ({{ atual.skills.length }})</label>
              <label class="check"><input type="checkbox" [(ngModel)]="cfg.includeCertifications" /> Certificações ({{ atual.certifications.length }})</label>
              <label class="check"><input type="checkbox" [(ngModel)]="cfg.includeLanguages" /> Idiomas ({{ atual.languages.length }})</label>
              <label class="check"><input type="checkbox" [(ngModel)]="cfg.includeProjects" /> Projetos</label>
            </div>

            @if (cfg.includeExperiences && atual.experiences.length > 0) {
              <div class="subbloco-selecao">
                <h3>Selecionar experiências relevantes</h3>
                <p class="texto-suave">
                  Dica para descrever experiências: informe atividades realizadas, ferramentas,
                  responsabilidades e contribuições para a equipe.
                  <a routerLink="/perfil/experiencias">Editar experiências</a>
                </p>
                @for (exp of atual.experiences; track exp.id) {
                  <label class="check">
                    <input
                      type="checkbox"
                      [checked]="experienciaSelecionada(exp.id)"
                      (change)="alternarExperiencia(exp.id)"
                    />
                    {{ exp.role }}{{ exp.organization ? ' — ' + exp.organization : '' }}
                  </label>
                }
              </div>
            }

            @if (cfg.includeSkills && atual.skills.length > 0) {
              <div class="subbloco-selecao">
                <h3>Selecionar competências relevantes</h3>
                <div class="checks-inline">
                  @for (skill of atual.skills; track skill.id) {
                    <label class="check">
                      <input
                        type="checkbox"
                        [checked]="competenciaSelecionada(skill.id)"
                        (change)="alternarCompetencia(skill.id)"
                      />
                      {{ skill.name }}
                    </label>
                  }
                </div>
              </div>
            }

            @if (cfg.includeProjects) {
              <div class="subbloco-selecao">
                <label for="cv-projects">Projetos profissionais, acadêmicos ou voluntários (opcional)</label>
                <textarea id="cv-projects" rows="3" maxlength="3000" [(ngModel)]="cfg.projectsText"></textarea>
              </div>
            }

            <div class="acoes-inline">
              <button type="button" [disabled]="salvando()" (click)="salvarConfiguracao()">
                Salvar configuração
              </button>
              <button type="button" class="secundario" (click)="aba.set('visualizar')">
                Visualizar currículo
              </button>
            </div>
          </section>
        </div>
      }

      @if (aba() === 'formacao') {
        <div class="empilhado">
          <p class="aviso" role="note">
            Todas as seções desta etapa são opcionais. Seções que permanecerem vazias não aparecem
            no currículo exportado em PDF.
          </p>
          <section class="painel">
            <h2>Formação acadêmica</h2>
            <p class="texto-suave">
              Informe sua escolaridade, cursos técnicos, graduação ou pós-graduação, incluindo
              formações em andamento.
            </p>
            <div class="grade-campos-exp">
              <div>
                <label for="edu-inst">Instituição</label>
                <input
                  id="edu-inst"
                  type="text"
                  maxlength="150"
                  placeholder="Ex.: Instituto Federal, Universidade Estadual"
                  [(ngModel)]="novaFormacao.institution"
                />
              </div>
              <div>
                <label for="edu-course">Curso</label>
                <input
                  id="edu-course"
                  type="text"
                  maxlength="150"
                  placeholder="Ex.: Técnico em Administração, Análise de Sistemas"
                  [(ngModel)]="novaFormacao.course"
                />
              </div>
              <div>
                <label for="edu-level">Nível</label>
                <select id="edu-level" [(ngModel)]="novaFormacao.level">
                  <option value="ENSINO_MEDIO">Ensino Médio</option>
                  <option value="TECNICO">Técnico</option>
                  <option value="GRADUACAO">Graduação</option>
                  <option value="POS_GRADUACAO">Pós-graduação</option>
                  <option value="MESTRADO">Mestrado</option>
                  <option value="DOUTORADO">Doutorado</option>
                  <option value="OUTRO">Outro</option>
                </select>
              </div>
              <div>
                <label for="edu-status">Situação</label>
                <select id="edu-status" [(ngModel)]="novaFormacao.status">
                  <option value="CONCLUIDO">Concluído</option>
                  <option value="EM_ANDAMENTO">Em andamento</option>
                  <option value="INTERROMPIDO">Interrompido</option>
                </select>
              </div>
              <div>
                <label for="edu-start">Início (opcional)</label>
                <input id="edu-start" type="date" [(ngModel)]="novaFormacao.startedOn" />
              </div>
              <div>
                <label for="edu-end">Conclusão (opcional)</label>
                <input id="edu-end" type="date" [(ngModel)]="novaFormacao.endedOn" />
              </div>
            </div>
            <button type="button" [disabled]="salvando()" (click)="adicionarFormacao()">
              Adicionar formação
            </button>
            @if (atual.educations.length === 0) {
              <p class="texto-suave">
                Nenhuma formação cadastrada. Se preferir, você pode pular esta seção — ela só
                aparece no PDF se você adicionar ao menos um item.
              </p>
            } @else {
              <ul class="lista-simples">
                @for (item of atual.educations; track item.id) {
                  <li class="linha-lista">
                    <span><strong>{{ item.course }}</strong> — {{ item.institution }} ({{ rotuloNivel(item.level) }} • {{ rotuloSituacao(item.status) }})</span>
                    <button type="button" class="secundario" (click)="removerFormacao(item.id)">Remover</button>
                  </li>
                }
              </ul>
            }
          </section>

          <section class="painel">
            <h2>Cursos e certificações pessoais</h2>
            <p class="texto-suave">
              Adicione cursos que você já concluiu. Se concluiu um curso pelo seu plano de estudos,
              também poderá incluí-lo no currículo. Cursos recomendados no catálogo não são
              adicionados automaticamente.
            </p>
            <div class="grade-campos-exp">
              <div>
                <label for="cert-name">Nome do curso ou certificação</label>
                <input
                  id="cert-name"
                  type="text"
                  maxlength="180"
                  placeholder="Ex.: Excel Básico, Fundamentos de Python"
                  [(ngModel)]="novaCertificacao.name"
                />
              </div>
              <div>
                <label for="cert-inst">Instituição (opcional)</label>
                <input
                  id="cert-inst"
                  type="text"
                  maxlength="150"
                  placeholder="Ex.: Fundação Bradesco, EV.G, IFRS"
                  [(ngModel)]="novaCertificacao.institution"
                />
              </div>
              <div>
                <label for="cert-hours">Carga horária em horas (opcional)</label>
                <input id="cert-hours" type="number" min="1" max="10000" [(ngModel)]="novaCertificacao.workloadHours" />
              </div>
              <div>
                <label for="cert-date">Data de conclusão (opcional)</label>
                <input id="cert-date" type="date" [(ngModel)]="novaCertificacao.completedOn" />
              </div>
              <div>
                <label for="cert-url">Link da credencial (opcional)</label>
                <input id="cert-url" type="url" maxlength="500" [(ngModel)]="novaCertificacao.credentialUrl" placeholder="https://..." />
              </div>
            </div>
            <button type="button" [disabled]="salvando()" (click)="adicionarCertificacao()">
              Adicionar certificação
            </button>
            @if (atual.certifications.length === 0) {
              <p class="texto-suave">
                Nenhuma certificação pessoal cadastrada. Esta seção é opcional e só aparece no PDF
                quando preenchida.
              </p>
            } @else {
              <ul class="lista-simples">
                @for (item of atual.certifications; track item.id) {
                  <li class="linha-lista">
                    <span>
                      <strong>{{ item.name }}</strong>
                      {{ item.institution ? ' — ' + item.institution : '' }}
                      {{ item.workloadHours ? ' (' + item.workloadHours + 'h)' : '' }}
                    </span>
                    <button type="button" class="secundario" (click)="removerCertificacao(item.id)">Remover</button>
                  </li>
                }
              </ul>
            }
          </section>

          <section class="painel">
            <h2>Idiomas</h2>
            <p class="texto-suave">
              Informe os idiomas que você conhece e o nível que melhor representa seu conhecimento.
            </p>
            <div class="grade-campos-exp">
              <div>
                <label for="lang-name">Idioma</label>
                <input
                  id="lang-name"
                  type="text"
                  maxlength="80"
                  [(ngModel)]="novoIdioma.language"
                  placeholder="Ex.: Inglês, Espanhol, Libras"
                />
              </div>
              <div>
                <label for="lang-level">Nível informado</label>
                <select id="lang-level" [(ngModel)]="novoIdioma.proficiency">
                  <option value="BASICO">Básico</option>
                  <option value="INTERMEDIARIO">Intermediário</option>
                  <option value="AVANCADO">Avançado</option>
                  <option value="FLUENTE">Fluente</option>
                  <option value="NATIVO">Nativo</option>
                </select>
              </div>
            </div>
            <button type="button" [disabled]="salvando()" (click)="adicionarIdioma()">
              Adicionar idioma
            </button>
            @if (atual.languages.length === 0) {
              <p class="texto-suave">
                Nenhum idioma cadastrado. Esta seção é opcional e não aparece no PDF se permanecer
                vazia.
              </p>
            } @else {
              <ul class="lista-simples">
                @for (item of atual.languages; track item.id) {
                  <li class="linha-lista">
                    <span><strong>{{ item.language }}</strong> — {{ rotuloIdioma(item.proficiency) }}</span>
                    <button type="button" class="secundario" (click)="removerIdioma(item.id)">Remover</button>
                  </li>
                }
              </ul>
            }
          </section>
        </div>
      }

      @if (aba() === 'visualizar') {
        <div class="empilhado">
          <section class="painel">
            <h2>Escolha o modelo visual</h2>
            <div class="grade-modelos-cv">
              <label class="cartao-modelo" [class.selecionado]="cfg.template === 'PROFISSIONAL_ATS'">
                <input type="radio" name="modelo-cv" value="PROFISSIONAL_ATS" [(ngModel)]="cfg.template" />
                <strong>Profissional / ATS</strong>
                <span class="texto-suave">Coluna única, tipografia limpa e leitura direta para sistemas de triagem.</span>
              </label>
              <label class="cartao-modelo" [class.selecionado]="cfg.template === 'MODERNO'">
                <input type="radio" name="modelo-cv" value="MODERNO" [(ngModel)]="cfg.template" />
                <strong>Moderno</strong>
                <span class="texto-suave">Hierarquia tipográfica clara com detalhes discretos na identidade roxa.</span>
              </label>
              <label class="cartao-modelo" [class.selecionado]="cfg.template === 'PRIMEIRO_EMPREGO'">
                <input type="radio" name="modelo-cv" value="PRIMEIRO_EMPREGO" [(ngModel)]="cfg.template" />
                <strong>Primeiro emprego</strong>
                <span class="texto-suave">Destaca objetivo, formação, competências, cursos e projetos sem exigir experiência prévia.</span>
              </label>
            </div>
            <div class="acoes-inline">
              <button type="button" [disabled]="salvando()" (click)="salvarConfiguracao()">
                Salvar configuração
              </button>
              <button type="button" class="secundario" (click)="alternarPrevia()">
                {{ mostrarPrevia() ? 'Ocultar pré-visualização' : 'Visualizar currículo' }}
              </button>
              <button type="button" [disabled]="exportando()" (click)="baixarPdf()">
                {{ exportando() ? 'Gerando PDF…' : 'Baixar PDF' }}
              </button>
            </div>
            <p class="texto-suave">
              O PDF é gerado em formato A4 com texto selecionável sob demanda e não fica armazenado
              no servidor.
            </p>
          </section>

          @if (mostrarPrevia()) {
            <section class="previa-a4" [attr.data-modelo]="cfg.template" aria-label="Pré-visualização do currículo">
              <header class="previa-cabecalho">
                <h2>{{ atual.name }}</h2>
                <p class="previa-contatos">{{ contatosPrevia().join('  |  ') }}</p>
                @if (linksPrevia().length > 0) {
                  <p class="previa-links">{{ linksPrevia().join('  |  ') }}</p>
                }
              </header>

              @if (cfg.includeObjective && cfg.objective) {
                <section class="previa-secao">
                  <h3>Objetivo profissional</h3>
                  <p>{{ cfg.objective }}</p>
                </section>
              }
              @if (cfg.includeSummary && cfg.summary) {
                <section class="previa-secao">
                  <h3>Resumo profissional</h3>
                  <p>{{ cfg.summary }}</p>
                </section>
              }

              @if (cfg.template === 'PRIMEIRO_EMPREGO') {
                @if (cfg.includeEducations && atual.educations.length > 0) {
                  <section class="previa-secao">
                    <h3>Formação acadêmica</h3>
                    @for (f of atual.educations; track f.id) {
                      <p><strong>{{ f.course }}</strong> ({{ rotuloNivel(f.level) }}) — {{ f.institution }} • {{ rotuloSituacao(f.status) }}</p>
                    }
                  </section>
                }
                @if (cfg.includeSkills && competenciasPrevia().length > 0) {
                  <section class="previa-secao">
                    <h3>Competências</h3>
                    <p>{{ competenciasPrevia().join(' • ') }}</p>
                  </section>
                }
              }

              @if (cfg.includeExperiences && experienciasPrevia().length > 0) {
                <section class="previa-secao">
                  <h3>Experiência profissional</h3>
                  @for (e of experienciasPrevia(); track e.id) {
                    <div class="previa-item">
                      <strong>{{ e.role }}{{ e.organization ? ' — ' + e.organization : '' }}</strong>
                      @if (e.description) {
                        <p>{{ e.description }}</p>
                      }
                    </div>
                  }
                </section>
              }

              @if (cfg.template !== 'PRIMEIRO_EMPREGO') {
                @if (cfg.includeEducations && atual.educations.length > 0) {
                  <section class="previa-secao">
                    <h3>Formação acadêmica</h3>
                    @for (f of atual.educations; track f.id) {
                      <p><strong>{{ f.course }}</strong> ({{ rotuloNivel(f.level) }}) — {{ f.institution }} • {{ rotuloSituacao(f.status) }}</p>
                    }
                  </section>
                }
                @if (cfg.includeSkills && competenciasPrevia().length > 0) {
                  <section class="previa-secao">
                    <h3>Competências</h3>
                    <p>{{ competenciasPrevia().join(' • ') }}</p>
                  </section>
                }
              }

              @if (cfg.includeCertifications && atual.certifications.length > 0) {
                <section class="previa-secao">
                  <h3>Cursos e certificações</h3>
                  @for (c of atual.certifications; track c.id) {
                    <p>• {{ c.name }}{{ c.institution ? ' — ' + c.institution : '' }}{{ c.workloadHours ? ' (' + c.workloadHours + 'h)' : '' }}</p>
                  }
                </section>
              }
              @if (cfg.includeLanguages && atual.languages.length > 0) {
                <section class="previa-secao">
                  <h3>Idiomas</h3>
                  <p>{{ idiomasPrevia().join(' • ') }}</p>
                </section>
              }
              @if (cfg.includeProjects && cfg.projectsText) {
                <section class="previa-secao">
                  <h3>Projetos</h3>
                  <p>{{ cfg.projectsText }}</p>
                </section>
              }
            </section>
          }
        </div>
      }
    }
  `,
})
export class PaginaMeuCurriculo {
  private readonly api = inject(ApiHistoricoProfissional);
  private readonly destruicao = inject(DestroyRef);

  protected readonly aba = signal<AbaCurriculo>('dados');
  protected readonly dados = signal<DadosMeuCurriculo | null>(null);
  protected readonly carregando = signal(false);
  protected readonly salvando = signal(false);
  protected readonly exportando = signal(false);
  protected readonly mostrarPrevia = signal(true);
  protected readonly erro = signal('');
  protected readonly sucesso = signal('');

  protected cfg: ConfiguracaoCurriculo = {
    template: 'PROFISSIONAL_ATS',
    phone: '',
    cityState: '',
    objective: '',
    summary: '',
    linkedinUrl: '',
    githubUrl: '',
    portfolioUrl: '',
    projectsText: '',
    includeEmail: true,
    includePhone: true,
    includeLocation: true,
    includeObjective: true,
    includeSummary: true,
    includeExperiences: true,
    includeEducations: true,
    includeSkills: true,
    includeCertifications: true,
    includeLanguages: true,
    includeLinks: true,
    includeProjects: false,
    selectedExperienceIds: null,
    selectedSkillIds: null,
  };

  protected novaFormacao = {
    institution: '',
    course: '',
    level: 'GRADUACAO' as NivelFormacao,
    status: 'CONCLUIDO' as SituacaoFormacao,
    startedOn: '',
    endedOn: '',
  };

  protected novaCertificacao = {
    name: '',
    institution: '',
    workloadHours: null as number | null,
    completedOn: '',
    credentialUrl: '',
  };

  protected novoIdioma = {
    language: '',
    proficiency: 'INTERMEDIARIO' as NivelIdioma,
  };

  protected readonly contatosPrevia = computed(() => {
    const atual = this.dados();
    if (!atual) return [];
    const lista: string[] = [];
    if (this.cfg.includeEmail && atual.email) lista.push(atual.email);
    if (this.cfg.includePhone && this.cfg.phone?.trim()) lista.push(this.cfg.phone.trim());
    if (this.cfg.includeLocation && this.cfg.cityState?.trim()) lista.push(this.cfg.cityState.trim());
    return lista;
  });

  protected readonly linksPrevia = computed(() => {
    if (!this.cfg.includeLinks) return [];
    return [this.cfg.linkedinUrl, this.cfg.githubUrl, this.cfg.portfolioUrl]
      .map((l) => l?.trim() ?? '')
      .filter((l) => l.length > 0);
  });

  protected readonly experienciasPrevia = computed(() => {
    const atual = this.dados();
    if (!atual) return [];
    const filtro = this.cfg.selectedExperienceIds;
    return filtro === null ? atual.experiences : atual.experiences.filter((e) => filtro.includes(e.id));
  });

  protected readonly competenciasPrevia = computed(() => {
    const atual = this.dados();
    if (!atual) return [];
    const filtro = this.cfg.selectedSkillIds;
    const lista = filtro === null ? atual.skills : atual.skills.filter((s) => filtro.includes(s.id));
    return lista.map((s) => s.name);
  });

  protected readonly idiomasPrevia = computed(() =>
    (this.dados()?.languages ?? []).map((l) => `${l.language} (${this.rotuloIdioma(l.proficiency)})`),
  );

  constructor() {
    this.carregar();
  }

  protected carregar(): void {
    this.erro.set('');
    this.carregando.set(true);
    this.api
      .consultarMeuCurriculo()
      .pipe(
        takeUntilDestroyed(this.destruicao),
        finalize(() => this.carregando.set(false)),
      )
      .subscribe({
        next: (res) => {
          this.dados.set(res);
          this.cfg = {
            ...res.config,
            phone: res.config.phone ?? '',
            cityState: res.config.cityState ?? '',
            objective: res.config.objective ?? '',
            summary: res.config.summary ?? '',
            linkedinUrl: res.config.linkedinUrl ?? '',
            githubUrl: res.config.githubUrl ?? '',
            portfolioUrl: res.config.portfolioUrl ?? '',
            projectsText: res.config.projectsText ?? '',
          };
        },
        error: () => this.erro.set('Não foi possível carregar os dados do currículo.'),
      });
  }

  protected experienciaSelecionada(id: number): boolean {
    return this.cfg.selectedExperienceIds === null || this.cfg.selectedExperienceIds.includes(id);
  }

  protected alternarExperiencia(id: number): void {
    const todos = (this.dados()?.experiences ?? []).map((e) => e.id);
    const atual = new Set(this.cfg.selectedExperienceIds ?? todos);
    if (atual.has(id)) atual.delete(id);
    else atual.add(id);
    this.cfg.selectedExperienceIds = [...atual];
  }

  protected competenciaSelecionada(id: number): boolean {
    return this.cfg.selectedSkillIds === null || this.cfg.selectedSkillIds.includes(id);
  }

  protected alternarCompetencia(id: number): void {
    const todos = (this.dados()?.skills ?? []).map((s) => s.id);
    const atual = new Set(this.cfg.selectedSkillIds ?? todos);
    if (atual.has(id)) atual.delete(id);
    else atual.add(id);
    this.cfg.selectedSkillIds = [...atual];
  }

  protected aplicarModeloResumo(tipo: 'primeiro' | 'retorno' | 'transicao'): void {
    const atual = this.dados();
    const profissao = atual?.desiredProfessionName ?? 'minha área profissional de interesse';
    const habilidades = (atual?.skills ?? []).slice(0, 4).map((s) => s.name).join(', ');
    const trechoSkills = habilidades ? ` Com foco em competências como ${habilidades}.` : '';
    if (tipo === 'primeiro') {
      this.cfg.summary = `Em busca da primeira oportunidade profissional para atuar em ${profissao}.${trechoSkills} Comprometida com aprendizado contínuo, organização e trabalho em equipe.`;
    } else if (tipo === 'retorno') {
      this.cfg.summary = `Profissional em processo de recolocação para atuar em ${profissao}.${trechoSkills} Disponível para contribuir com dedicação, responsabilidade e atualização constante.`;
    } else {
      this.cfg.summary = `Profissional em transição de carreira para atuar em ${profissao}.${trechoSkills} Aplicando vivências anteriores e novos conhecimentos em projetos práticos.`;
    }
  }

  protected salvarConfiguracao(): void {
    this.erro.set('');
    this.sucesso.set('');
    this.salvando.set(true);
    this.api
      .salvarConfiguracaoCurriculo(this.normalizarConfig())
      .pipe(
        takeUntilDestroyed(this.destruicao),
        finalize(() => this.salvando.set(false)),
      )
      .subscribe({
        next: () => this.sucesso.set('Configuração do currículo salva com sucesso.'),
        error: (err: HttpErrorResponse) =>
          this.erro.set(err.error?.detail ?? 'Não foi possível salvar a configuração do currículo.'),
      });
  }

  protected alternarPrevia(): void {
    this.mostrarPrevia.update((v) => !v);
  }

  protected baixarPdf(): void {
    this.erro.set('');
    this.sucesso.set('');
    this.exportando.set(true);
    this.api
      .exportarCurriculoPdf(this.normalizarConfig())
      .pipe(
        takeUntilDestroyed(this.destruicao),
        finalize(() => this.exportando.set(false)),
      )
      .subscribe({
        next: (blob) => {
          const url = URL.createObjectURL(blob);
          const link = document.createElement('a');
          link.href = url;
          link.download = 'curriculo-protagoniza.pdf';
          link.click();
          URL.revokeObjectURL(url);
          this.sucesso.set('PDF gerado com sucesso.');
        },
        error: () => this.erro.set('Não foi possível gerar o PDF do currículo. Verifique os links e tente novamente.'),
      });
  }

  protected adicionarFormacao(): void {
    if (!this.novaFormacao.institution.trim() || !this.novaFormacao.course.trim()) {
      this.erro.set('Informe a instituição e o curso da formação acadêmica.');
      return;
    }
    this.erro.set('');
    this.salvando.set(true);
    this.api
      .salvarFormacao({
        institution: this.novaFormacao.institution.trim(),
        course: this.novaFormacao.course.trim(),
        level: this.novaFormacao.level,
        status: this.novaFormacao.status,
        startedOn: this.novaFormacao.startedOn || null,
        endedOn: this.novaFormacao.endedOn || null,
      })
      .pipe(
        takeUntilDestroyed(this.destruicao),
        finalize(() => this.salvando.set(false)),
      )
      .subscribe({
        next: (criada: FormacaoAcademica) => {
          this.dados.update((d) => (d ? { ...d, educations: [criada, ...d.educations] } : d));
          this.novaFormacao = { institution: '', course: '', level: 'GRADUACAO', status: 'CONCLUIDO', startedOn: '', endedOn: '' };
          this.sucesso.set('Formação adicionada.');
        },
        error: (err: HttpErrorResponse) => this.erro.set(err.error?.detail ?? 'Não foi possível salvar a formação.'),
      });
  }

  protected removerFormacao(id: number): void {
    this.api.removerFormacao(id).pipe(takeUntilDestroyed(this.destruicao)).subscribe({
      next: () => this.dados.update((d) => (d ? { ...d, educations: d.educations.filter((e) => e.id !== id) } : d)),
      error: () => this.erro.set('Não foi possível remover a formação.'),
    });
  }

  protected adicionarCertificacao(): void {
    if (!this.novaCertificacao.name.trim()) {
      this.erro.set('Informe o nome do curso ou certificação.');
      return;
    }
    this.erro.set('');
    this.salvando.set(true);
    this.api
      .salvarCertificacao({
        name: this.novaCertificacao.name.trim(),
        institution: this.novaCertificacao.institution.trim() || null,
        workloadHours: this.novaCertificacao.workloadHours || null,
        completedOn: this.novaCertificacao.completedOn || null,
        credentialUrl: this.novaCertificacao.credentialUrl.trim() || null,
      })
      .pipe(
        takeUntilDestroyed(this.destruicao),
        finalize(() => this.salvando.set(false)),
      )
      .subscribe({
        next: (criada: CertificacaoPessoal) => {
          this.dados.update((d) => (d ? { ...d, certifications: [criada, ...d.certifications] } : d));
          this.novaCertificacao = { name: '', institution: '', workloadHours: null, completedOn: '', credentialUrl: '' };
          this.sucesso.set('Certificação adicionada.');
        },
        error: (err: HttpErrorResponse) => this.erro.set(err.error?.detail ?? 'Não foi possível salvar a certificação.'),
      });
  }

  protected removerCertificacao(id: number): void {
    this.api.removerCertificacao(id).pipe(takeUntilDestroyed(this.destruicao)).subscribe({
      next: () => this.dados.update((d) => (d ? { ...d, certifications: d.certifications.filter((c) => c.id !== id) } : d)),
      error: () => this.erro.set('Não foi possível remover a certificação.'),
    });
  }

  protected adicionarIdioma(): void {
    if (!this.novoIdioma.language.trim()) {
      this.erro.set('Informe o idioma.');
      return;
    }
    this.erro.set('');
    this.salvando.set(true);
    this.api
      .salvarIdioma({ language: this.novoIdioma.language.trim(), proficiency: this.novoIdioma.proficiency })
      .pipe(
        takeUntilDestroyed(this.destruicao),
        finalize(() => this.salvando.set(false)),
      )
      .subscribe({
        next: (criado: IdiomaUsuaria) => {
          this.dados.update((d) => (d ? { ...d, languages: [criado, ...d.languages] } : d));
          this.novoIdioma = { language: '', proficiency: 'INTERMEDIARIO' };
          this.sucesso.set('Idioma adicionado.');
        },
        error: (err: HttpErrorResponse) => this.erro.set(err.error?.detail ?? 'Não foi possível salvar o idioma.'),
      });
  }

  protected removerIdioma(id: number): void {
    this.api.removerIdioma(id).pipe(takeUntilDestroyed(this.destruicao)).subscribe({
      next: () => this.dados.update((d) => (d ? { ...d, languages: d.languages.filter((l) => l.id !== id) } : d)),
      error: () => this.erro.set('Não foi possível remover o idioma.'),
    });
  }

  protected rotuloNivel(nivel: NivelFormacao): string {
    const mapa: Record<NivelFormacao, string> = {
      ENSINO_MEDIO: 'Ensino Médio',
      TECNICO: 'Técnico',
      GRADUACAO: 'Graduação',
      POS_GRADUACAO: 'Pós-graduação',
      MESTRADO: 'Mestrado',
      DOUTORADO: 'Doutorado',
      OUTRO: 'Outro',
    };
    return mapa[nivel];
  }

  protected rotuloSituacao(situacao: SituacaoFormacao): string {
    const mapa: Record<SituacaoFormacao, string> = {
      CONCLUIDO: 'Concluído',
      EM_ANDAMENTO: 'Em andamento',
      INTERROMPIDO: 'Interrompido',
    };
    return mapa[situacao];
  }

  protected rotuloIdioma(nivel: NivelIdioma): string {
    const mapa: Record<NivelIdioma, string> = {
      BASICO: 'Básico',
      INTERMEDIARIO: 'Intermediário',
      AVANCADO: 'Avançado',
      FLUENTE: 'Fluente',
      NATIVO: 'Nativo',
    };
    return mapa[nivel];
  }

  private normalizarConfig(): ConfiguracaoCurriculo {
    return {
      ...this.cfg,
      phone: this.cfg.phone?.trim() || null,
      cityState: this.cfg.cityState?.trim() || null,
      objective: this.cfg.objective?.trim() || null,
      summary: this.cfg.summary?.trim() || null,
      linkedinUrl: this.cfg.linkedinUrl?.trim() || null,
      githubUrl: this.cfg.githubUrl?.trim() || null,
      portfolioUrl: this.cfg.portfolioUrl?.trim() || null,
      projectsText: this.cfg.projectsText?.trim() || null,
    };
  }
}
