import { Injectable, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, catchError, delay, of, tap, throwError } from 'rxjs';

export type UserRole = 'Admin' | 'Manager' | 'Analyst' | 'Support';
export type UserStatus = 'Active' | 'Invited' | 'Suspended';

export interface AdminUser {
  id: number;
  name: string;
  email: string;
  role: UserRole;
  status: UserStatus;
  lastActive: string;
}

@Injectable({
  providedIn: 'root',
})
export class UserService {
  private readonly http = inject(HttpClient);
  private readonly usersSignal = signal<AdminUser[]>([]);

  readonly users = this.usersSignal.asReadonly();

  getUsers(): Observable<AdminUser[]> {
    if (this.usersSignal().length) {
      return of(this.usersSignal()).pipe(delay(150));
    }

    return this.http.get<AdminUser[]>('/mock-data/users.json').pipe(
      tap((users) => this.usersSignal.set(users)),
      catchError(() => of([])),
    );
  }

  addUser(user: Omit<AdminUser, 'id'>): Observable<AdminUser> {
    const nextId = Math.max(...this.usersSignal().map((item) => item.id), 100) + 1;
    const createdUser = { id: nextId, ...user };

    this.usersSignal.update((users) => [createdUser, ...users]);
    return of(createdUser).pipe(delay(250));
  }

  updateUser(updatedUser: AdminUser): Observable<AdminUser> {
    this.usersSignal.update((users) =>
      users.map((user) => (user.id === updatedUser.id ? updatedUser : user)),
    );

    return of(updatedUser).pipe(delay(250));
  }

  deleteUser(userId: number): Observable<void> {
    const userExists = this.usersSignal().some((user) => user.id === userId);

    if (!userExists) {
      return throwError(() => new Error('User not found'));
    }

    this.usersSignal.update((users) => users.filter((user) => user.id !== userId));
    return of(void 0).pipe(delay(250));
  }
}
