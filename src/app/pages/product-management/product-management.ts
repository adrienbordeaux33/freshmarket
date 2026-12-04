import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { Product } from '../../models/products';
import { ProductService } from '../../services/products';

@Component({
  imports: [FormsModule],
  selector: 'app-product-management',
  styleUrl: './product-management.scss',
  templateUrl: './product-management.html',
})
export class ProductManagement implements OnInit {
  private readonly productService = inject(ProductService);
  private readonly router = inject(Router);

  readonly products = signal<Product[]>([]);
  readonly isLoading = signal(true);
  readonly loadError = signal('');
  readonly actionError = signal('');
  readonly deletingProductId = signal<string | null>(null);
  readonly pageSize = 6;
  readonly currentPage = signal(1);
  readonly selectedCategory = signal('');
  readonly searchKeyword = signal('');
  readonly categories = computed(() => [...new Set(this.products().map((product) => product.category))]);
  readonly filteredProducts = computed(() => {
    const category = this.selectedCategory();
    const keyword = this.normalizeSearchText(this.searchKeyword().trim());

    return this.products().filter((product) => {
      const matchesCategory = !category || product.category === category;
      const searchableText = this.normalizeSearchText(
        `${product.name} ${product.description} ${product.category} ${this.categoryLabel(product.category)}`,
      );
      return matchesCategory && (!keyword || searchableText.includes(keyword));
    });
  });
  readonly totalPages = computed(() =>
    Math.max(1, Math.ceil(this.filteredProducts().length / this.pageSize)),
  );
  readonly pages = computed(() => Array.from({ length: this.totalPages() }, (_, index) => index + 1));
  readonly paginatedProducts = computed(() => {
    const start = (this.currentPage() - 1) * this.pageSize;
    return this.filteredProducts().slice(start, start + this.pageSize);
  });

  private readonly categoryLabels: Record<string, string> = {
    fruit: 'Fruits',
    legume: 'Légumes',
    epice: 'Épices',
  };

  ngOnInit(): void {
    this.productService.getProduct().subscribe({
      next: (products) => {
        this.products.set(products);
        this.isLoading.set(false);
      },
      error: () => {
        this.loadError.set('Le chargement des produits a échoué. Réessayez.');
        this.isLoading.set(false);
      },
    });
  }

  addProduct(): void {
    this.router.navigate(['/products/add']);
  }

  setCategory(category: string): void {
    this.selectedCategory.set(category);
    this.currentPage.set(1);
  }

  setSearchKeyword(keyword: string): void {
    this.searchKeyword.set(keyword);
    this.currentPage.set(1);
  }

  goToPage(page: number): void {
    if (page >= 1 && page <= this.totalPages()) {
      this.currentPage.set(page);
    }
  }

  categoryLabel(category: string): string {
    return this.categoryLabels[category] ?? category;
  }

  editProduct(product: Product): void {
    this.router.navigate(['/products', product.id, 'edit']);
  }

  isDeleting(product: Product): boolean {
    return this.deletingProductId() === String(product.id);
  }

  deleteProduct(product: Product): void {
    if (!window.confirm(`Supprimer « ${product.name} » ? Cette action est irréversible.`)) {
      return;
    }

    this.actionError.set('');
    this.deletingProductId.set(String(product.id));
    this.productService.deleteProduct(product.id).subscribe({
      next: () => {
        this.products.update((products) =>
          products.filter((item) => String(item.id) !== String(product.id)),
        );
        if (this.currentPage() > this.totalPages()) {
          this.currentPage.set(this.totalPages());
        }
        this.deletingProductId.set(null);
      },
      error: () => {
        this.actionError.set('La suppression du produit a échoué. Réessayez.');
        this.deletingProductId.set(null);
      },
    });
  }

  private normalizeSearchText(value: string): string {
    return value
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase();
  }
}
