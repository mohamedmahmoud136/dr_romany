import { Request, Response, NextFunction } from 'express';
import { ZodError } from 'zod';

export const errorHandler = (err: any, req: Request, res: Response, next: NextFunction): void => {
  console.error(err);

  if (err instanceof ZodError) {
    res.status(400).json({ 
      error: 'Validation failed', 
      details: err.errors 
    });
    return;
  }

  if (err?.type === 'entity.parse.failed') {
    res.status(400).json({ error: 'Invalid JSON request body' });
    return;
  }

  if (typeof err?.status === 'number' && err.status >= 400 && err.status < 500) {
    res.status(err.status).json({ error: err.message || 'Request failed' });
    return;
  }

  res.status(500).json({ error: 'Internal Server Error' });
};
