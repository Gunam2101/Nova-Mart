import type { NextFunction, Request, Response } from 'express';

export class AppError extends Error {
  public readonly statusCode: number;
  public readonly code: string;

  constructor(message: string, statusCode = 500, code = 'INTERNAL_ERROR') {
    super(message);
    this.name = 'AppError';
    this.statusCode = statusCode;
    this.code = code;
  }
}

interface HttpBodyError extends Error {
  status?: number;
  type?: string;
}

function isSqliteError(err: Error): boolean {
  const record = err as Error & { code?: unknown };
  return (
    err.name === 'SqliteError' ||
    (typeof record.code === 'string' && record.code.startsWith('SQLITE_'))
  );
}

/**
 * Centralized Express error-handling middleware.
 * Sends consistent JSON error shapes and never leaks stack traces or DB internals.
 */
export function errorHandler(
  err: Error,
  _req: Request,
  res: Response,
  _next: NextFunction,
): void {
  if (err instanceof AppError) {
    res.status(err.statusCode).json({
      success: false,
      error: {
        message: err.message,
        code: err.code,
      },
    });
    return;
  }

  const bodyErr = err as HttpBodyError;
  if (err instanceof SyntaxError && bodyErr.status === 400) {
    res.status(400).json({
      success: false,
      error: {
        message: 'Invalid JSON request payload.',
        code: 'INVALID_JSON',
      },
    });
    return;
  }

  if (bodyErr.status === 413 || bodyErr.type === 'entity.too.large') {
    res.status(413).json({
      success: false,
      error: {
        message: 'Request payload exceeds the allowed size limit.',
        code: 'PAYLOAD_TOO_LARGE',
      },
    });
    return;
  }

  if (isSqliteError(err)) {
    console.error('[Database Error]', err.message);
    res.status(503).json({
      success: false,
      error: {
        message: 'Database service is temporarily unavailable.',
        code: 'DATABASE_UNAVAILABLE',
      },
    });
    return;
  }

  console.error('[Server Error]', err.message);

  res.status(500).json({
    success: false,
    error: {
      message: 'An unexpected server error occurred.',
      code: 'INTERNAL_ERROR',
    },
  });
}
