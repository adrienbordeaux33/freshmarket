import { Component, inject, input, linkedSignal, output, signal } from '@angular/core';
import { Router } from '@angular/router';
import { ProductService } from '../../services/products';
import { Product } from '../../models/products';

export type ProductDraft = Omit<Product, 'id'>;

@Component({
  selector: 'app-product-form',
  styleUrl: './product-form.scss',
  templateUrl: './product-form.html',
})
export class ProductForm {
  private productService = inject(ProductService);
  private router = inject(Router);

  product = input<Product | null>(null);
  error = input('');
  variant = input<'page' | 'modal'>('page');
  saved = output<ProductDraft>();
  cancelled = output<void>();
  requestError = signal('');
  isSubmitting = signal(false);

  name = linkedSignal(() => this.product()?.name ?? '');
  category = linkedSignal(() => this.product()?.category ?? '');
  price = linkedSignal(() => this.product()?.price ?? null);
  description = linkedSignal(() => this.product()?.description ?? '');
  quantity = linkedSignal(() => this.product()?.quantity ?? null);
  image = linkedSignal(() => this.product()?.image ?? '');
  validationError = linkedSignal({
    source: this.product,
    computation: () => '',
  });

  readonly categories = [
    { value: 'fruit', label: 'Fruits' },
    { value: 'legume', label: 'Légumes' },
    { value: 'epice', label: 'Épices' },
  ];

  onSubmit(event: Event) {
    event.preventDefault();
    this.submit();
  }

  updateName(event: Event) {
    if (event.target instanceof HTMLInputElement) {
      this.name.set(event.target.value);
    }
  }

  updateCategory(event: Event) {
    if (event.target instanceof HTMLSelectElement) {
      this.category.set(event.target.value);
    }
  }

  updatePrice(event: Event) {
    this.price.set(this.readNumber(event));
  }

  updateDescription(event: Event) {
    if (event.target instanceof HTMLTextAreaElement) {
      this.description.set(event.target.value);
    }
  }

  updateQuantity(event: Event) {
    this.quantity.set(this.readNumber(event));
  }

  updateImage(event: Event) {
    if (event.target instanceof HTMLInputElement) {
      this.image.set(event.target.value);
    }
  }

  submit() {
    const name = this.name().trim();
    const price = this.price();
    const quantity = this.quantity();

    if (!name) {
      this.validationError.set('Veuillez saisir un nom.');
      return;
    }

    if (price === null || quantity === null) {
      this.validationError.set('Veuillez saisir un prix et une quantité.');
      return;
    }

    this.validationError.set('');
    const productDraft: ProductDraft = {
      name,
      category: this.category().trim(),
      price,
      description: this.description().trim(),
      quantity,
      image: this.image().trim() || '/allProductsImage.jpg',
    };

    if (this.product()) {
      this.saved.emit(productDraft);
      return;
    }

    this.requestError.set('');
    this.isSubmitting.set(true);
    this.productService.addProduct(productDraft).subscribe({
      next: () => {
        this.isSubmitting.set(false);
        this.router.navigate(['/']);
      },
      error: () => {
        this.isSubmitting.set(false);
        this.requestError.set("L'ajout du produit a échoué. Réessayez.");
      },
    });
  }

  private readNumber(event: Event): number | null {
    if (!(event.target instanceof HTMLInputElement) || event.target.value === '') {
      return null;
    }

    return Number.isFinite(event.target.valueAsNumber) ? event.target.valueAsNumber : null;
  }
}
