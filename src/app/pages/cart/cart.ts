import { DecimalPipe } from '@angular/common';
import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { forkJoin } from 'rxjs';
import { CartItem } from '../../models/cart';
import { Product } from '../../models/products';
import { AuthService } from '../../services/auth';
import { CartService } from '../../services/cart';
import { ProductService } from '../../services/products';

interface CartLineView {
  item: CartItem;
  product: Product | null;
}

@Component({
  imports: [DecimalPipe, RouterLink],
  selector: 'app-cart',
  styleUrl: './cart.scss',
  templateUrl: './cart.html',
})
export class Cart implements OnInit {
  private readonly authService = inject(AuthService);
  private readonly cartService = inject(CartService);
  private readonly productService = inject(ProductService);
  private readonly router = inject(Router);

  readonly lines = signal<CartLineView[]>([]);
  readonly isLoading = signal(true);
  readonly errorMessage = signal('');
  readonly removeErrorMessage = signal('');
  readonly removingProductId = signal<string | null>(null);
  readonly total = computed(() =>
    this.lines().reduce((sum, line) => sum + (line.product?.price ?? 0) * line.item.quantity, 0),
  );
  private currentUserId: number | string | null = null;

  ngOnInit(): void {
    const user = this.authService.currentUser();
    if (user?.role !== 'user') {
      this.router.navigate(['/']);
      return;
    }
    this.currentUserId = user.id;

    forkJoin({
      cart: this.cartService.getCartForUser(user.id),
      products: this.productService.getProduct(),
    }).subscribe({
      next: ({ cart, products }) => {
        const productsById = new Map(products.map((product) => [String(product.id), product]));
        this.lines.set(
          (cart?.items ?? []).map((item) => ({
            item,
            product: productsById.get(String(item.productId)) ?? null,
          })),
        );
        this.isLoading.set(false);
      },
      error: () => {
        this.errorMessage.set('Impossible de charger le panier. Réessayez.');
        this.isLoading.set(false);
      },
    });
  }

  removeItem(productId: number | string): void {
    if (this.currentUserId === null) {
      this.removeErrorMessage.set('Connectez-vous pour modifier votre panier.');
      return;
    }

    this.removeErrorMessage.set('');
    this.removingProductId.set(String(productId));
    this.cartService.removeProduct(this.currentUserId, productId).subscribe({
      next: (cart) => {
        const productsById = new Map(
          this.lines().map((line) => [String(line.item.productId), line.product]),
        );
        this.lines.set(
          cart.items.map((item) => ({
            item,
            product: productsById.get(String(item.productId)) ?? null,
          })),
        );
        this.removingProductId.set(null);
      },
      error: () => {
        this.removeErrorMessage.set("Impossible de retirer l'article. Réessayez.");
        this.removingProductId.set(null);
      },
    });
  }

  isRemoving(productId: number | string): boolean {
    return this.removingProductId() === String(productId);
  }
}
