import type { Request, Response } from 'express';

// Return a small response used to verify that the backend process is available.
export function getHealth(_request: Request, response: Response) {
  response.json({
    status: 'ok',
    service: 'transylvania-train-backend',
  });
}
