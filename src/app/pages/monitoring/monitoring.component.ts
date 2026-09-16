import { Component, OnDestroy, computed, inject, signal } from '@angular/core';
import { Subscription, timer } from 'rxjs';
import { switchMap } from 'rxjs/operators';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { SessionsService } from '../../services/sessions.service';
import { modeColor } from '../../core/utils/mode-colors';
import type { Session } from '../../models';

const POLLING_INTERVAL_MS = 5000;

@Component({
  selector: 'app-monitoring',
  imports: [
    MatCardModule,
    MatIconModule,
    MatButtonModule,
    MatProgressSpinnerModule,
  ],
  templateUrl: './monitoring.component.html',
  styleUrls: ['../page.scss', './monitoring.component.scss'],
})
export class MonitoringComponent implements OnDestroy {
  private readonly sessionsService = inject(SessionsService);
  private readonly pollSubscription = new Subscription();

  protected readonly loading = signal(true);
  protected readonly loadError = signal(false);
  protected readonly sessions = signal<Session[]>([]);
  protected readonly lastUpdate = signal('—');
  protected readonly modeColor = modeColor;

  constructor() {
    this.pollSubscription.add(
      timer(0, POLLING_INTERVAL_MS)
        .pipe(switchMap(() => this.sessionsService.list()))
        .subscribe({
          next: (sessions) => {
            this.sessions.set(sessions);
            this.lastUpdate.set(
              new Date().toLocaleTimeString('pt-BR', {
                hour: '2-digit',
                minute: '2-digit',
                second: '2-digit',
              }),
            );
            this.loading.set(false);
            this.loadError.set(false);
          },
          error: () => {
            this.loading.set(false);
            this.loadError.set(true);
          },
        }),
    );
  }

  protected readonly activeCount = computed(
    () => this.sessions().filter((s) => s.status === 'active').length,
  );

  protected load(): void {
    this.loading.set(true);
    this.sessionsService.list().subscribe({
      next: (sessions) => {
        this.sessions.set(sessions);
        this.lastUpdate.set(
          new Date().toLocaleTimeString('pt-BR', {
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit',
          }),
        );
        this.loading.set(false);
        this.loadError.set(false);
      },
      error: () => {
        this.loading.set(false);
        this.loadError.set(true);
      },
    });
  }

  protected initial(name: string): string {
    return (name.charAt(0) || '?').toUpperCase();
  }

  protected formatActive(startedAt: string): string {
    const diff = Math.max(Date.now() - new Date(startedAt).getTime(), 0);
    const minutes = Math.floor(diff / 60000);
    const seconds = Math.floor((diff % 60000) / 1000);
    return minutes > 0 ? `${minutes}m ${seconds}s` : `${seconds}s`;
  }

  ngOnDestroy(): void {
    this.pollSubscription.unsubscribe();
  }
}