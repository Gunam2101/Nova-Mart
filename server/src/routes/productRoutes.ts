import { Router } from 'express';
import { param, query } from 'express-validator';
import {
  getProductByIdController,
  listProductsController,
} from '../controllers/productController.js';
import { validateRequest } from '../middleware/validateRequest.js';
import { PRODUCT_CATEGORIES } from '../models/product.types.js';

export const productRoutes = Router();

const ALLOWED_CATEGORIES = ['All', ...PRODUCT_CATEGORIES];
const ALLOWED_SORTS = ['featured', 'price_asc', 'price_desc'];

productRoutes.get(
  '/',
  [
    query('search')
      .optional()
      .isString()
      .withMessage('Search query must be a string.')
      .trim()
      .isLength({ max: 100 })
      .withMessage('Search query cannot exceed 100 characters.'),
    query('category')
      .optional()
      .isIn(ALLOWED_CATEGORIES)
      .withMessage(`Category must be one of: ${ALLOWED_CATEGORIES.join(', ')}.`),
    query('sort')
      .optional()
      .isIn(ALLOWED_SORTS)
      .withMessage(`Sort must be one of: ${ALLOWED_SORTS.join(', ')}.`),
  ],
  validateRequest,
  listProductsController,
);

productRoutes.get(
  '/:id',
  [
    param('id')
      .trim()
      .notEmpty()
      .withMessage('Product ID is required.')
      .isLength({ min: 2, max: 64 })
      .withMessage('Product ID must be between 2 and 64 characters.')
      .matches(/^[a-zA-Z0-9_-]+$/)
      .withMessage('Product ID contains invalid characters.'),
  ],
  validateRequest,
  getProductByIdController,
);
