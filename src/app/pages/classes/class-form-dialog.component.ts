import { Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import type { SchoolClass } from '../../models';

export interface ClassFormDialogData {
  schoolClass: SchoolClass | null;
}

@Component({
  selector: 'app-class-form-dialog',
  imports: [
    ReactiveFormsModule,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatButtonModule,
  ],
  template: `
    <h2 mat-dialog-title>
      {{ data.schoolClass ? 'Editar Turma' : 'Nova Turma' }}
    </h2>

    <form [formGroup]="form" (ngSubmit)="submit()" class="dialog-form">
      <mat-dialog-content>
        <mat-form-field appearance="outline" class="full-width">
          <mat-label>Nome da turma</mat-label>
          <input matInput formControlName="name" placeholder="Ex.: 1º Ano A" />
          @if (form.controls.name.hasError('required')) {
            <mat-error>Informe o nome da turma.</mat-error>
          }
        </mat-form-field>

        <mat-form-field appearance="outline" class="full-width">
          <mat-label>Série / Ano</mat-label>
          <mat-select formControlName="grade">
            @for (grade of GRADES; track grade) {
              <mat-option [value]="grade">{{ grade }}</mat-option>
            }
          </mat-select>
          @if (form.controls.grade.hasError('required')) {
            <mat-error>Selecione a série.</mat-error>
          }
        </mat-form-field>

        <mat-form-field appearance="outline" class="full-width">
          <mat-label>Período</mat-label>
          <mat-select formControlName="period">
            @for (period of PERIODS; track period) {
              <mat-option [value]="period">{{ period }}</mat-option>
            }
          </mat-select>
        </mat-form-field>

        <mat-form-field appearance="outline" class="full-width">
          <mat-label>Escola</mat-label>
          <input matInput formControlName="school" placeholder="Nome da escola" />
        </mat-form-field>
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
  `,
})
export class ClassFormDialogComponent {
  private readonly fb = inject(FormBuilder);
  private readonly dialogRef = inject(MatDialogRef<ClassFormDialogComponent>);
  protected readonly data: ClassFormDialogData = inject(MAT_DIALOG_DATA);

  protected readonly GRADES = [
    '1º Ano',
    '2º Ano',
    '3º Ano',
    '4º Ano',
    '5º Ano',
  ];
  protected readonly PERIODS = ['Manhã', 'Tarde', 'Noite', 'Integral'];

  protected readonly form = this.fb.group({
    name: [this.data.schoolClass?.name ?? '', [Validators.required]],
    grade: [this.data.schoolClass?.grade ?? '', [Validators.required]],
    period: [this.data.schoolClass?.period ?? 'Manhã'],
    school: [this.data.schoolClass?.school ?? ''],
  });

  submit(): void {
    if (this.form.invalid) return;
    this.dialogRef.close(this.form.value);
  }
}