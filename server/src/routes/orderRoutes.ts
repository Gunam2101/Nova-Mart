import { Router } from 'express';
import { body, header, param } from 'express-validator';
import {
  createOrderController,
  getOrderByIdController,
} from '../controllers/orderController.js';
import { validateRequest } from '../middleware/validateRequest.js';

export const orderRoutes = Router();

orderRoutes.post(
  '/',
  [
    header('Idempotency-Key')
      .optional()
      .isString()
      .trim()
      .matches(/^[a-zA-Z0-9_-]{8,64}$/)
      .withMessage('Idempotency-Key must be 8–64 alphanumeric, dash, or underscore characters.'),
    body('customer')
      .isObject({ strict: true })
      .withMessage('Customer details must be a valid object.'),
    body('customer.name')
      .isString()
      .trim()
      .isLength({ min: 2, max: 100 })
      .withMessage('Full name must be between 2 and 100 characters.'),
    body('customer.email')
      .isString()
      .trim()
      .isEmail()
      .withMessage('A valid email address is required.'),
    body('customer.phone')
      .isString()
      .trim()
      .custom((value: string) => {
        const normalized = value.replace(/\s+/g, '');
        return /^(?:\+91[\s-]?)?[6-9]\d{9}$/.test(normalized);
      })
      .withMessage('Enter a valid 10-digit Indian mobile number.'),
    body('customer.address')
      .isString()
      .trim()
      .isLength({ min: 8, max: 300 })
      .withMessage('Delivery address must be at least 8 characters.'),
    body('customer.city')
      .isString()
      .trim()
      .isLength({ min: 2, max: 100 })
      .withMessage('City is required.'),
    body('customer.state')
      .isString()
      .trim()
      .isLength({ min: 2, max: 100 })
      .withMessage('State is required.'),
    body('customer.pincode')
      .isString()
      .trim()
      .matches(/^[1-9]\d{5}$/)
      .withMessage('Enter a valid 6-digit Indian pincode.'),
    body('items')
      .isArray({ min: 1, max: 50 })
      .withMessage('Order must contain at least one item.'),
    body('items.*.productId')
      .isString()
      .trim()
      .matches(/^[a-zA-Z0-9_-]{2,64}$/)
      .withMessage('Each item must specify a valid productId.'),
    body('items.*.quantity')
      .custom((value: unknown) => typeof value === 'number' && Number.isInteger(value) && value >= 1 && value <= 100)
      .withMessage('Each item quantity must be an integer between 1 and 100.'),
  ],
  validateRequest,
  createOrderController,
);

orderRoutes.get(
  '/:id',
  [
    param('id')
      .trim()
      .notEmpty()
      .withMessage('Order ID is required.')
      .matches(/^[a-zA-Z0-9_-]{4,64}$/)
      .withMessage('Invalid order ID format.'),
  ],
  validateRequest,
  getOrderByIdController,
);
