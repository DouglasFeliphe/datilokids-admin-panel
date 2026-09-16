import { Component, computed, inject } from '@angular/core';
import { DatePipe } from '@angular/common';
import { MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatListModule } from '@angular/material/list';
import { EvolutionChartComponent, ChartPoint } from '../../core/components/evolution-chart.component';
import type { Assessment, Student } from '../../models';

export interface StudentDetailDialogData {
  student: Student;
  className: string | null;
  assessments: Assessment[];
}

@Component({
  selector: 'app-student-detail-dialog',
  imports: [
    DatePipe,
    MatDialogModule,
    MatButtonModule,
    MatIconModule,
    EvolutionChartComponent,
    MatListModule,
  ],
  template: `
    <div class="detail-header">
      <div
        class="avatar"
        [style.background]="data.student.avatarColor"
        [style.color]="'#0f172a'"
      >
        {{ initial() }}
      </div>
      <div>
        <h2 mat-dialog-title class="detail-name">{{ data.student.name }}</h2>
        <span class="detail-class">
          <mat-icon>school</mat-icon>
          {{ data.className ?? 'Sem turma' }}
        </span>
      </div>
    </div>

    <mat-dialog-content>
      @if (data.assessments.length === 0) {
        <p class="no-data">Este aluno ainda não possui avaliações ou treinos registrados.</p>
      } @else {
        <div class="stats-grid">
          <div class="stat">
            <span class="stat-value">{{ data.assessments.length }}</span>
            <span class="stat-label">Atividades</span>
          </div>
          <div class="stat">
            <span class="stat-value">{{ bestPpm() }} <small>PPM</small></span>
            <span class="stat-label">Melhor velocidade</span>
          </div>
          <div class="stat">
            <span class="stat-value">{{ avgAccuracy() }}<small>%</small></span>
            <span class="stat-label">Precisão média</span>
          </div>
          <div class="stat">
            <span class="stat-value">{{ avgGrade() }}</span>
            <span class="stat-label">Nota média</span>
          </div>
        </div>

        <h4 class="section-title">Evolução</h4>
        <div class="chart-box">
          <app-evolution-chart [points]="chartPoints()" />
        </div>

        <h4 class="section-title">Histórico</h4>
        <mat-list class="history-list">
          @for (item of history(); track item.id) {
            <mat-list-item>
              <mat-icon matListItemIcon>edit_calendar</mat-icon>
              <div matListItemTitle>{{ item.mode }}</div>
              <div matListItemLine>{{ item.date | date: 'dd/MM/yyyy HH:mm' }}</div>
              <div matListItemMeta>
                <span class="meta">{{ item.ppm }} PPM</span>
                <span class="meta">{{ item.accuracy }}%</span>
                <span class="grade">Nota {{ item.grade }}</span>
              </div>
            </mat-list-item>
          }
        </mat-list>
      }
    </mat-dialog-content>

    <mat-dialog-actions align="end">
      <button mat-button mat-dialog-close>Fechar</button>
    </mat-dialog-actions>
  `,
  styles: `
    .detail-header {
      display: flex;
      align-items: center;
      gap: 14px;
      padding: 20px 24px 0;
    }

    .avatar {
      width: 56px;
      height: 56px;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 22px;
      font-weight: 700;
      color: #0f172a;
      background: #cbd5e1;
      box-shadow: inset 0 0 0 3px rgb(255 255 255 / 0.35);
    }

    .detail-name {
      margin: 0;
      font-size: 20px;
    }

    .detail-class {
      display: flex;
      align-items: center;
      gap: 4px;
      font-size: 13px;
      opacity: 0.75;

      mat-icon {
        font-size: 16px;
        width: 16px;
        height: 16px;
      }
    }

    .no-data {
      padding: 24px 0;
      text-align: center;
      opacity: 0.65;
    }

    .stats-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(110px, 1fr));
      gap: 12px;
      margin: 16px 0;
    }

    .stat {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 2px;
      padding: 12px 8px;
      border-radius: 12px;
      background: var(--mat-sys-surface-container-high);
    }

    .stat-value {
      font-size: 20px;
      font-weight: 700;

      small {
        font-size: 12px;
        opacity: 0.7;
      }
    }

    .stat-label {
      font-size: 11px;
      opacity: 0.7;
      text-align: center;
    }

    .section-title {
      margin: 4px 0 8px;
      font-size: 13px;
      text-transform: uppercase;
      letter-spacing: 0.04em;
      opacity: 0.75;
    }

    .chart-box {
      padding: 12px;
      border-radius: 12px;
      background: var(--mat-sys-surface-container);
      margin-bottom: 16px;
    }

    .history-list {
      max-height: 260px;
      overflow: auto;
    }

    .meta {
      font-size: 12px;
      margin-right: 10px;
    }

    .grade {
      font-size: 12px;
      font-weight: 700;
    }
  `,
})
export class StudentDetailDialogComponent {
  protected readonly data: StudentDetailDialogData = inject(MAT_DIALOG_DATA);

  protected readonly initial = computed(() =>
    (this.data.student.name.charAt(0) || '?').toUpperCase(),
  );

  protected readonly bestPpm = computed(() =>
    Math.max(...this.data.assessments.map((a) => a.ppm), 0),
  );

  protected readonly avgAccuracy = computed(() => {
    const list = this.data.assessments;
    return list.length
      ? Math.round(list.reduce((sum, a) => sum + a.accuracy, 0) / list.length)
      : 0;
  });

  protected readonly avgGrade = computed(() => {
    const list = this.data.assessments;
    if (!list.length) return '0.0';
    const avg = list.reduce((sum, a) => sum + parseFloat(a.grade), 0) / list.length;
    return avg.toFixed(1).replace('.', ',');
  });

  protected readonly chartPoints = computed<ChartPoint[]>(() =>
    [...this.data.assessments]
      .sort(
        (a, b) => new Date(a.date).getTime() - new Date(b.date).getTime(),
      )
      .map((item) => ({
        label: new Date(item.date).toLocaleDateString('pt-BR', {
          day: '2-digit',
          month: '2-digit',
        }),
        ppm: item.ppm,
        accuracy: item.accuracy,
      })),
  );

  protected readonly history = computed(() =>
    [...this.data.assessments].sort(
      (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime(),
    ),
  );
}