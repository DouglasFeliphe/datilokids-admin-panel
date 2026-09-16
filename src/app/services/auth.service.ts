import { Injectable, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { environment } from '../../environments/environment';
import type { User } from '../models';

interface LoginResult {
  user: User;
}

const SESSION_KEY = 'dactilokids_admin_session';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = environment.apiUrl;

  private readonly sessionSignal = signal<User | null>(this.loadSession());

  readonly currentUser = this.sessionSignal.asReadonly();

  login(email: string, password: string): Observable<User> {
    // Contrato a ser mantido no backend real: retorna usuário encontrado.
    return this.http
      .get<User[]>(
        `${this.baseUrl}/users?email=${encodeURIComponent(email)}&password=${encodeURIComponent(password)}`,
      )
      .pipe(
        map((users) => {
          const user = users[0];
          if (!user) {
            throw new Error('E-mail ou senha inválidos.');
          }
          this.persist(user);
          return user;
        }),
      );
  }

  loginWith(user: User): void {
    this.persist(user);
  }

  logout(): void {
    localStorage.removeItem(SESSION_KEY);
    this.sessionSignal.set(null);
  }

  isAuthenticated(): boolean {
    return this.sessionSignal() !== null;
  }

  updateStoredUser(user: User): void {
    this.persist(user);
  }

  private persist(user: User): void {
    localStorage.setItem(SESSION_KEY, JSON.stringify(user));
    this.sessionSignal.set(user);
  }

  private loadSession(): User | null {
    try {
      const raw = localStorage.getItem(SESSION_KEY);
      return raw ? (JSON.parse(raw) as User) : null;
    } catch {
      return null;
    }
  }
}