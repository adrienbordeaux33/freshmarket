import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { of, throwError } from 'rxjs';
import { Product } from '../../models/products';
import { ProductService } from '../../services/products';
import { ProductForm } from './product-form';

describe('ProductForm', () => {
  let fixture: ComponentFixture<ProductForm>;
  let component: ProductForm;
  let addProduct: ReturnType<typeof vi.fn>;
  let navigate: ReturnType<typeof vi.fn>;

  const product: Product = {
    id: '1',
    name: 'Pomme',
    category: 'fruit',
    price: 2.5,
    image: '/pomme.jpg',
    description: 'Pomme fraîche',
    quantity: 5,
  };

  beforeEach(async () => {
    addProduct = vi.fn(() => of({ ...product, id: '2' }));
    navigate = vi.fn();

    await TestBed.configureTestingModule({
      imports: [ProductForm],
      providers: [
        { provide: ProductService, useValue: { addProduct } },
        { provide: Router, useValue: { navigate } },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(ProductForm);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('loads and refreshes the selected product for editing', () => {
    fixture.componentRef.setInput('product', product);
    fixture.detectChanges();

    expect(component.name()).toBe(product.name);
    expect(component.price()).toBe(product.price);
    expect(fixture.nativeElement.querySelector('h2')?.textContent).toContain('Modifier');

    fixture.componentRef.setInput('product', { ...product, name: 'Pomme verte' });
    fixture.detectChanges();

    expect(component.name()).toBe('Pomme verte');
  });

  it('updates signals from user input', () => {
    fixture.detectChanges();
    const nameInput: HTMLInputElement = fixture.nativeElement.querySelector('#product-name');
    nameInput.value = 'Poire';
    nameInput.dispatchEvent(new Event('input'));

    expect(component.name()).toBe('Poire');
  });

  it('emits normalized product data and uses the default image when none is provided', () => {
    fixture.componentRef.setInput('product', product);
    fixture.detectChanges();
    const saved = vi.fn();
    component.saved.subscribe(saved);
    component.name.set('  Poire  ');
    component.category.set('fruit');
    component.price.set(3);
    component.description.set('  Poire fraîche  ');
    component.quantity.set(4);
    component.image.set('  ');

    component.submit();

    expect(saved).toHaveBeenCalledWith({
      name: 'Poire',
      category: 'fruit',
      price: 3,
      description: 'Poire fraîche',
      quantity: 4,
      image: '/allProductsImage.jpg',
    });
  });

  it('rejects a blank name', () => {
    fixture.componentRef.setInput('product', product);
    fixture.detectChanges();
    component.name.set('   ');
    component.price.set(2);
    component.quantity.set(4);
    const saved = vi.fn();
    component.saved.subscribe(saved);

    component.submit();

    expect(saved).not.toHaveBeenCalled();
    expect(component.validationError()).toBe('Veuillez saisir un nom.');
  });

  it('creates a product and returns to the home page', () => {
    component.name.set(' Poire ');
    component.category.set('fruit');
    component.price.set(3);
    component.description.set('Fruit frais');
    component.quantity.set(4);
    component.image.set('');

    component.submit();

    expect(addProduct).toHaveBeenCalledWith({
      name: 'Poire',
      category: 'fruit',
      price: 3,
      description: 'Fruit frais',
      quantity: 4,
      image: '/allProductsImage.jpg',
    });
    expect(navigate).toHaveBeenCalledWith(['/']);
  });

  it('shows an error when product creation fails', () => {
    addProduct.mockReturnValue(throwError(() => new Error('Request failed')));
    component.name.set('Poire');
    component.category.set('fruit');
    component.price.set(3);
    component.description.set('Fruit frais');
    component.quantity.set(4);

    component.submit();

    expect(component.requestError()).toBe("L'ajout du produit a échoué. Réessayez.");
    expect(component.isSubmitting()).toBe(false);
  });
});
