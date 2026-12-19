import { Router } from 'express';
import { healthRoutes } from './healthRoutes.js';
import { orderRoutes } from './orderRoutes.js';
import { productRoutes } from './productRoutes.js';

export const apiRouter = Router();

apiRouter.use('/health', healthRoutes);
apiRouter.use('/products', productRoutes);
apiRouter.use('/orders', orderRoutes);
