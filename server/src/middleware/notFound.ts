import type { Request, Response } from 'express';

/**
 * Handles requests to undefined API routes with a standardized HTTP 404 response.
 */
export function notFoundHandler(req: Request, res: Response): void {
  res.status(404).json({
    success: false,
    error: {
      message: `Route not found: ${req.method} ${req.originalUrl}`,
      code: 'ROUTE_NOT_FOUND',
    },
  });
}
