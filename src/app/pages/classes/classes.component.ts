import { Component, inject, signal } from '@angular/core';
import { forkJoin } from 'rxjs';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatTooltipModule } from '@angular/material/tooltip';
import { ClassesService } from '../../services/classes.service';
import { StudentsService } from '../../services/students.service';
import { ConfirmDialogComponent } from '../../core/components/confirm-dialog.component';
import { ClassFormDialogComponent } from './class-form-dialog.component';
import type { SchoolClass } from '../../models';

@Component({
  selector: 'app-classes',
  imports: [
    MatCardModule,
    MatIconModule,
    MatButtonModule,
    MatDialogModule,
    MatProgressSpinnerModule,
    MatTooltipModule,
  ],
  templateUrl: './classes.component.html',
  styleUrls: ['../page.scss', './classes.component.scss'],
})
export class ClassesComponent {
  private readonly classesService = inject(ClassesService);
  private readonly studentsService = inject(StudentsService);
  private readonly dialog = inject(MatDialog);

  protected readonly loading = signal(true);
  protected readonly loadError = signal(false);
  protected readonly classes = signal<SchoolClass[]>([]);
  protected readonly studentCounts = signal<Record<number, number>>({});

  constructor() {
    this.load();
  }

  protected load(): void {
    this.loading.set(true);
    this.loadError.set(false);

    forkJoin({
      classes: this.classesService.list(),
      students: this.studentsService.list(),
    }).subscribe({
      next: ({ classes, students }) => {
        const counts: Record<number, number> = {};
        for (const student of students) {
          if (student.classId == null) continue;
          counts[student.classId] = (counts[student.classId] ?? 0) + 1;
        }
        this.classes.set(classes);
        this.studentCounts.set(counts);
        this.loading.set(false);
      },
      error: () => {
        this.loading.set(false);
        this.loadError.set(true);
      },
    });
  }

  protected studentCount(classId: number): number {
    return this.studentCounts()[classId] ?? 0;
  }

  protected openCreate(): void {
    const ref = this.dialog.open(ClassFormDialogComponent, {
      data: { schoolClass: null },
      width: '480px',
    });

    ref.afterClosed().subscribe((value) => {
      if (!value) return;
      this.classesService.create(value).subscribe(() => this.load());
    });
  }

  protected openEdit(schoolClass: SchoolClass): void {
    const ref = this.dialog.open(ClassFormDialogComponent, {
      data: { schoolClass },
      width: '480px',
    });

    ref.afterClosed().subscribe((value) => {
      if (!value) return;
      this.classesService
        .update(schoolClass.id, { ...value, id: schoolClass.id })
        .subscribe(() => this.load());
    });
  }

  protected async deleteClass(schoolClass: SchoolClass): Promise<void> {
    const linked = this.studentCount(schoolClass.id);

    if (linked > 0) {
      this.dialog.open(ConfirmDialogComponent, {
        data: {
          title: 'Não é possível excluir',
          message: `A turma "${schoolClass.name}" possui ${linked} aluno(s) vinculado(s). Mova ou exclua os alunos antes de excluir a turma.`,
          confirmLabel: 'Entendi',
        },
        width: '420px',
      });
      return;
    }

    const ref = this.dialog.open(ConfirmDialogComponent, {
      data: {
        title: `Excluir turma "${schoolClass.name}"?`,
        message: 'Esta ação não pode ser desfeita.',
        confirmLabel: 'Excluir',
        danger: true,
      },
      width: '420px',
    });

    ref.afterClosed().subscribe((confirmed) => {
      if (!confirmed) return;
      this.classesService.delete(schoolClass.id).subscribe(() => this.load());
    });
  }
}