import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Product } from '../models/products';

@Injectable({ providedIn: 'root' })
export class ProductService {
  private http = inject(HttpClient);
  private apiUrl = 'http://localhost:3000/products';
  getProduct() {
    return this.http.get<Product[]>(this.apiUrl);
  }

  getProductById(id: number | string) {
    return this.http.get<Product>(`${this.apiUrl}/${id}`);
  }

  addProduct(product: Omit<Product, 'id'>) {
    return this.http.post<Product>(this.apiUrl, product);
  }

  updateProduct(id: number | string, product: Omit<Product, 'id'>) {
    return this.http.put<Product>(`${this.apiUrl}/${id}`, product);
  }

  deleteProduct(id: number | string) {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }
}
