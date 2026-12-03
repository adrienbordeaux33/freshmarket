import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { Product } from '../models/products';
import { CartOperationError, CartService } from './cart';

describe('CartService', () => {
  const apiUrl = 'http://localhost:3000/carts';
  const product: Product = {
    id: '1',
    name: 'Pomme',
    category: 'fruit',
    price: 2.5,
    image: '/allProductsImage.jpg',
    description: 'Pomme fraîche',
    quantity: 5,
  };

  let cartService: CartService;
  let httpTestingController: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    cartService = TestBed.inject(CartService);
    httpTestingController = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpTestingController.verify());

  it('creates a persistent cart with the requested product quantity', () => {
    let savedCart: unknown;
    cartService.addProduct('2', product, 1.5).subscribe((cart) => (savedCart = cart));

    httpTestingController
      .expectOne(
        (request) =>
          request.method === 'GET' &&
          request.url === apiUrl &&
          request.params.get('userId.equals') === '2',
      )
      .flush([]);

    const createRequest = httpTestingController.expectOne(
      (request) => request.method === 'POST' && request.url === apiUrl,
    );
    expect(createRequest.request.body).toEqual({
      userId: '2',
      items: [{ productId: '1', quantity: 1.5 }],
    });
    createRequest.flush({
      id: 1,
      userId: '2',
      items: [{ productId: '1', quantity: 1.5 }],
    });

    expect(savedCart).toEqual({
      id: 1,
      userId: '2',
      items: [{ productId: '1', quantity: 1.5 }],
    });
  });

  it('merges duplicate cart records when updating the cart', () => {
    let updatedCart: unknown;
    cartService.addProduct('2', product, 2).subscribe((cart) => (updatedCart = cart));

    httpTestingController
      .expectOne(
        (request) =>
          request.method === 'GET' &&
          request.url === apiUrl &&
          request.params.get('userId.equals') === '2',
      )
      .flush([
        {
          id: 1,
          userId: '2',
          items: [
            { productId: '1', quantity: 1 },
            { productId: '2', quantity: 2 },
          ],
        },
        {
          id: 2,
          userId: '2',
          items: [{ productId: '1', quantity: 1.5 }],
        },
      ]);

    const updateRequest = httpTestingController.expectOne(
      (request) => request.method === 'PUT' && request.url === `${apiUrl}/1`,
    );
    expect(updateRequest.request.body.items).toEqual([
      { productId: '1', quantity: 4.5 },
      { productId: '2', quantity: 2 },
    ]);
    updateRequest.flush({
      id: 1,
      userId: '2',
      items: [
        { productId: '1', quantity: 4.5 },
        { productId: '2', quantity: 2 },
      ],
    });
    httpTestingController
      .expectOne((request) => request.method === 'DELETE' && request.url === `${apiUrl}/2`)
      .flush(null);

    expect(updatedCart).toEqual({
      id: 1,
      userId: '2',
      items: [
        { productId: '1', quantity: 4.5 },
        { productId: '2', quantity: 2 },
      ],
    });
  });

  it('rejects adding a quantity that would exceed the available stock', () => {
    let addError: unknown;
    cartService.addProduct('2', product, 2).subscribe({ error: (error) => (addError = error) });

    httpTestingController
      .expectOne((request) => request.method === 'GET' && request.url === apiUrl)
      .flush([
        {
          id: 1,
          userId: '2',
          items: [{ productId: '1', quantity: 4 }],
        },
      ]);

    expect(addError).toBeInstanceOf(CartOperationError);
    expect((addError as Error).message).toContain('Stock insuffisant');
  });

  it('removes a product from the persisted cart', () => {
    let updatedCart: unknown;
    cartService.removeProduct('2', '1').subscribe((cart) => (updatedCart = cart));

    httpTestingController
      .expectOne(
        (request) =>
          request.method === 'GET' &&
          request.url === apiUrl &&
          request.params.get('userId.equals') === '2',
      )
      .flush([
        {
          id: 1,
          userId: '2',
          items: [
            { productId: '1', quantity: 1 },
            { productId: '2', quantity: 3 },
          ],
        },
      ]);

    const updateRequest = httpTestingController.expectOne(
      (request) => request.method === 'PUT' && request.url === `${apiUrl}/1`,
    );
    expect(updateRequest.request.body.items).toEqual([{ productId: '2', quantity: 3 }]);
    updateRequest.flush({
      id: 1,
      userId: '2',
      items: [{ productId: '2', quantity: 3 }],
    });

    expect(updatedCart).toEqual({
      id: 1,
      userId: '2',
      items: [{ productId: '2', quantity: 3 }],
    });
  });
});
