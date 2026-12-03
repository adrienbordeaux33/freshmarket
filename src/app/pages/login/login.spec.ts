import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { of } from 'rxjs';
import { AuthService } from '../../services/auth';
import { Login } from './login';

describe('Login', () => {
  let component: Login;
  let fixture: ComponentFixture<Login>;
  let authService: { login: ReturnType<typeof vi.fn>; register: ReturnType<typeof vi.fn> };
  let router: { navigate: ReturnType<typeof vi.fn> };

  beforeEach(async () => {
    authService = {
      login: vi.fn(),
      register: vi.fn(),
    };
    router = { navigate: vi.fn() };
    await TestBed.configureTestingModule({
      imports: [Login],
      providers: [
        { provide: AuthService, useValue: authService },
        { provide: Router, useValue: router },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(Login);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('creates an account and returns to the login form', () => {
    authService.register.mockReturnValue(of({ id: '3' }));
    component.registrationFirstname = '  Grace ';
    component.registrationLastname = 'Hopper  ';
    component.registrationEmail = ' grace@example.com ';
    component.registrationPassword = 'secure-password';
    component.registrationPasswordConfirmation = 'secure-password';

    component.createAccount();

    expect(authService.register).toHaveBeenCalledWith({
      firstname: 'Grace',
      lastname: 'Hopper',
      email: 'grace@example.com',
      role: 'user',
      password: 'secure-password',
    });
    expect(component.showRegistrationForm).toBe(false);
    expect(component.email).toBe('grace@example.com');
    expect(component.password).toBe('');
    expect(router.navigate).toHaveBeenCalledWith(['/login']);
  });

  it('rejects account creation when the password confirmation does not match', () => {
    component.registrationFirstname = 'Grace';
    component.registrationLastname = 'Hopper';
    component.registrationEmail = 'grace@example.com';
    component.registrationPassword = 'secure-password';
    component.registrationPasswordConfirmation = 'different-password';

    component.createAccount();

    expect(authService.register).not.toHaveBeenCalled();
    expect(component.errorMessage).toBe('Les mots de passe ne correspondent pas.');
  });
});
