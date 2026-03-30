import { Injectable, computed, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, catchError, map, of, tap } from 'rxjs';
import type { UserRole } from './user.service';

export interface AuthUser {
  username: string;
  email: string;
  role: UserRole;
}

export interface AuthSession {
  token: string;
  user: AuthUser;
}

interface MockAuthAccount {
  username: string;
  password: string;
  email: string;
  role: UserRole;
  token: string;
}

interface RegisterPayload {
  username: string;
  email: string;
  password: string;
  role: UserRole;
}

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private static readonly extraAccountsStorageKey = 'mockAuthAccounts';
  private readonly http = inject(HttpClient);
  private readonly tokenSignal = signal<string | null>(localStorage.getItem('token'));
  private readonly currentUserSignal = signal<AuthUser | null>(this.readStoredUser());

  readonly token = this.tokenSignal.asReadonly();
  readonly currentUser = this.currentUserSignal.asReadonly();
  readonly isAuthenticated = computed(() => !!this.tokenSignal());

  login(username: string, password: string): Observable<boolean> {
    return this.getAccounts().pipe(
      map((accounts) =>
        accounts.find(
          (account) => account.username === username && account.password === password,
        ) ?? null,
      ),
      map((account) => {
        if (account) {
          return {
            token: account.token,
            user: {
              username: account.username,
              email: account.email,
              role: account.role,
            },
          } satisfies AuthSession;
        }

        return null;
      }),
      tap((session) => {
        if (session) {
          this.persistSession(session);
        }
      }),
      map((session) => !!session),
      catchError(() => of(false)),
    );
  }

  register(payload: RegisterPayload): Observable<{ success: boolean; reason?: string }> {
    return this.getAccounts().pipe(
      map((accounts) => {
        const usernameExists = accounts.some(
          (account) => account.username.toLowerCase() === payload.username.toLowerCase(),
        );
        const emailExists = accounts.some(
          (account) => account.email.toLowerCase() === payload.email.toLowerCase(),
        );

        if (usernameExists) {
          return { success: false, reason: 'Username already exists.' };
        }

        if (emailExists) {
          return { success: false, reason: 'Email already exists.' };
        }

        const account: MockAuthAccount = {
          username: payload.username,
          email: payload.email,
          password: payload.password,
          role: payload.role,
          token: `dummy-token-${payload.username.toLowerCase()}`,
        };

        this.persistExtraAccount(account);
        return { success: true };
      }),
      catchError(() =>
        of({ success: false, reason: 'Unable to create account right now.' }),
      ),
    );
  }

  logout(): void {
    localStorage.removeItem('token');
    localStorage.removeItem('currentUser');
    this.tokenSignal.set(null);
    this.currentUserSignal.set(null);
  }

  isLoggedIn(): boolean {
    return this.isAuthenticated();
  }

  getToken(): string | null {
    return this.tokenSignal();
  }

  hasAnyRole(roles: UserRole[]): boolean {
    const user = this.currentUserSignal();
    return !!user && roles.includes(user.role);
  }

  private getAccounts(): Observable<MockAuthAccount[]> {
    return this.http.get<MockAuthAccount[]>('/mock-data/auth-accounts.json').pipe(
      map((accounts) => [...accounts, ...this.readExtraAccounts()]),
      catchError(() => of(this.readExtraAccounts())),
    );
  }

  private persistSession(session: AuthSession): void {
    localStorage.setItem('token', session.token);
    localStorage.setItem('currentUser', JSON.stringify(session.user));
    this.tokenSignal.set(session.token);
    this.currentUserSignal.set(session.user);
  }

  private readStoredUser(): AuthUser | null {
    const rawUser = localStorage.getItem('currentUser');

    if (!rawUser) {
      return null;
    }

    try {
      return JSON.parse(rawUser) as AuthUser;
    } catch {
      localStorage.removeItem('currentUser');
      return null;
    }
  }

  private persistExtraAccount(account: MockAuthAccount): void {
    const accounts = this.readExtraAccounts();
    accounts.push(account);
    localStorage.setItem(
      AuthService.extraAccountsStorageKey,
      JSON.stringify(accounts),
    );
  }

  private readExtraAccounts(): MockAuthAccount[] {
    const rawAccounts = localStorage.getItem(AuthService.extraAccountsStorageKey);

    if (!rawAccounts) {
      return [];
    }

    try {
      return JSON.parse(rawAccounts) as MockAuthAccount[];
    } catch {
      localStorage.removeItem(AuthService.extraAccountsStorageKey);
      return [];
    }
  }
}
