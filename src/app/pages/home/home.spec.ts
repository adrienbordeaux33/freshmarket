import { provideHttpClient } from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting,
  TestRequest,
} from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { Product } from '../../models/products';
import { Home } from './home';

describe('Home', () => {
  const products: Product[] = [
    {
      id: '1',
      name: 'Pomme',
      category: 'fruit',
      price: 2.5,
      image: '',
      description: 'Fruit frais',
      quantity: 10,
    },
    {
      id: '2',
      name: 'Épinard',
      category: 'legume',
      price: 1.5,
      image: '',
      description: 'Légume vert',
      quantity: 10,
    },
    {
      id: '3',
      name: 'Poire',
      category: 'fruit',
      price: 3,
      image: '',
      description: 'Fruit doux',
      quantity: 10,
    },
  ];

  let component: Home;
  let fixture: ComponentFixture<Home>;
  let httpTestingController: HttpTestingController;
  let productsRequest: TestRequest;

  beforeEach(async () => {
    localStorage.removeItem('fresh-market-current-user');
    await TestBed.configureTestingModule({
      imports: [Home],
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(Home);
    component = fixture.componentInstance;
    httpTestingController = TestBed.inject(HttpTestingController);
    fixture.detectChanges();
    productsRequest = httpTestingController.expectOne('http://localhost:3000/products');
  });

  afterEach(() => {
    httpTestingController.verify();
    localStorage.removeItem('fresh-market-current-user');
  });

  it('should create', () => {
    expect(component).toBeTruthy();
    expect(component.isLoading()).toBe(true);
    expect(fixture.nativeElement.querySelector('.loading-state')).not.toBeNull();

    productsRequest.flush(products);
    fixture.detectChanges();

    expect(component.isLoading()).toBe(false);
    expect(fixture.nativeElement.querySelector('.loading-state')).toBeNull();
  });

  it('searches product names without requiring accents', () => {
    productsRequest.flush(products);
    fixture.detectChanges();
    component.setSearchKeyword('epinard');

    expect(component.filteredProducts().map((product) => product.id)).toEqual(['2']);
  });

  it('sorts filtered products by price in either direction', () => {
    productsRequest.flush(products);
    fixture.detectChanges();
    component.setPriceSort('ascending');
    expect(component.filteredProducts().map((product) => product.id)).toEqual(['2', '1', '3']);

    component.setPriceSort('descending');
    expect(component.filteredProducts().map((product) => product.id)).toEqual(['3', '1', '2']);
  });

  it('shows an error when the products request fails', () => {
    productsRequest.flush([], { status: 500, statusText: 'Server Error' });
    fixture.detectChanges();

    expect(component.isLoading()).toBe(false);
    expect(fixture.nativeElement.querySelector('[role="alert"]')?.textContent).toContain(
      'Le chargement des produits a échoué.',
    );
  });
});
