import { HttpClient } from '@angular/common/http';
import { computed, inject, Injectable, signal } from '@angular/core';
import { map, Observable, tap } from 'rxjs';
import { User } from '../models/users';

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private http = inject(HttpClient);
  private apiUrl = 'http://localhost:3000/users';
  private readonly storageKey = 'fresh-market-current-user';

  currentUser = signal<User | null>(this.readStoredUser());
  isAuthenticated = computed(() => this.currentUser() !== null);
  isAdmin = computed(() => this.currentUser()?.role === 'admin');
  isUser = computed(() => this.currentUser()?.role === 'user');

  login(email: string, password: string): Observable<boolean> {
    return this.http.get<User[]>(this.apiUrl, { params: { email, password } }).pipe(
      tap((users) => {
        if (users.length > 0) {
          const { password: _, ...userWithoutPassword } = users[0] as User & { password?: string };
          this.setCurrentUser(userWithoutPassword);
        } else {
          this.setCurrentUser(null);
        }
      }),
      map((users) => users.length > 0),
    );
  }

  register(
    user: Omit<User, 'id'> & { password: string },
  ): Observable<User & { password: string }> {
    return this.http.post<User & { password: string }>(this.apiUrl, user);
  }

  logout(): void {
    this.setCurrentUser(null);
  }

  private readStoredUser(): User | null {
    if (typeof localStorage === 'undefined') {
      return null;
    }

    const storedUser = localStorage.getItem(this.storageKey);
    if (!storedUser) {
      return null;
    }

    try {
      const user: unknown = JSON.parse(storedUser);
      if (this.isStoredUser(user)) {
        return {
          id: user.id,
          firstname: user.firstname,
          lastname: user.lastname,
          email: user.email,
          role: user.role,
        };
      }
    } catch {}

    localStorage.removeItem(this.storageKey);
    return null;
  }

  private isStoredUser(value: unknown): value is User {
    if (typeof value !== 'object' || value === null) {
      return false;
    }

    const user = value as Partial<User>;
    return (
      (typeof user.id === 'number' || typeof user.id === 'string') &&
      typeof user.firstname === 'string' &&
      typeof user.lastname === 'string' &&
      typeof user.email === 'string' &&
      (user.role === 'admin' || user.role === 'user')
    );
  }

  private setCurrentUser(user: User | null): void {
    if (typeof localStorage !== 'undefined') {
      if (user) {
        localStorage.setItem(this.storageKey, JSON.stringify(user));
      } else {
        localStorage.removeItem(this.storageKey);
      }
    }

    this.currentUser.set(user);
  }
}
