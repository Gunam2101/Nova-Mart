import type { NextFunction, Request, Response } from 'express';
import { validationResult } from 'express-validator';

/**
 * Collects express-validator validation errors and responds with HTTP 400 if any exist.
 */
export function validateRequest(req: Request, res: Response, next: NextFunction): void {
  const result = validationResult(req);

  if (result.isEmpty()) {
    next();
    return;
  }

  const details = result.array().map((issue) => ({
    field: 'path' in issue ? issue.path : 'unknown',
    message: String(issue.msg),
  }));

  res.status(400).json({
    success: false,
    error: {
      message: 'Request validation failed.',
      code: 'VALIDATION_ERROR',
      details,
    },
  });
}
