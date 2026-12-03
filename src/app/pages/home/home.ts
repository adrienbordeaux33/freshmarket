import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { Product } from '../../models/products';
import { ProductService } from '../../services/products';
import { ProductDetails } from '../../components/product-details/product-details';
import { AuthService } from '../../services/auth';
import { FormsModule } from '@angular/forms';

type PriceSort = 'none' | 'ascending' | 'descending';

@Component({
  imports: [FormsModule, ProductDetails],
  selector: 'app-home',
  styleUrl: './home.scss',
  templateUrl: './home.html',
})
export class Home implements OnInit {
  private productService = inject(ProductService);
  authService = inject(AuthService);

  readonly pageSize = 6;

  products = signal<Product[]>([]);
  isLoading = signal(true);
  loadError = signal('');
  selectedProduct = signal<Product | null>(null);
  editMode = signal(false);
  selectedCategory = signal<string>('');
  currentPage = signal(1);
  searchKeyword = signal('');
  priceSort = signal<PriceSort>('none');

  categories = computed(() => [...new Set(this.products().map((p) => p.category))]);

  filteredProducts = computed(() => {
    const category = this.selectedCategory();
    const keyword = this.normalizeSearchText(this.searchKeyword().trim());
    const products = this.products().filter((product) => {
      const matchesCategory = !category || product.category === category;
      const searchableText = this.normalizeSearchText(
        `${product.name} ${product.description} ${product.category} ${this.categoryLabel(product.category)}`,
      );
      return matchesCategory && (!keyword || searchableText.includes(keyword));
    });

    if (this.priceSort() === 'ascending') {
      products.sort((left, right) => left.price - right.price);
    } else if (this.priceSort() === 'descending') {
      products.sort((left, right) => right.price - left.price);
    }

    return products;
  });

  private readonly categoryLabels: Record<string, string> = {
    fruit: 'Fruits',
    legume: 'Légumes',
    epice: 'Épices',
  };

  categoryLabel(category: string): string {
    return this.categoryLabels[category] ?? category;
  }

  totalPages = computed(() =>
    Math.max(1, Math.ceil(this.filteredProducts().length / this.pageSize)),
  );

  pages = computed(() => Array.from({ length: this.totalPages() }, (_, i) => i + 1));

  paginatedProducts = computed(() => {
    const start = (this.currentPage() - 1) * this.pageSize;
    return this.filteredProducts().slice(start, start + this.pageSize);
  });

  ngOnInit() {
    this.isLoading.set(true);
    this.loadError.set('');
    this.productService.getProduct().subscribe({
      next: (data) => {
        this.products.set(data);
        this.isLoading.set(false);
      },
      error: () => {
        this.loadError.set('Le chargement des produits a échoué. Réessayez.');
        this.isLoading.set(false);
      },
    });
  }

  setCategory(category: string) {
    this.selectedCategory.set(category);
    this.currentPage.set(1);
  }

  setSearchKeyword(keyword: string) {
    this.searchKeyword.set(keyword);
    this.currentPage.set(1);
  }

  setPriceSort(sort: PriceSort) {
    this.priceSort.set(sort);
    this.currentPage.set(1);
  }

  goToPage(page: number) {
    if (page >= 1 && page <= this.totalPages()) {
      this.currentPage.set(page);
    }
  }

  showDetails(product: Product) {
    this.selectedProduct.set(product);
    this.editMode.set(false);
  }

  manageProduct(product: Product) {
    this.selectedProduct.set(product);
    this.editMode.set(true);
  }

  handleProductSaved(updatedProduct: Product) {
    this.products.update((products) =>
      products.map((product) =>
        String(product.id) === String(updatedProduct.id) ? updatedProduct : product,
      ),
    );
    this.closeDetails();
  }

  handleProductDeleted(id: number | string) {
    this.products.update((products) =>
      products.filter((product) => String(product.id) !== String(id)),
    );
    if (this.currentPage() > this.totalPages()) {
      this.currentPage.set(this.totalPages());
    }
  }

  closeDetails() {
    this.selectedProduct.set(null);
    this.editMode.set(false);
  }

  private normalizeSearchText(value: string): string {
    return value
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase();
  }
}
