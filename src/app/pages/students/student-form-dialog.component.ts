import { Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import type { SchoolClass, Student } from '../../models';

export interface StudentFormDialogData {
  student: Student | null;
  classes: SchoolClass[];
}

const AVATAR_COLORS = [
  '#f43f5e',
  '#3b82f6',
  '#10b981',
  '#f59e0b',
  '#8b5cf6',
  '#14b8a6',
  '#ec4899',
  '#6366f1',
  '#f97316',
];

@Component({
  selector: 'app-student-form-dialog',
  imports: [
    ReactiveFormsModule,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatButtonModule,
    MatIconModule,
  ],
  template: `
    <h2 mat-dialog-title>
      {{ data.student ? 'Editar Aluno' : 'Novo Aluno' }}
    </h2>

    <form [formGroup]="form" (ngSubmit)="submit()" class="dialog-form">
      <mat-dialog-content>
        <mat-form-field appearance="outline" class="full-width">
          <mat-label>Nome do aluno</mat-label>
          <input matInput formControlName="name" placeholder="Chame como aparece no jogo" />
          @if (form.controls.name.hasError('required')) {
            <mat-error>Informe o nome do aluno.</mat-error>
          }
        </mat-form-field>

        <mat-form-field appearance="outline" class="full-width">
          <mat-label>Turma (opcional)</mat-label>
          <mat-select formControlName="classId">
            <mat-option [value]="null">Sem turma</mat-option>
            @for (classItem of data.classes; track classItem.id) {
              <mat-option [value]="classItem.id">
                {{ classItem.name }} — {{ classItem.grade }}
              </mat-option>
            }
          </mat-select>
        </mat-form-field>

        <label class="color-label">Cor do avatar</label>
        <div class="color-picker">
          @for (color of colors; track color) {
            <button
              type="button"
              class="swatch"
              [class.selected]="form.controls.avatarColor.value === color"
              [style.background]="color"
              (click)="form.controls.avatarColor.setValue(color)"
              [attr.aria-label]="'Cor ' + color"
            >
              @if (form.controls.avatarColor.value === color) {
                <mat-icon>check</mat-icon>
              }
            </button>
          }
        </div>
      </mat-dialog-content>

      <mat-dialog-actions align="end">
        <button mat-button type="button" mat-dialog-close>Cancelar</button>
        <button mat-flat-button color="primary" type="submit" [disabled]="form.invalid">
          Salvar
        </button>
      </mat-dialog-actions>
    </form>
  `,
  styles: `
    .dialog-form {
      display: block;
    }

    .full-width {
      width: 100%;
      margin-bottom: 4px;
    }

    .color-label {
      display: block;
      font-size: 13px;
      margin: 8px 0 6px;
      opacity: 0.85;
    }

    .color-picker {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
    }

    .swatch {
      width: 34px;
      height: 34px;
      border-radius: 50%;
      border: 2px solid transparent;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      color: #fff;

      &.selected {
        border-color: #0f172a;
        outline: 2px solid var(--mat-sys-primary);
      }

      mat-icon {
        font-size: 18px;
        width: 18px;
        height: 18px;
      }
    }
  `,
})
export class StudentFormDialogComponent {
  private readonly fb = inject(FormBuilder);
  private readonly dialogRef = inject(MatDialogRef<StudentFormDialogComponent>);
  protected readonly data: StudentFormDialogData = inject(MAT_DIALOG_DATA);

  protected readonly colors = AVATAR_COLORS;

  protected readonly form = this.fb.group({
    name: [this.data.student?.name ?? '', [Validators.required]],
    classId: [
      this.data.student?.classId ?? (null as number | null),
    ],
    avatarColor: [
      this.data.student?.avatarColor ??
        AVATAR_COLORS[Math.floor(Math.random() * AVATAR_COLORS.length)],
    ],
  });

  submit(): void {
    if (this.form.invalid) return;
    this.dialogRef.close(this.form.value);
  }
}