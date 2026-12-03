import { provideHttpClient } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import { ProductService } from './products';

describe('ProductService', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient()],
    });
  });

  it('should create', () => {
    const service = TestBed.inject(ProductService);

    expect(service).toBeTruthy();
  });
});