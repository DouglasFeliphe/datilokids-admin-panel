import { Component, computed, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { DatePipe } from '@angular/common';
import { forkJoin } from 'rxjs';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog } from '@angular/material/dialog';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { MatInputModule } from '@angular/material/input';
import { EvolutionChartComponent, ChartPoint } from '../../core/components/evolution-chart.component';
import { ConfirmDialogComponent } from '../../core/components/confirm-dialog.component';
import { modeColor } from '../../core/utils/mode-colors';
import { AssessmentsService } from '../../services/assessments.service';
import { StudentsService } from '../../services/students.service';
import { ClassesService } from '../../services/classes.service';
import type { Assessment, SchoolClass, Student } from '../../models';

interface ReportFilters {
  studentId: number | null;
  classId: number | null;
  mode: string | null;
  type: 'avaliacao' | 'treino' | null;
  from: string | null;
  to: string | null;
}

interface ReportMetrics {
  count: number;
  avgPpm: number;
  avgAccuracy: number;
  avgGrade: string;
}

@Component({
  selector: 'app-reports',
  imports: [
    ReactiveFormsModule,
    DatePipe,
    MatCardModule,
    MatIconModule,
    MatButtonModule,
    MatProgressSpinnerModule,
    MatSnackBarModule,
    MatFormFieldModule,
    MatSelectModule,
    MatInputModule,
    EvolutionChartComponent,
  ],
  templateUrl: './reports.component.html',
  styleUrls: ['../page.scss', './reports.component.scss'],
})
export class ReportsComponent {
  private readonly fb = inject(FormBuilder);
  private readonly assessmentsService = inject(AssessmentsService);
  private readonly studentsService = inject(StudentsService);
  private readonly classesService = inject(ClassesService);
  private readonly dialog = inject(MatDialog);
  private readonly snackBar = inject(MatSnackBar);

  protected readonly loading = signal(true);
  protected readonly loadError = signal(false);
  protected readonly assessments = signal<Assessment[]>([]);
  protected readonly students = signal<Student[]>([]);
  protected readonly classes = signal<SchoolClass[]>([]);
  protected readonly filters = signal<ReportFilters>({
    studentId: null,
    classId: null,
    mode: null,
    type: null,
    from: null,
    to: null,
  });

  protected readonly form = this.fb.group({
    studentId: [null as number | null],
    classId: [null as number | null],
    mode: [null as string | null],
    type: [null as 'avaliacao' | 'treino' | null],
    from: [null as string | null],
    to: [null as string | null],
  });

  protected readonly modeColor = modeColor;

  constructor() {
    this.form.valueChanges.subscribe((value) => {
      this.filters.set({
        studentId: value.studentId ?? null,
        classId: value.classId ?? null,
        mode: value.mode ?? null,
        type: value.type ?? null,
        from: value.from ?? null,
        to: value.to ?? null,
      });
    });

    this.load();
  }

  protected readonly filtered = computed<Assessment[]>(() => {
    const filters = this.filters();

    return this.assessments()
      .filter((item) => {
        if (filters.studentId != null && item.studentId !== filters.studentId) return false;
        if (filters.classId != null && item.classId !== filters.classId) return false;
        if (filters.mode && item.mode !== filters.mode) return false;
        if (filters.type === 'avaliacao' && item.mode !== 'Avaliação') return false;
        if (filters.type === 'treino' && item.mode === 'Avaliação') return false;

        const date = new Date(item.date);
        if (filters.from && date < new Date(filters.from)) return false;
        if (filters.to && date > new Date(`${filters.to}T23:59:59`)) return false;

        return true;
      })
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  });

  protected readonly metrics = computed<ReportMetrics>(() => {
    const list = this.filtered();
    if (!list.length) return { count: 0, avgPpm: 0, avgAccuracy: 0, avgGrade: '0,0' };

    const avgPpm = Math.round(list.reduce((sum, a) => sum + a.ppm, 0) / list.length);
    const avgAccuracy = Math.round(
      list.reduce((sum, a) => sum + a.accuracy, 0) / list.length,
    );
    const avgGrade =
      (list.reduce((sum, a) => sum + parseFloat(a.grade), 0) / list.length)
        .toFixed(1)
        .replace('.', ',');

    return { count: list.length, avgPpm, avgAccuracy, avgGrade };
  });

  protected readonly chartPoints = computed<ChartPoint[]>(() =>
    this.filtered()
      .slice()
      .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
      .map((item) => ({
        label: new Date(item.date).toLocaleDateString('pt-BR', {
          day: '2-digit',
          month: '2-digit',
        }),
        ppm: item.ppm,
        accuracy: item.accuracy,
      })),
  );

  protected readonly distinctModes = computed(() =>
    [...new Set(this.assessments().map((a) => a.mode))].sort(),
  );

  protected load(): void {
    this.loading.set(true);
    this.loadError.set(false);

    forkJoin({
      assessments: this.assessmentsService.list(),
      students: this.studentsService.list(),
      classes: this.classesService.list(),
    }).subscribe({
      next: ({ assessments, students, classes }) => {
        this.assessments.set(assessments);
        this.students.set(students);
        this.classes.set(classes);
        this.loading.set(false);
      },
      error: () => {
        this.loading.set(false);
        this.loadError.set(true);
      },
    });
  }

  protected className(classId: number): string {
    const classItem = this.classes().find((c) => c.id === classId);
    return classItem ? classItem.name : 'Turma';
  }

  protected gradeValue(item: Assessment): number {
    return parseFloat(item.grade);
  }

  protected clearFilters(): void {
    this.form.reset({
      studentId: null,
      classId: null,
      mode: null,
      type: null,
      from: null,
      to: null,
    });
  }

  protected exportCsv(): void {
    if (!this.filtered().length) {
      this.snackBar.open('Nenhum registro para exportar.', 'OK', { duration: 3000 });
      return;
    }

    const header = [
      'Estudante',
      'Turma',
      'Modo',
      'Tipo',
      'Data/Hora',
      'PPM',
      'Precisao (%)',
      'Acertos',
      'Tentativas',
      'Nota',
    ].join(';');

    const rows = this.filtered().map((item) =>
      [
        `"${item.studentName}"`,
        `"${this.className(item.classId)}"`,
        `"${item.mode}"`,
        item.mode === 'Avaliação' ? 'Avaliação' : 'Treino',
        `"${new Date(item.date).toLocaleDateString('pt-BR')} ${new Date(item.date).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}"`,
        item.ppm,
        item.accuracy,
        item.hits,
        item.attempts,
        item.grade,
      ].join(';'),
    );

    const csvContent = '\uFEFF' + [header, ...rows].join('\r\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `DactiloKids_Relatorio_${new Date().toLocaleDateString('pt-BR').replace(/\//g, '-')}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    this.snackBar.open(
      `${this.filtered().length} registro(s) exportado(s).`,
      'OK',
      { duration: 3000 },
    );
  }

  protected clearHistory(): void {
    const ref = this.dialog.open(ConfirmDialogComponent, {
      data: {
        title: 'Limpar todo o histórico?',
        message:
          'Todos os registros de avaliações e treinos desta base serão apagados permanentemente. Esta ação não pode ser desfeita.',
        confirmLabel: 'Apagar tudo',
        danger: true,
      },
      width: '440px',
    });

    ref.afterClosed().subscribe((confirmed) => {
      if (!confirmed) return;

      const ids = this.assessments().map((a) => a.id);
      if (!ids.length) return;

      forkJoin(ids.map((id) => this.assessmentsService.delete(id))).subscribe({
        next: () => {
          this.snackBar.open('Histórico apagado com sucesso.', 'OK', {
            duration: 3000,
          });
          this.load();
        },
        error: () => {
          this.snackBar.open('Erro ao limpar o histórico.', 'OK', {
            duration: 4000,
          });
        },
      });
    });
  }
}