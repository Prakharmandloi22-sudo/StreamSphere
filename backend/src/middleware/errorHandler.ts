import { Request, Response, NextFunction } from 'express';
import { AppError, sendError } from '../utils/response';

export function errorHandler(
  err: any,
  req: Request,
  res: Response,
  next: NextFunction
): void {
  const statusCode = err.statusCode || (err.status ? parseInt(err.status, 10) : 500);
  const code = err.code || (statusCode === 500 ? 'INTERNAL_SERVER_ERROR' : 'REQUEST_ERROR');
  
  if (process.env.NODE_ENV !== 'test' && statusCode >= 500) {
    console.error(`[Unhandled Error] [${res.locals.requestId}]`, err);
  }

  // Never expose raw stack traces in production / to end users
  const message = statusCode === 500 && process.env.NODE_ENV === 'production'
    ? 'An unexpected internal server error occurred'
    : err.message || 'Server error';

  sendError(res, message, statusCode, code, err.details);
}
