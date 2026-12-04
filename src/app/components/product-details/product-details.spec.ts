import { provideHttpClient } from '@angular/common/http';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { of } from 'rxjs';
import { Product } from '../../models/products';
import { AuthService } from '../../services/auth';
import { CartService } from '../../services/cart';
import { ProductService } from '../../services/products';
import { ProductDetails } from './product-details';

describe('ProductDetails', () => {
  let component: ProductDetails;
  let fixture: ComponentFixture<ProductDetails>;
  const product: Product = {
    id: 1,
    name: 'Pommes',
    category: 'fruit',
    price: 2,
    image: '',
    description: '',
    quantity: 5,
  };
  let cartItems: { productId: number | string; quantity: number }[];

  beforeEach(async () => {
    cartItems = [{ productId: product.id, quantity: 2 }];
    await TestBed.configureTestingModule({
      imports: [ProductDetails],
      providers: [
        provideHttpClient(),
        provideRouter([]),
        {
          provide: AuthService,
          useValue: {
            currentUser: () => ({ id: 1, role: 'user' }),
            isAdmin: () => false,
            isUser: () => true,
            isAuthenticated: () => true,
          },
        },
        {
          provide: ProductService,
          useValue: {
            getProductById: () => of(product),
          },
        },
        {
          provide: CartService,
          useValue: {
            getCartForUser: () => of({ id: 1, userId: 1, items: cartItems }),
            addProduct: (_userId: number, _product: Product, quantity: number) => {
              const item = cartItems.find((entry) => entry.productId === product.id);
              cartItems = [{ productId: product.id, quantity: (item?.quantity ?? 0) + quantity }];
              return of({ id: 1, userId: 1, items: cartItems });
            },
          },
        },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(ProductDetails);
    component = fixture.componentInstance;
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('updates the displayed available quantity after adding to the cart', () => {
    fixture.componentRef.setInput('product', product);
    fixture.detectChanges();

    expect(component.availableQuantity()).toBe(3);

    component.addToCart();
    fixture.detectChanges();

    expect(component.availableQuantity()).toBe(2);
    expect(fixture.nativeElement.querySelector('.product-quantity').textContent).toContain(
      '2 kg',
    );
  });
});
