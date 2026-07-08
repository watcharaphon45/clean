import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { API_ROUTES } from '../../core/constants/api.constants';

/** Product as returned by `GET /api/products` (camelCase JSON from the .NET backend). */
export interface ProductDto {
  id: string;
  name: string;
  category: string;
  price: number;
  stock: number;
}

/**
 * Backend access for the Products feature. Components inject this service —
 * they never touch HttpClient directly.
 */
@Injectable({ providedIn: 'root' })
export class ProductsService {
  private readonly http = inject(HttpClient);

  getProducts() {
    return this.http.get<ProductDto[]>(API_ROUTES.PRODUCTS);
  }
}
