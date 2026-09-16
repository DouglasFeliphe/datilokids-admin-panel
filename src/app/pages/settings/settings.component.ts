import { Component, computed, inject, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { ThemeService } from '../../services/theme.service';
import { AuthService } from '../../services/auth.service';
import { UsersService } from '../../services/users.service';
import { SettingsService } from '../../services/settings.service';

@Component({
  selector: 'app-settings',
  imports: [
    ReactiveFormsModule,
    MatCardModule,
    MatIconModule,
    MatButtonModule,
    MatSlideToggleModule,
    MatFormFieldModule,
    MatInputModule,
    MatSnackBarModule,
  ],
  templateUrl: './settings.component.html',
  styleUrls: ['../page.scss', './settings.component.scss'],
})
export class SettingsComponent {
  protected readonly themeService = inject(ThemeService);
  private readonly authService = inject(AuthService);
  private readonly usersService = inject(UsersService);
  private readonly settingsService = inject(SettingsService);
  private readonly snackBar = inject(MatSnackBar);

  protected readonly currentUser = this.authService.currentUser;
  protected readonly showPasswords = signal(false);
  protected readonly savingPassword = signal(false);
  protected readonly savingInstitution = signal(false);
  protected readonly passwordMessage = signal<string | null>(null);

  protected readonly institutionControl = new FormControl<string>('');

  protected readonly passwordForm = new FormGroup({
    current: new FormControl('', [Validators.required]),
    newPassword: new FormControl('', [
      Validators.required,
      Validators.minLength(8),
    ]),
    confirm: new FormControl('', [Validators.required]),
  });

  constructor() {
    this.loadInstitution();
  }

  private loadInstitution(): void {
    this.settingsService.list().subscribe({
      next: (settings) => {
        const first = settings[0];
        if (first) this.institutionControl.setValue(first.institutionName);
      },
    });
  }

  protected async saveInstitution(): Promise<void> {
    const name = (this.institutionControl.value ?? '').trim();
    if (!name) {
      this.snackBar.open('Informe o nome da instituição.', 'OK', {
        duration: 3000,
      });
      return;
    }

    this.savingInstitution.set(true);

    this.settingsService
      .update(1, { institutionName: name })
      .subscribe({
        next: () => {
          this.savingInstitution.set(false);
          this.snackBar.open('Instituição atualizada.', 'OK', {
            duration: 3000,
          });
        },
        error: () => {
          this.savingInstitution.set(false);
          this.snackBar.open('Erro ao salvar a instituição.', 'OK', {
            duration: 4000,
          });
        },
      });
  }

  protected savePassword(): void {
    if (this.passwordForm.invalid) return;
    this.passwordMessage.set(null);

    const user = this.authService.currentUser();
    if (!user) return;

    const { current, newPassword, confirm } = this.passwordForm.value;

    if (current !== user.password) {
      this.passwordMessage.set('A senha atual está incorreta.');
      return;
    }

    if (newPassword !== confirm) {
      this.passwordForm.controls.confirm.setErrors({ mismatch: true });
      return;
    }

    this.savingPassword.set(true);

    this.usersService
      .update(user.id, { ...user, password: newPassword ?? '' })
      .subscribe({
        next: (updated) => {
          this.savingPassword.set(false);
          this.authService.updateStoredUser(updated);
          this.passwordForm.reset();
          this.snackBar.open('Senha alterada com sucesso.', 'OK', {
            duration: 3000,
          });
        },
        error: () => {
          this.savingPassword.set(false);
          this.passwordMessage.set('Erro ao alterar a senha. Tente novamente.');
        },
      });
  }
}