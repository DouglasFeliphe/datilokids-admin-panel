import { Routes } from '@angular/router';
import { authGuard } from './guards/auth.guard';

export const routes: Routes = [
  {
    path: '',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./shell/shell.component').then((m) => m.ShellComponent),
    children: [
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
      {
        path: 'dashboard',
        title: 'Dashboard',
        loadComponent: () =>
          import('./pages/dashboard/dashboard.component').then(
            (m) => m.DashboardComponent,
          ),
      },
      {
        path: 'turmas',
        title: 'Turmas',
        loadComponent: () =>
          import('./pages/classes/classes.component').then(
            (m) => m.ClassesComponent,
          ),
      },
      {
        path: 'alunos',
        title: 'Alunos',
        loadComponent: () =>
          import('./pages/students/students.component').then(
            (m) => m.StudentsComponent,
          ),
      },
      {
        path: 'relatorios',
        title: 'Relatórios',
        loadComponent: () =>
          import('./pages/reports/reports.component').then(
            (m) => m.ReportsComponent,
          ),
      },
      {
        path: 'missoes',
        title: 'Missões',
        loadComponent: () =>
          import('./pages/missions/missions.component').then(
            (m) => m.MissionsComponent,
          ),
      },
      {
        path: 'monitoramento',
        title: 'Monitoramento',
        loadComponent: () =>
          import('./pages/monitoring/monitoring.component').then(
            (m) => m.MonitoringComponent,
          ),
      },
      {
        path: 'configuracoes',
        title: 'Configurações',
        loadComponent: () =>
          import('./pages/settings/settings.component').then(
            (m) => m.SettingsComponent,
          ),
      },
    ],
  },
  {
    path: 'login',
    title: 'Entrar',
    loadComponent: () =>
      import('./pages/login/login.component').then((m) => m.LoginComponent),
  },
  { path: '**', redirectTo: 'dashboard' },
];
