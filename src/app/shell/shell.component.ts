import { Component, inject, signal } from '@angular/core';
import { ActivationStart, Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { MatSidenavModule } from '@angular/material/sidenav';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatButtonModule } from '@angular/material/button';
import { MatListModule } from '@angular/material/list';
import { MatIconModule } from '@angular/material/icon';
import { AuthService } from '../services/auth.service';
import { ThemeService } from '../services/theme.service';
import { filter } from 'rxjs';

interface NavItem {
  route: string;
  label: string;
  icon: string;
}

@Component({
  selector: 'app-shell',
  imports: [
    RouterOutlet,
    RouterLink,
    RouterLinkActive,
    MatSidenavModule,
    MatToolbarModule,
    MatButtonModule,
    MatListModule,
    MatIconModule,
  ],
  templateUrl: './shell.html',
  styleUrl: './shell.scss',
})
export class ShellComponent {
  protected readonly authService = inject(AuthService);
  protected readonly themeService = inject(ThemeService);
  private readonly router = inject(Router);

  protected readonly navItems: NavItem[] = [
    { route: '/dashboard', label: 'Dashboard', icon: 'dashboard' },
    { route: '/turmas', label: 'Turmas', icon: 'groups' },
    { route: '/alunos', label: 'Alunos', icon: 'person' },
    { route: '/relatorios', label: 'Relatórios', icon: 'assessment' },
    { route: '/missoes', label: 'Missões', icon: 'flag' },
    { route: '/monitoramento', label: 'Monitoramento', icon: 'sensors' },
    { route: '/configuracoes', label: 'Configurações', icon: 'settings' },
  ];

  protected readonly drawerOpened = signal(true);
  protected readonly pageTitle = signal('DactiloKids Admin');

  constructor() {
    this.router.events
      .pipe(filter((event) => event instanceof ActivationStart))
      .subscribe((event) => {
        const title = (event as ActivationStart).snapshot.title;
        if (title) this.pageTitle.set(title);
      });
  }

  protected toggleDrawer(): void {
    this.drawerOpened.update((value) => !value);
  }

  protected logout(): void {
    this.authService.logout();
    this.router.navigate(['/login']);
  }
}