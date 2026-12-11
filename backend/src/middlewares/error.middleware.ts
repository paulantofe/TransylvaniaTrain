import type { ErrorRequestHandler } from 'express';
import { AppError } from '../errors/app-error.js';

// Convert unexpected route failures into a consistent JSON error response.
export const errorMiddleware: ErrorRequestHandler = (
  error,
  _request,
  response,
  _next,
) => {
  console.error(error);

  if (error instanceof AppError) {
    response.status(error.statusCode).json({ error: error.message });
    return;
  }

  response.status(500).json({ error: 'Internal server error.' });
};
