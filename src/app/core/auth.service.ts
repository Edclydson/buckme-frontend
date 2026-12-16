import { Injectable, computed, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { Observable, tap } from 'rxjs';
import { AuthResponse, UserProfile } from './models';
import { UiStateService } from './ui-state.service';

const TOKEN_KEY = 'buckme_jwt';
const USER_KEY = 'buckme_user';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly router = inject(Router);
  private readonly uiState = inject(UiStateService);

  readonly token = signal<string | null>(this.readStorage(TOKEN_KEY));
  readonly user = signal<UserProfile | null>(this.readUser());
  readonly isAuthenticated = computed(() => !!this.token());

  login(identifier: string, password: string): Observable<AuthResponse> {
    return this.http
      .post<AuthResponse>('/api/auth/login', { identifier, password })
      .pipe(tap((res) => this.persistSession(res)));
  }

  register(payload: {
    fullName: string;
    email: string;
    buckTag: string;
    password: string;
  }): Observable<AuthResponse> {
    return this.http
      .post<AuthResponse>('/api/auth/register', payload)
      .pipe(tap((res) => this.persistSession(res)));
  }

  logout(): void {
    this.token.set(null);
    this.user.set(null);
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    this.uiState.setPremiumTheme(false);
    this.router.navigate(['/auth']);
  }

  private persistSession(res: AuthResponse): void {
    this.token.set(res.token);
    this.user.set(res.user);
    localStorage.setItem(TOKEN_KEY, res.token);
    localStorage.setItem(USER_KEY, JSON.stringify(res.user));
  }

  private readStorage(key: string): string | null {
    try {
      return localStorage.getItem(key);
    } catch {
      return null;
    }
  }

  private readUser(): UserProfile | null {
    try {
      const raw = localStorage.getItem(USER_KEY);
      return raw ? (JSON.parse(raw) as UserProfile) : null;
    } catch {
      return null;
    }
  }
}
