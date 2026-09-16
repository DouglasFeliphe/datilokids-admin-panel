import { Component, computed, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import type { Mission, MissionKey } from '../../models';

export interface MissionEditDialogData {
  mission: Mission;
}

const VALIDATION_RULES: Record<MissionKey, { label: string; test: (item: string) => boolean }> = {
  letters: {
    label: 'cada item deve ser uma única letra minúscula (ex.: a, b, ç)',
    test: (item) => /^[a-zç]$/.test(item),
  },
  shift: {
    label: 'cada item deve ser um nome próprio com inicial maiúscula (ex.: Ana, João)',
    test: (item) => /^[A-ZÀ-Ý][a-zà-ÿ]*$/.test(item),
  },
  spacebar: {
    label: 'cada item deve ser duas ou mais palavras minúsculas separadas por espaço (ex.: sol azul)',
    test: (item) => /^[a-zà-ÿ]+( [a-zà-ÿ]+)+$/.test(item),
  },
  accents: {
    label: 'cada item deve conter ao menos uma letra acentuada (ex.: café, pássaro)',
    test: (item) => /[áàâãéêíóôõúüç]/i.test(item),
  },
  monkeytype: {
    label: 'cada item deve ser uma frase com pelo menos 6 caracteres terminando em ponto, exclamação ou interrogação',
    test: (item) => item.trim().length >= 6 && /[.!?]$/.test(item.trim()),
  },
};

@Component({
  selector: 'app-mission-edit-dialog',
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
    <h2 mat-dialog-title>{{ data.mission.icon }} {{ data.mission.name }}</h2>

    <form [formGroup]="form" (ngSubmit)="submit()" class="dialog-form">
      <mat-dialog-content>
        <mat-form-field appearance="outline" class="full-width">
          <mat-label>Descrição</mat-label>
          <textarea matInput rows="2" formControlName="description" placeholder="Como a missão será apresentada aos alunos"></textarea>
        </mat-form-field>

        <mat-form-field appearance="outline" class="full-width">
          <mat-label>Dificuldade</mat-label>
          <mat-select formControlName="difficulty">
            @for (difficulty of DIFFICULTIES; track difficulty) {
              <mat-option [value]="difficulty">{{ difficulty }}</mat-option>
            }
          </mat-select>
        </mat-form-field>

        <mat-form-field appearance="outline" class="full-width">
          <mat-label>Conteúdo (um item por linha)</mat-label>
          <textarea matInput rows="8" formControlName="itemsText" placeholder="Digite o conteúdo da missão, um item por linha"></textarea>
        </mat-form-field>

        <p class="hint">
          Regra de validação: {{ ruleLabel() }}.
        </p>

        @if (validationErrors().length > 0) {
          <mat-error class="validation-errors">
            @for (error of validationErrors(); track error) {
              <span>• {{ error }}</span>
            }
          </mat-error>
        }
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

    .hint {
      font-size: 12px;
      opacity: 0.75;
      margin: 4px 0 8px;
    }

    .validation-errors {
      display: flex;
      flex-direction: column;
      gap: 2px;
      padding: 8px;
      border-radius: 8px;
      background: var(--mat-sys-error-container, transparent);
      font-size: 12px;
    }
  `,
})
export class MissionEditDialogComponent {
  private readonly fb = inject(FormBuilder);
  private readonly dialogRef = inject(MatDialogRef<MissionEditDialogComponent>);
  protected readonly data: MissionEditDialogData = inject(MAT_DIALOG_DATA);

  protected readonly DIFFICULTIES = ['Fácil', 'Médio', 'Difícil', 'Desafio'];
  protected readonly validationErrors = signal<string[]>([]);

  protected readonly form = this.fb.group({
    description: [this.data.mission.description, [Validators.required]],
    difficulty: [this.data.mission.difficulty, [Validators.required]],
    itemsText: [this.data.mission.items.join('\n'), [Validators.required]],
  });

  protected readonly ruleLabel = computed(
    () => VALIDATION_RULES[this.data.mission.key]?.label ?? 'Nenhuma regra específica.',
  );

  submit(): void {
    if (this.form.invalid) return;

    const rawItems = (this.form.controls.itemsText.value ?? '')
      .split('\n')
      .map((item) => item.trim())
      .filter((item) => item.length > 0);

    const errors = this.validateItems(rawItems);
    if (errors.length > 0) {
      this.validationErrors.set(errors);
      return;
    }

    this.dialogRef.close({
      description: this.form.controls.description.value,
      difficulty: this.form.controls.difficulty.value,
      items: rawItems,
    });
  }

  private validateItems(items: string[]): string[] {
    const rule = VALIDATION_RULES[this.data.mission.key];
    if (!rule) return [];

    const errors: string[] = [];
    const seen = new Set<string>();

    for (const item of items) {
      const normalized = this.data.mission.key === 'letters' ? item.toLowerCase() : item;
      if (this.data.mission.key === 'letters' && seen.has(normalized)) {
        errors.push(`"${item}" está duplicado.`);
      } else if (!rule.test(item)) {
        errors.push(`"${item}" não é válido — ${rule.label}.`);
      }
      seen.add(normalized);
    }

    return errors.slice(0, 10);
  }
}