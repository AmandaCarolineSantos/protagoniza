import { Routes } from '@angular/router';
import { protegerRotaPrivada } from './autenticacao/session';
import { LayoutPrivado, LayoutPublico } from './compartilhado/layouts';
import { Inicio, PaginaPitch } from './public-pages';

export const routes: Routes = [
  {
    path: '',
    component: LayoutPublico,
    children: [
      { path: '', pathMatch: 'full', component: Inicio, title: 'Protagoniza' },
      { path: 'pitch', component: PaginaPitch, title: 'Pitch | Protagoniza' },
      {
        path: 'como-usar',
        loadComponent: () =>
          import('./tutorial/pagina-como-usar').then((modulo) => modulo.PaginaComoUsar),
        title: 'Como usar o Protagoniza | Protagoniza',
      },
      {
        path: 'privacidade',
        loadComponent: () => import('./privacidade/pagina-privacidade').then((modulo) => modulo.PaginaPrivacidade),
        title: 'Aviso de privacidade | Protagoniza',
      },
      {
        path: 'entrar',
        loadComponent: () =>
          import('./autenticacao/auth-page').then((module) => module.PaginaAutenticacao),
        title: 'Entrar | Protagoniza',
      },
      {
        path: 'recuperar-senha',
        loadComponent: () =>
          import('./autenticacao/paginas-recuperacao-senha').then(
            (modulo) => modulo.PaginaRecuperarSenha,
          ),
        title: 'Recuperar senha | Protagoniza',
      },
      {
        path: 'redefinir-senha',
        loadComponent: () =>
          import('./autenticacao/paginas-recuperacao-senha').then(
            (modulo) => modulo.PaginaRedefinirSenha,
          ),
        title: 'Redefinir senha | Protagoniza',
      },
      {
        path: 'cadastro',
        loadComponent: () =>
          import('./autenticacao/auth-page').then((module) => module.PaginaAutenticacao),
        data: { registration: true },
        title: 'Cadastro | Protagoniza',
      },
    ],
  },
  {
    path: '',
    component: LayoutPrivado,
    canActivateChild: [protegerRotaPrivada],
    children: [
      {
        path: 'visao-geral',
        loadComponent: () =>
          import('./visao-geral/pagina-visao-geral').then((modulo) => modulo.PaginaVisaoGeral),
        title: 'Visão geral | Protagoniza',
      },
      {
        path: 'perfil',
        loadComponent: () => import('./perfil/profile-page').then((module) => module.PaginaPerfil),
        title: 'Perfil | Protagoniza',
      },
      {
        path: 'perfil/excluir-conta',
        loadComponent: () => import('./perfil/pagina-excluir-conta').then((modulo) => modulo.PaginaExcluirConta),
        title: 'Excluir conta | Protagoniza',
      },
      {
        path: 'perfil/experiencias',
        loadComponent: () =>
          import('./perfil/experiences-page').then((module) => module.PaginaExperiencias),
        title: 'Experiências | Protagoniza',
      },
      {
        path: 'perfil/competencias',
        loadComponent: () =>
          import('./perfil/skills-page').then((module) => module.PaginaCompetencias),
        title: 'Competências | Protagoniza',
      },
      {
        path: 'curriculo',
        loadComponent: () =>
          import('./curriculo/pagina-meu-curriculo').then((modulo) => modulo.PaginaMeuCurriculo),
        title: 'Meu currículo | Protagoniza',
      },
      {
        path: 'metas',
        loadComponent: () => import('./metas/goals-page').then((module) => module.PaginaMetas),
        title: 'Metas | Protagoniza',
      },
      {
        path: 'orientacao',
        loadComponent: () =>
          import('./orientacao/pagina-orientacao').then((module) => module.PaginaOrientacao),
        title: 'Orientação profissional | Protagoniza',
      },
      {
        path: 'plano',
        loadComponent: () =>
          import('./capacitacao/learning-pages').then((module) => module.PaginaPlano),
        title: 'Plano | Protagoniza',
      },
      {
        path: 'cursos',
        loadComponent: () =>
          import('./capacitacao/learning-pages').then((module) => module.PaginaCursos),
        title: 'Cursos | Protagoniza',
      },
      {
        path: 'oportunidades',
        loadComponent: () =>
          import('./capacitacao/learning-pages').then((module) => module.PaginaOportunidades),
        title: 'Oportunidades | Protagoniza',
      },
    ],
  },
  { path: '**', redirectTo: '' },
];
