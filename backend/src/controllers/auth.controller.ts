import type { NextFunction, Request, Response } from 'express';
import { AppError } from '../errors/app-error.js';
import * as authService from '../services/auth.service.js';

export async function login(
  request: Request,
  response: Response,
  next: NextFunction,
) {
  try {
    const body = asRecord(request.body);
    response.json(
      await authService.login(
        readRequiredString(body.email, 'email'),
        readRequiredString(body.password, 'password'),
      ),
    );
  } catch (error) {
    next(error);
  }
}

export async function register(
  request: Request,
  response: Response,
  next: NextFunction,
) {
  try {
    const body = asRecord(request.body);
    const result = await authService.register({
      firstName: readRequiredString(body.firstName, 'firstName'),
      lastName: readRequiredString(body.lastName, 'lastName'),
      email: readRequiredString(body.email, 'email'),
      password: readRequiredString(body.password, 'password'),
    });

    response.status(201).json(result);
  } catch (error) {
    next(error);
  }
}

export function getCurrentUser(
  request: Request,
  response: Response,
  next: NextFunction,
) {
  if (!request.authUser) {
    next(new AppError('Authentication required.', 401));
    return;
  }

  response.json(request.authUser);
}

function asRecord(value: unknown): Record<string, unknown> {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) {
    throw new AppError('Request body must be a JSON object.', 400);
  }

  return value as Record<string, unknown>;
}

function readRequiredString(value: unknown, field: string) {
  if (typeof value !== 'string' || value.trim().length === 0) {
    throw new AppError(`${field} must be a non-empty string.`, 400);
  }

  return value;
}
