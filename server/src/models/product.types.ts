export const PRODUCT_CATEGORIES = [
  'Electronics',
  'Home & Living',
  'Fashion',
  'Accessories',
  'Workspace',
] as const;

export type ProductCategory = (typeof PRODUCT_CATEGORIES)[number];

export type ProductSortOption = 'featured' | 'price_asc' | 'price_desc';

export interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  image: string;
  category: ProductCategory;
  rating: number;
  stock: number;
  featured?: boolean;
  trending?: boolean;
  newArrival?: boolean;
  createdAt: string;
  updatedAt?: string;
}

export interface ProductFilterQuery {
  search?: string;
  category?: ProductCategory;
  sort?: ProductSortOption;
}
