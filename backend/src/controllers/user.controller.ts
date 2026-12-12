import type { NextFunction, Request, Response } from 'express';
import { UserRole } from '@prisma/client';
import { AppError } from '../errors/app-error.js';
import * as userService from '../services/user.service.js';

const userRoles = new Set(Object.values(UserRole));

export async function getUsers(
  request: Request,
  response: Response,
  next: NextFunction,
) {
  try {
    const name = readOptionalString(request.query.name);
    const email = readOptionalString(request.query.email);
    const role = readOptionalRole(request.query.role);

    const users = await userService.listUsers({ name, email, role });
    response.json(users);
  } catch (error) {
    next(error);
  }
}

export async function getUserById(
  request: Request,
  response: Response,
  next: NextFunction,
) {
  try {
    const user = await userService.getUserById(
      readRouteParam(request.params.id),
    );
    response.json(user);
  } catch (error) {
    next(error);
  }
}

export async function createUser(
  request: Request,
  response: Response,
  next: NextFunction,
) {
  try {
    const body = asRecord(request.body);
    const user = await userService.createUser({
      firstName: readRequiredString(body.firstName, 'firstName'),
      lastName: readRequiredString(body.lastName, 'lastName'),
      email: readRequiredString(body.email, 'email'),
      password: readRequiredString(body.password, 'password'),
      role: readOptionalRole(body.role),
    });

    response.status(201).json(user);
  } catch (error) {
    next(error);
  }
}

export async function updateUser(
  request: Request,
  response: Response,
  next: NextFunction,
) {
  try {
    const body = asRecord(request.body);
    const input: userService.UpdateUserInput = {};

    if (body.firstName !== undefined) {
      input.firstName = readRequiredString(body.firstName, 'firstName');
    }

    if (body.lastName !== undefined) {
      input.lastName = readRequiredString(body.lastName, 'lastName');
    }

    if (body.email !== undefined) {
      input.email = readRequiredString(body.email, 'email');
    }

    if (body.password !== undefined) {
      input.password = readRequiredString(body.password, 'password');
    }

    if (body.role !== undefined) {
      input.role = readRole(body.role, 'role');
    }

    const user = await userService.updateUser(
      readRouteParam(request.params.id),
      input,
    );
    response.json(user);
  } catch (error) {
    next(error);
  }
}

export async function deleteUser(
  request: Request,
  response: Response,
  next: NextFunction,
) {
  try {
    await userService.deleteUser(readRouteParam(request.params.id));
    response.status(204).send();
  } catch (error) {
    next(error);
  }
}

function asRecord(value: unknown): Record<string, unknown> {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) {
    throw new AppError('Request body must be a JSON object.', 400);
  }

  return value as Record<string, unknown>;
}

function readOptionalString(value: unknown) {
  if (value === undefined) {
    return undefined;
  }

  return readRequiredString(value, 'query parameter');
}

function readRouteParam(value: string | string[]) {
  if (Array.isArray(value)) {
    throw new AppError('Route parameter must be a single value.', 400);
  }

  return readRequiredString(value, 'route parameter');
}

function readRequiredString(value: unknown, field: string) {
  if (typeof value !== 'string' || value.trim().length === 0) {
    throw new AppError(`${field} must be a non-empty string.`, 400);
  }

  return value;
}

function readOptionalRole(value: unknown) {
  if (value === undefined) {
    return undefined;
  }

  return readRole(value, 'role');
}

function readRole(value: unknown, field: string) {
  if (typeof value !== 'string' || !userRoles.has(value as UserRole)) {
    throw new AppError(
      `${field} must be one of: ${Object.values(UserRole).join(', ')}.`,
      400,
    );
  }

  return value as UserRole;
}
