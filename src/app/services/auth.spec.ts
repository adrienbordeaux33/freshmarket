import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideHttpClient } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import { AuthService } from './auth';
import { User } from '../models/users';

describe('AuthService', () => {
  const storageKey = 'fresh-market-current-user';
  const user: User = {
    id: '1',
    firstname: 'Ada',
    lastname: 'Lovelace',
    email: 'ada@example.com',
    role: 'admin',
  };

  let authService: AuthService;
  let httpTestingController: HttpTestingController;

  beforeEach(() => {
    localStorage.removeItem(storageKey);
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });

    httpTestingController = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpTestingController.verify();
    localStorage.removeItem(storageKey);
  });

  it('restores the authenticated user from local storage', () => {
    localStorage.setItem(storageKey, JSON.stringify(user));
    authService = TestBed.inject(AuthService);

    expect(authService.currentUser()).toEqual(user);
    expect(authService.isAuthenticated()).toBe(true);
    expect(authService.isAdmin()).toBe(true);
  });

  it('persists the user without the password after login', () => {
    authService = TestBed.inject(AuthService);
    let loginSucceeded = false;
    authService.login(user.email, 'secret').subscribe((success) => (loginSucceeded = success));

    const request = httpTestingController.expectOne(
      (req) => req.url === 'http://localhost:3000/users' && req.params.get('email') === user.email,
    );
    request.flush([{ ...user, password: 'secret' }]);

    expect(loginSucceeded).toBe(true);
    expect(authService.currentUser()).toEqual(user);
    expect(JSON.parse(localStorage.getItem(storageKey) ?? '{}')).toEqual(user);
  });

  it('creates a user account with the user role', () => {
    authService = TestBed.inject(AuthService);
    const newUser = {
      firstname: 'Grace',
      lastname: 'Hopper',
      email: 'grace@example.com',
      role: 'user' as const,
      password: 'secure-password',
    };
    authService.register(newUser).subscribe();

    const request = httpTestingController.expectOne(
      (req) => req.method === 'POST' && req.url === 'http://localhost:3000/users',
    );
    expect(request.request.body).toEqual(newUser);
    request.flush({ ...newUser, id: '3' });
  });

  it('clears the persisted user on logout', () => {
    localStorage.setItem(storageKey, JSON.stringify(user));
    authService = TestBed.inject(AuthService);
    authService.logout();

    expect(authService.currentUser()).toBeNull();
    expect(authService.isAuthenticated()).toBe(false);
    expect(localStorage.getItem(storageKey)).toBeNull();
  });
});
