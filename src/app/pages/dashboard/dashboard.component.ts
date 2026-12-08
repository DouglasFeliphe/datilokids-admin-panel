import { Component, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { catchError, forkJoin, of } from 'rxjs';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatButtonModule } from '@angular/material/button';
import { MatListModule } from '@angular/material/list';
import { AssessmentsService } from '../../services/assessments.service';
import { DashboardService } from '../../services/dashboard.service';
import { SessionsService } from '../../services/sessions.service';
import { StudentsService } from '../../services/students.service';
import { modeColor } from '../../core/utils/mode-colors';
import type { Assessment, Dashboard, Session, Student } from '../../models';

interface Kpis {
  activeNow: number;
  students: number;
  avgPpm: number;
  avgAccuracy: number;
}

interface WeekBar {
  label: string;
  count: number;
}

@Component({
  selector: 'app-dashboard',
  imports: [
    DatePipe,
    MatCardModule,
    MatIconModule,
    MatProgressSpinnerModule,
    MatButtonModule,
    MatListModule,
  ],
  templateUrl: './dashboard.component.html',
  styleUrls: ['../page.scss', './dashboard.component.scss'],
})
export class DashboardComponent {
  private readonly studentsService = inject(StudentsService);
  private readonly assessmentsService = inject(AssessmentsService);
  private readonly sessionsService = inject(SessionsService);
  private readonly dashboardService = inject(DashboardService);

  protected readonly loading = signal(true);
  protected readonly loadError = signal(false);
  protected readonly kpis = signal<Kpis>({
    activeNow: 0,
    students: 0,
    avgPpm: 0,
    avgAccuracy: 0,
  });
  protected readonly weekBars = signal<WeekBar[]>([]);
  protected readonly recent = signal<Assessment[]>([]);
  protected readonly modeColor = modeColor;
  protected readonly latestMedal = signal<{
    emoji: string;
    title: string;
    subtitle: string;
  } | null>(null);

  constructor() {
    this.load();
  }

  protected load(): void {
    this.loading.set(true);
    this.loadError.set(false);

    forkJoin({
      dashboard: this.dashboardService.getDashboard().pipe(catchError(() => of(null))),
      students: this.studentsService.list().pipe(catchError(() => of([]))),
      assessments: this.assessmentsService.list().pipe(catchError(() => of([]))),
      sessions: this.sessionsService.list().pipe(catchError(() => of([]))),
    }).subscribe({
      next: ({ dashboard, students, assessments, sessions }) => {
        if (dashboard) {
          this.applyDashboard(dashboard);
        } else {
          this.applyAggregatedStats(students, assessments, sessions);
        }

        this.loading.set(false);
      },
      error: () => {
        this.loading.set(false);
        this.loadError.set(true);
      },
    });
  }

  private applyDashboard(dashboard: Dashboard): void {
    this.kpis.set({
      activeNow: dashboard.activeNow,
      students: dashboard.students,
      avgPpm: dashboard.avgPpm,
      avgAccuracy: dashboard.avgAccuracy,
    });

    this.weekBars.set(dashboard.weekBars ?? []);
    this.recent.set(dashboard.recent ?? []);
    this.latestMedal.set(dashboard.latestMedal ?? null);
  }

  private applyAggregatedStats(
    students: Student[],
    assessments: Assessment[],
    sessions: Session[],
  ): void {
    const sorted = [...assessments].sort(
      (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime(),
    );
    const last30 = sorted.slice(0, 30);
    const avgPpm = last30.length
      ? Math.round(last30.reduce((sum, a) => sum + a.ppm, 0) / last30.length)
      : 0;
    const avgAccuracy = last30.length
      ? Math.round(last30.reduce((sum, a) => sum + a.accuracy, 0) / last30.length)
      : 0;

    this.kpis.set({
      activeNow: sessions.filter((s) => s.status === 'active').length,
      students: students.length,
      avgPpm,
      avgAccuracy,
    });

    this.weekBars.set(this.buildWeekBars(sorted));
    this.recent.set(sorted.slice(0, 6));

    const latest = sorted[0];
    if (latest) {
      const grade = this.gradeValue(latest);
      const medal =
        grade >= 9
          ? {
              emoji: '🥇',
              title: 'Medalha de Ouro',
              subtitle: `${latest.studentName} — Nota ${latest.grade}`,
            }
          : grade >= 7.5
            ? {
                emoji: '🥈',
                title: 'Medalha de Prata',
                subtitle: `${latest.studentName} — Nota ${latest.grade}`,
              }
            : {
                emoji: '🥉',
                title: 'Medalha de Bronze',
                subtitle: `${latest.studentName} — Nota ${latest.grade}`,
              };

      this.latestMedal.set(medal);
    } else {
      this.latestMedal.set(null);
    }
  }

  protected barPercent(count: number): number {
    const max = Math.max(...this.weekBars().map((d) => d.count), 1);
    return Math.round((count / max) * 100);
  }

  protected gradeValue(assessment: Assessment): number {
    return parseFloat(assessment.grade);
  }

  private buildWeekBars(assessments: Assessment[]): WeekBar[] {
    const bars: WeekBar[] = [];
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    for (let offset = 6; offset >= 0; offset--) {
      const start = new Date(today);
      start.setDate(today.getDate() - offset);
      const end = new Date(start);
      end.setDate(start.getDate() + 1);

      const count = assessments.filter((a) => {
        const date = new Date(a.date);
        return date >= start && date < end;
      }).length;

      bars.push({
        label: start.toLocaleDateString('pt-BR', {
          day: '2-digit',
          month: '2-digit',
        }),
        count,
      });
    }

    return bars;
  }
}
