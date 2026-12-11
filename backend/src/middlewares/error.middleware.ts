import type { ErrorRequestHandler } from 'express';

// Convert unexpected route failures into a consistent JSON error response.
export const errorMiddleware: ErrorRequestHandler = (
  error,
  _request,
  response,
  _next,
) => {
  console.error(error);
  response.status(500).json({ error: 'Internal server error.' });
};
