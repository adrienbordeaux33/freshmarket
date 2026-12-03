import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute, Router } from '@angular/router';
import { Product } from '../../models/products';
import { AuthService } from '../../services/auth';
import { CartService } from '../../services/cart';
import { ProductService } from '../../services/products';
import { ProductDetails } from './product-details';
import { ProductDraft } from '../product-form/product-form';
import { of } from 'rxjs';

describe('ProductDetails', () => {
  let component: ProductDetails;
  let fixture: ComponentFixture<ProductDetails>;
  let router: { navigate: ReturnType<typeof vi.fn> };
  let isAuthenticated: ReturnType<typeof vi.fn>;
  let isAdmin: ReturnType<typeof vi.fn>;
  let productService: {
    getProduct: ReturnType<typeof vi.fn>;
    updateProduct: ReturnType<typeof vi.fn>;
  };
  const product: Product = {
    id: '1',
    name: 'Pomme',
    category: 'fruit',
    price: 2.5,
    image: '/allProductsImage.jpg',
    description: 'Pomme fraîche',
    quantity: 5,
  };

  beforeEach(async () => {
    router = { navigate: vi.fn() };
    isAuthenticated = vi.fn(() => false);
    isAdmin = vi.fn(() => false);
    productService = {
      getProduct: vi.fn(() => of([])),
      updateProduct: vi.fn((id, data) => of({ ...product, id, ...data })),
    };
    await TestBed.configureTestingModule({
      imports: [ProductDetails],
      providers: [
        {
          provide: ActivatedRoute,
          useValue: { snapshot: { paramMap: { get: () => null }, data: {} } },
        },
        { provide: Router, useValue: router },
        { provide: ProductService, useValue: productService },
        {
          provide: AuthService,
          useValue: {
            isAdmin,
            isUser: vi.fn(() => false),
            isAuthenticated,
            currentUser: vi.fn(() => null),
          },
        },
        { provide: CartService, useValue: {} },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(ProductDetails);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('shows a login-to-order button for guests and navigates to login when clicked', () => {
    fixture.componentRef.setInput('product', product);
    fixture.detectChanges();

    const loginButton: HTMLButtonElement | null =
      fixture.nativeElement.querySelector('.login-button');
    expect(loginButton?.textContent?.trim()).toBe('Se connecter pour commander');

    loginButton?.click();

    expect(router.navigate).toHaveBeenCalledWith(['/login']);
  });

  it('hides the login-to-order button for authenticated users', () => {
    isAuthenticated.mockReturnValue(true);
    fixture.componentRef.setInput('product', product);
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('.login-button')).toBeNull();
  });

  it('sends an administrator to the guarded product edit route', () => {
    isAdmin.mockReturnValue(true);
    fixture.componentRef.setInput('product', product);
    fixture.detectChanges();

    component.startEditing();

    expect(router.navigate).toHaveBeenCalledWith(['/products', product.id, 'edit']);
  });

  it('does not keep a stale route product when an updated modal selection is cleared', () => {
    isAdmin.mockReturnValue(true);
    fixture.componentRef.setInput('product', product);
    fixture.detectChanges();

    const updatedProduct: ProductDraft = {
      name: 'Pomme verte',
      category: product.category,
      price: product.price,
      image: product.image,
      description: product.description,
      quantity: product.quantity,
    };
    component.saveChanges(updatedProduct);
    fixture.componentRef.setInput('product', null);
    fixture.detectChanges();

    expect(productService.updateProduct).toHaveBeenCalledWith(product.id, updatedProduct);
    expect(component.displayProduct()).toBeNull();
    expect(fixture.nativeElement.querySelector('.modal')).toBeNull();
  });
});
