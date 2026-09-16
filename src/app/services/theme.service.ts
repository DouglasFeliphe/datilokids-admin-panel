import { Injectable, signal } from '@angular/core';

const THEME_KEY = 'dactilokids_admin_theme';

@Injectable({ providedIn: 'root' })
export class ThemeService {
  private readonly darkSignal = signal(this.load() === 'dark');

  readonly isDark = this.darkSignal.asReadonly();

  constructor() {
    this.apply(this.darkSignal());
  }

  toggle(): void {
    const next = !this.darkSignal();
    this.darkSignal.set(next);
    localStorage.setItem(THEME_KEY, next ? 'dark' : 'light');
    this.apply(next);
  }

  private apply(dark: boolean): void {
    document.documentElement.classList.toggle('dark-theme', dark);
  }

  private load(): string {
    return localStorage.getItem(THEME_KEY) ?? 'light';
  }
}