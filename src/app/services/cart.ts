import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { forkJoin, Observable, map, switchMap, throwError } from 'rxjs';
import { CartItem, ShoppingCart } from '../models/cart';
import { Product } from '../models/products';

export class CartOperationError extends Error {}

@Injectable({ providedIn: 'root' })
export class CartService {
  private http = inject(HttpClient);
  private readonly apiUrl = 'http://localhost:3000/carts';

  getCartForUser(userId: number | string): Observable<ShoppingCart | null> {
    return this.getCartsForUser(userId).pipe(map((carts) => this.mergeCarts(carts)));
  }

  addProduct(
    userId: number | string,
    product: Product,
    requestedQuantity: number,
  ): Observable<ShoppingCart> {
    if (!Number.isFinite(requestedQuantity) || requestedQuantity <= 0) {
      return throwError(() => new CartOperationError('Saisissez une quantité supérieure à zéro.'));
    }

    return this.getCartsForUser(userId).pipe(
      switchMap((carts) => {
        const cart = this.mergeCarts(carts);
        const items = cart?.items ?? [];
        const item = items.find((entry) => String(entry.productId) === String(product.id));
        const newQuantity = (item?.quantity ?? 0) + requestedQuantity;

        if (newQuantity > product.quantity) {
          return throwError(
            () =>
              new CartOperationError(
                `Stock insuffisant : ${product.quantity} kg disponibles au total pour ce produit.`,
              ),
          );
        }

        const updatedItems = item
          ? items.map((entry) =>
              String(entry.productId) === String(product.id)
                ? { ...entry, quantity: newQuantity }
                : entry,
            )
          : [...items, { productId: product.id, quantity: requestedQuantity }];

        return this.saveCart(userId, carts, updatedItems);
      }),
    );
  }

  removeProduct(userId: number | string, productId: number | string): Observable<ShoppingCart> {
    return this.getCartsForUser(userId).pipe(
      switchMap((carts) => {
        const cart = this.mergeCarts(carts);
        if (!cart || !cart.items.some((item) => String(item.productId) === String(productId))) {
          return throwError(
            () => new CartOperationError('Cet article est introuvable dans le panier.'),
          );
        }

        const updatedItems = cart.items.filter(
          (item) => String(item.productId) !== String(productId),
        );
        return this.saveCart(userId, carts, updatedItems);
      }),
    );
  }

  private saveCart(
    userId: number | string,
    carts: ShoppingCart[],
    items: CartItem[],
  ): Observable<ShoppingCart> {
    const cart = this.mergeCarts(carts);
    if (!cart) {
      return this.http.post<ShoppingCart>(this.apiUrl, { userId, items });
    }

    const saveRequest = this.http.put<ShoppingCart>(`${this.apiUrl}/${cart.id}`, {
      ...cart,
      items,
    });
    const duplicateCarts = carts.filter((entry) => String(entry.id) !== String(cart.id));
    if (duplicateCarts.length === 0) {
      return saveRequest;
    }

    return forkJoin({
      cart: saveRequest,
      duplicates: forkJoin(
        duplicateCarts.map((entry) => this.http.delete<void>(`${this.apiUrl}/${entry.id}`)),
      ),
    }).pipe(map(({ cart: savedCart }) => savedCart));
  }

  private getCartsForUser(userId: number | string): Observable<ShoppingCart[]> {
    return this.http.get<ShoppingCart[]>(this.apiUrl, {
      params: { 'userId.equals': String(userId) },
    });
  }

  private mergeCarts(carts: ShoppingCart[]): ShoppingCart | null {
    const [primaryCart] = carts;
    if (!primaryCart) {
      return null;
    }

    const itemsByProduct = new Map<string, CartItem>();
    for (const cart of carts) {
      for (const item of cart.items ?? []) {
        const key = String(item.productId);
        const existing = itemsByProduct.get(key);
        itemsByProduct.set(
          key,
          existing ? { ...existing, quantity: existing.quantity + item.quantity } : { ...item },
        );
      }
    }

    return { ...primaryCart, items: [...itemsByProduct.values()] };
  }
}
