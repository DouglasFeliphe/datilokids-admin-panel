import { Component, inject, signal } from '@angular/core';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog } from '@angular/material/dialog';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { MissionsService } from '../../services/missions.service';
import { MissionEditDialogComponent } from './mission-edit-dialog.component';
import { missionKeyColor } from '../../core/utils/mode-colors';
import type { Mission } from '../../models';

@Component({
  selector: 'app-missions',
  imports: [
    MatCardModule,
    MatIconModule,
    MatButtonModule,
    MatProgressSpinnerModule,
    MatSlideToggleModule,
  ],
  templateUrl: './missions.component.html',
  styleUrls: ['../page.scss', './missions.component.scss'],
})
export class MissionsComponent {
  private readonly missionsService = inject(MissionsService);
  private readonly dialog = inject(MatDialog);

  protected readonly loading = signal(true);
  protected readonly loadError = signal(false);
  protected readonly missions = signal<Mission[]>([]);
  protected readonly saving = signal<Set<number>>(new Set());
  protected readonly missionKeyColor = missionKeyColor;

  constructor() {
    this.load();
  }

  protected load(): void {
    this.loading.set(true);
    this.loadError.set(false);

    this.missionsService
      .list('?_sort=order')
      .subscribe({
        next: (missions) => {
          this.missions.set(missions);
          this.loading.set(false);
        },
        error: () => {
          this.loading.set(false);
          this.loadError.set(true);
        },
      });
  }

  protected toggleEnabled(mission: Mission, enabled: boolean): void {
    this.markSaving(mission.id, true);
    this.missionsService
      .patch(mission.id, { enabled })
      .subscribe({
        next: () => {
          this.missions.update((list) =>
            list.map((item) =>
              item.id === mission.id ? { ...item, enabled } : item,
            ),
          );
          this.markSaving(mission.id, false);
        },
        error: () => {
          this.markSaving(mission.id, false);
        },
      });
  }

  protected editMission(mission: Mission): void {
    const ref = this.dialog.open(MissionEditDialogComponent, {
      data: { mission },
      width: '560px',
    });

    ref.afterClosed().subscribe((value) => {
      if (!value) return;
      this.missionsService
        .update(mission.id, { ...value, id: mission.id })
        .subscribe(() => this.load());
    });
  }

  private markSaving(id: number, value: boolean): void {
    this.saving.update((set) => {
      const next = new Set(set);
      value ? next.add(id) : next.delete(id);
      return next;
    });
  }
}