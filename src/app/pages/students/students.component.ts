import { Component, computed, inject, signal } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { DatePipe } from '@angular/common';
import { forkJoin } from 'rxjs';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { StudentsService } from '../../services/students.service';
import { ClassesService } from '../../services/classes.service';
import { AssessmentsService } from '../../services/assessments.service';
import { ConfirmDialogComponent } from '../../core/components/confirm-dialog.component';
import { StudentFormDialogComponent } from './student-form-dialog.component';
import { StudentDetailDialogComponent } from './student-detail-dialog.component';
import type { Assessment, SchoolClass, Student } from '../../models';

@Component({
  selector: 'app-students',
  imports: [
    ReactiveFormsModule,
    DatePipe,
    MatCardModule,
    MatIconModule,
    MatButtonModule,
    MatDialogModule,
    MatProgressSpinnerModule,
    MatTooltipModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
  ],
  templateUrl: './students.component.html',
  styleUrls: ['../page.scss', './students.component.scss'],
})
export class StudentsComponent {
  private readonly studentsService = inject(StudentsService);
  private readonly classesService = inject(ClassesService);
  private readonly assessmentsService = inject(AssessmentsService);
  private readonly dialog = inject(MatDialog);

  protected readonly loading = signal(true);
  protected readonly loadError = signal(false);
  protected readonly students = signal<Student[]>([]);
  protected readonly classes = signal<SchoolClass[]>([]);
  protected readonly assessments = signal<Assessment[]>([]);

  protected readonly searchControl = new FormControl('');
  protected readonly classFilterControl = new FormControl<number | null>(null);

  constructor() {
    this.load();
  }

  protected readonly filtered = computed(() => {
    const search = (this.searchControl.value ?? '').trim().toLowerCase();
    const classId = this.classFilterControl.value;

    return this.students().filter((student) => {
      const matchesSearch = !search || student.name.toLowerCase().includes(search);
      const matchesClass =
        classId == null || student.classId === classId;
      return matchesSearch && matchesClass;
    });
  });

  protected readonly classMap = computed(() => {
    const map: Record<number, string> = {};
    for (const classItem of this.classes()) map[classItem.id] = classItem.name;
    return map;
  });

  protected readonly lastActivityMap = computed(() => {
    const map: Record<number, Assessment> = {};
    for (const assessment of this.assessments()) {
      const current = map[assessment.studentId];
      if (
        !current ||
        new Date(assessment.date).getTime() > new Date(current.date).getTime()
      ) {
        map[assessment.studentId] = assessment;
      }
    }
    return map;
  });

  protected load(): void {
    this.loading.set(true);
    this.loadError.set(false);

    forkJoin({
      students: this.studentsService.list(),
      classes: this.classesService.list(),
      assessments: this.assessmentsService.list(),
    }).subscribe({
      next: ({ students, classes, assessments }) => {
        this.students.set(students);
        this.classes.set(classes);
        this.assessments.set(assessments);
        this.loading.set(false);
      },
      error: () => {
        this.loading.set(false);
        this.loadError.set(true);
      },
    });
  }

  protected initial(student: Student): string {
    return (student.name.charAt(0) || '?').toUpperCase();
  }

  protected className(student: Student): string {
    return student.classId != null
      ? (this.classMap()[student.classId] ?? 'Turma removida')
      : 'Sem turma';
  }

  protected lastActivity(student: Student): Assessment | undefined {
    return this.lastActivityMap()[student.id];
  }

  protected openCreate(): void {
    const ref = this.dialog.open(StudentFormDialogComponent, {
      data: { student: null, classes: this.classes() },
      width: '480px',
    });

    ref.afterClosed().subscribe((value) => {
      if (!value) return;
      this.studentsService.create(value).subscribe(() => this.load());
    });
  }

  protected openEdit(student: Student): void {
    const ref = this.dialog.open(StudentFormDialogComponent, {
      data: { student, classes: this.classes() },
      width: '480px',
    });

    ref.afterClosed().subscribe((value) => {
      if (!value) return;
      this.studentsService
        .update(student.id, { ...value, id: student.id })
        .subscribe(() => this.load());
    });
  }

  protected openDetail(student: Student): void {
    const history = this.assessments().filter(
      (assessment) => assessment.studentId === student.id,
    );

    this.dialog.open(StudentDetailDialogComponent, {
      data: {
        student,
        className: this.className(student),
        assessments: history,
      },
      width: '720px',
      maxWidth: '94vw',
    });
  }

  protected deleteStudent(student: Student): void {
    const ref = this.dialog.open(ConfirmDialogComponent, {
      data: {
        title: `Excluir aluno "${student.name}"?`,
        message:
          'Esta ação não pode ser desfeita. O histórico de avaliações deste aluno permanecerá nos relatórios.',
        confirmLabel: 'Excluir',
        danger: true,
      },
      width: '420px',
    });

    ref.afterClosed().subscribe((confirmed) => {
      if (!confirmed) return;
      this.studentsService.delete(student.id).subscribe(() => this.load());
    });
  }
}