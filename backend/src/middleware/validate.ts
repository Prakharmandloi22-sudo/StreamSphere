import { Request, Response, NextFunction } from 'express';
import { ZodSchema, ZodError } from 'zod';
import { sendError } from '../utils/response';

export function validateBody(schema: ZodSchema<any>) {
  return async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      req.body = await schema.parseAsync(req.body);
      next();
    } catch (error) {
      if (error instanceof ZodError) {
        sendError(res, 'Validation error', 422, 'VALIDATION_ERROR', error.flatten());
        return;
      }
      sendError(res, 'Invalid request payload', 400, 'INVALID_PAYLOAD');
    }
  };
}

export function validateQuery(schema: ZodSchema<any>) {
  return async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      req.query = await schema.parseAsync(req.query);
      next();
    } catch (error) {
      if (error instanceof ZodError) {
        sendError(res, 'Invalid query parameters', 422, 'VALIDATION_ERROR', error.flatten());
        return;
      }
      sendError(res, 'Invalid query parameters', 400, 'INVALID_QUERY');
    }
  };
}
