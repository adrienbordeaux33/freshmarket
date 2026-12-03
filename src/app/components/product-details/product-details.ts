import {
  Component,
  computed,
  inject,
  input,
  OnChanges,
  OnInit,
  output,
  signal,
  SimpleChanges,
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Product } from '../../models/products';
import { ProductDraft, ProductForm } from '../product-form/product-form';
import { ActivatedRoute, Router } from '@angular/router';
import { ProductService } from '../../services/products';
import { AuthService } from '../../services/auth';
import { CartOperationError, CartService } from '../../services/cart';
import { switchMap } from 'rxjs';

@Component({
  imports: [FormsModule, ProductForm],
  selector: 'app-product-details',
  styleUrl: './product-details.scss',
  templateUrl: './product-details.html',
})
export class ProductDetails implements OnInit, OnChanges {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private productService = inject(ProductService);
  private authService = inject(AuthService);
  private cartService = inject(CartService);

  product = input<Product | null>(null);
  startInEditMode = input(false);
  closed = output<void>();
  saved = output<Product>();
  deleted = output<number | string>();
  private routeProduct = signal<Product | null>(null);
  displayProduct = computed(() => this.product() ?? this.routeProduct());
  isAdmin = this.authService.isAdmin;
  isUser = this.authService.isUser;
  isAuthenticated = this.authService.isAuthenticated;
  isEditing = signal(false);
  isAddingToCart = signal(false);

  cartQuantity: number | null = 1;
  formError = '';
  cartSuccessMessage = '';

  ngOnChanges(changes: SimpleChanges) {
    if (changes['product'] || changes['startInEditMode']) {
      const product = this.product();
      if (product) {
        this.isEditing.set(this.startInEditMode() && this.authService.isAdmin());
        this.cartQuantity = Math.min(1, product.quantity);
      }
      this.formError = '';
      this.cartSuccessMessage = '';
    }
  }

  ngOnInit() {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.productService.getProductById(id).subscribe({
        next: (product) => {
          this.routeProduct.set(product);
          if (this.route.snapshot.data['adminEdit'] === true && this.authService.isAdmin()) {
            this.isEditing.set(true);
          }
        },
        error: () => {
          this.formError = 'Le chargement du produit a échoué. Réessayez.';
        },
      });
    }
  }

  addToCart() {
    const product = this.displayProduct();
    const user = this.authService.currentUser();
    const requestedQuantity = this.cartQuantity;

    if (!product || user?.role !== 'user') {
      this.formError = 'Connectez-vous avec un compte utilisateur pour ajouter au panier.';
      return;
    }

    if (
      requestedQuantity === null ||
      !Number.isFinite(requestedQuantity) ||
      requestedQuantity <= 0
    ) {
      this.formError = 'Saisissez une quantité supérieure à zéro.';
      return;
    }

    this.formError = '';
    this.cartSuccessMessage = '';
    this.isAddingToCart.set(true);

    this.productService
      .getProductById(product.id)
      .pipe(
        switchMap((currentProduct) =>
          this.cartService.addProduct(user.id, currentProduct, requestedQuantity),
        ),
      )
      .subscribe({
        next: () => {
          this.cartSuccessMessage = 'Produit ajouté au panier.';
          this.isAddingToCart.set(false);
        },
        error: (error: unknown) => {
          this.formError =
            error instanceof CartOperationError
              ? error.message
              : "L'ajout au panier a échoué. Réessayez.";
          this.isAddingToCart.set(false);
        },
      });
  }

  startEditing() {
    const product = this.displayProduct();
    if (!product || !this.authService.isAdmin()) {
      return;
    }

    this.formError = '';
    this.router.navigate(['/products', product.id, 'edit']);
  }

  cancelEditing() {
    this.formError = '';
    this.isEditing.set(false);

    if (this.route.snapshot.data['adminEdit'] === true) {
      const product = this.displayProduct();
      if (product) {
        this.router.navigate(['/products', product.id]);
      }
    }
  }

  saveChanges(productData: ProductDraft) {
    const product = this.displayProduct();
    if (!product || !this.authService.isAdmin()) {
      this.formError = 'Seuls les administrateurs peuvent modifier un produit.';
      return;
    }

    this.formError = '';
    this.productService.updateProduct(product.id, productData).subscribe({
      next: (savedProduct) => {
        if (this.product() === null) {
          this.routeProduct.set(savedProduct);
        }
        this.isEditing.set(false);
        if (this.route.snapshot.data['adminEdit'] === true) {
          this.router.navigate(['/products', savedProduct.id]);
        }
        this.saved.emit(savedProduct);
      },
      error: () => {
        this.formError = 'La modification du produit a échoué. Réessayez.';
      },
    });
  }

  deleteProduct() {
    const product = this.displayProduct();
    if (!product || !this.authService.isAdmin()) {
      this.formError = 'Seuls les administrateurs peuvent supprimer un produit.';
      return;
    }
    if (!window.confirm(`Supprimer « ${product.name} » ? Cette action est irréversible.`)) {
      return;
    }

    this.formError = '';
    this.productService.deleteProduct(product.id).subscribe({
      next: () => {
        this.deleted.emit(product.id);
        this.closeDetails();
      },
      error: () => {
        this.formError = 'La suppression du produit a échoué. Réessayez.';
      },
    });
  }

  closeDetails() {
    if (this.product() !== null) {
      this.isEditing.set(false);
      this.closed.emit();
      return;
    }

    this.router.navigate(['/']);
  }

  goToLogin() {
    this.router.navigate(['/login']);
  }
}
