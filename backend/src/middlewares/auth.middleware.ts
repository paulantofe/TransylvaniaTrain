import type { NextFunction, Request, RequestHandler, Response } from 'express';
import { UserRole } from '@prisma/client';
import { AppError } from '../errors/app-error.js';
import { authenticateToken } from '../services/auth.service.js';

export async function authenticate(
  request: Request,
  _response: Response,
  next: NextFunction,
) {
  try {
    request.authUser = await authenticateToken(readBearerToken(request));
    next();
  } catch (error) {
    next(error);
  }
}

export async function authenticateOptional(
  request: Request,
  _response: Response,
  next: NextFunction,
) {
  try {
    const header = request.get('authorization');
    if (header) {
      request.authUser = await authenticateToken(readBearerToken(request));
    }
    next();
  } catch (error) {
    next(error);
  }
}

export const requireAdmin: RequestHandler = (request, _response, next) => {
  if (!request.authUser) {
    next(new AppError('Authentication required.', 401));
    return;
  }
  if (request.authUser.role !== UserRole.ADMIN) {
    next(new AppError('Administrator access required.', 403));
    return;
  }

  next();
};

function readBearerToken(request: Request) {
  const authorization = request.get('authorization');
  if (!authorization?.startsWith('Bearer ')) {
    throw new AppError('A Bearer authentication token is required.', 401);
  }

  const token = authorization.slice('Bearer '.length).trim();
  if (!token) {
    throw new AppError('A Bearer authentication token is required.', 401);
  }

  return token;
}
