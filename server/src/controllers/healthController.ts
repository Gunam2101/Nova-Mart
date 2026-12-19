import type { NextFunction, Request, Response } from 'express';
import { verifyDatabaseConnection } from '../config/database.js';
import { AppError } from '../middleware/errorHandler.js';

/**
 * Returns API and SQLite connectivity status for uptime checks.
 */
export function getHealth(_req: Request, res: Response, next: NextFunction): void {
  try {
    verifyDatabaseConnection();
  } catch {
    next(
      new AppError(
        'Database connection is currently unavailable.',
        503,
        'DATABASE_UNAVAILABLE',
      ),
    );
    return;
  }

  res.status(200).json({
    success: true,
    message: 'NOVA MART API is running smoothly.',
    data: {
      status: 'ok',
      database: 'connected',
      service: 'novamart-api',
      timestamp: new Date().toISOString(),
    },
  });
}
