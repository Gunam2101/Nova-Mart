import type { Request, Response } from 'express';
import type { ProductCategory, ProductSortOption } from '../models/product.types.js';
import { getProductById, listProducts } from '../services/productService.js';

/**
 * Handles GET /api/products with optional search, category, and sort query filters.
 */
export function listProductsController(req: Request, res: Response): void {
  const search = typeof req.query.search === 'string' ? req.query.search : undefined;
  const rawCategory = typeof req.query.category === 'string' ? req.query.category : undefined;
  const category =
    rawCategory && rawCategory !== 'All' ? (rawCategory as ProductCategory) : undefined;
  const sort = typeof req.query.sort === 'string' ? (req.query.sort as ProductSortOption) : undefined;

  const products = listProducts({ search, category, sort });

  res.status(200).json({
    success: true,
    message: 'Products retrieved successfully.',
    data: {
      count: products.length,
      products,
    },
  });
}

/**
 * Handles GET /api/products/:id and returns a single product record.
 */
export function getProductByIdController(req: Request, res: Response): void {
  const productId = String(req.params.id ?? '');
  const product = getProductById(productId);

  res.status(200).json({
    success: true,
    message: 'Product retrieved successfully.',
    data: {
      product,
    },
  });
}
