import { TestBed } from '@angular/core/testing';
import {
  ActivatedRouteSnapshot,
  CanActivateFn,
  provideRouter,
  Router,
  RouterStateSnapshot,
  UrlTree,
} from '@angular/router';
import { AuthService } from '../services/auth';
import { adminGuard } from './admin-guard';

describe('adminGuard', () => {
  let isAuthenticated: ReturnType<typeof vi.fn>;
  let isAdmin: ReturnType<typeof vi.fn>;
  let router: Router;

  const executeGuard: CanActivateFn = (...guardParameters) =>
    TestBed.runInInjectionContext(() => adminGuard(...guardParameters));

  beforeEach(() => {
    isAuthenticated = vi.fn(() => false);
    isAdmin = vi.fn(() => false);

    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        { provide: AuthService, useValue: { isAuthenticated, isAdmin } },
      ],
    });

    router = TestBed.inject(Router);
  });

  it('allows an authenticated administrator', () => {
    isAuthenticated.mockReturnValue(true);
    isAdmin.mockReturnValue(true);

    expect(executeGuard({} as ActivatedRouteSnapshot, {} as RouterStateSnapshot)).toBe(true);
  });

  it('redirects an unauthenticated visitor to login', () => {
    const result = executeGuard({} as ActivatedRouteSnapshot, {} as RouterStateSnapshot);

    expect(router.serializeUrl(result as UrlTree)).toBe('/login');
  });

  it('redirects an authenticated non-admin to the home page', () => {
    isAuthenticated.mockReturnValue(true);

    const result = executeGuard({} as ActivatedRouteSnapshot, {} as RouterStateSnapshot);

    expect(router.serializeUrl(result as UrlTree)).toBe('/');
  });
});
