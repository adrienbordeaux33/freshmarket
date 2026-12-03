import { signal, WritableSignal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { routes } from '../../app.routes';
import { AuthService } from '../../services/auth';
import { Navbar } from './navbar';

describe('Navbar', () => {
  let component: Navbar;
  let fixture: ComponentFixture<Navbar>;
  let isAdmin: WritableSignal<boolean>;

  beforeEach(async () => {
    isAdmin = signal(false);
    await TestBed.configureTestingModule({
      imports: [Navbar],
      providers: [
        provideRouter(routes),
        {
          provide: AuthService,
          useValue: {
            isAdmin,
            isUser: vi.fn(() => false),
            isAuthenticated: vi.fn(() => false),
            logout: vi.fn(),
          },
        },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(Navbar);
    component = fixture.componentInstance;
    fixture.detectChanges();
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('shows the add-product link to administrators', () => {
    isAdmin.set(true);
    fixture.detectChanges();

    const addProductLink: HTMLAnchorElement | null = fixture.nativeElement.querySelector(
      'a[routerLink="/products/add"]',
    );

    expect(addProductLink?.textContent?.trim()).toBe('Ajouter un produit');
  });

  it('hides the add-product link from non-administrators', () => {
    expect(fixture.nativeElement.querySelector('a[routerLink="/products/add"]')).toBeNull();
  });
});
