import type { NextFunction, Request, Response } from 'express';
import { AppError } from '../errors/app-error.js';
import * as passengerService from '../services/passenger.service.js';

export async function getPassengers(
  request: Request,
  response: Response,
  next: NextFunction,
) {
  try {
    response.json(
      await passengerService.listPassengers({
        name: readOptionalString(request.query.name),
        email: readOptionalString(request.query.email),
      }),
    );
  } catch (error) {
    next(error);
  }
}

export async function getPassengerById(
  request: Request,
  response: Response,
  next: NextFunction,
) {
  try {
    response.json(
      await passengerService.getPassengerById(
        readRouteParam(request.params.id),
      ),
    );
  } catch (error) {
    next(error);
  }
}

export async function createPassenger(
  request: Request,
  response: Response,
  next: NextFunction,
) {
  try {
    const body = asRecord(request.body);
    const passenger = await passengerService.createPassenger({
      firstName: readRequiredString(body.firstName, 'firstName'),
      lastName: readRequiredString(body.lastName, 'lastName'),
      email: readRequiredString(body.email, 'email'),
    });

    response.status(201).json(passenger);
  } catch (error) {
    next(error);
  }
}

export async function updatePassenger(
  request: Request,
  response: Response,
  next: NextFunction,
) {
  try {
    const body = asRecord(request.body);
    const input: passengerService.UpdatePassengerInput = {};

    if (body.firstName !== undefined) {
      input.firstName = readRequiredString(body.firstName, 'firstName');
    }
    if (body.lastName !== undefined) {
      input.lastName = readRequiredString(body.lastName, 'lastName');
    }
    if (body.email !== undefined) {
      input.email = readRequiredString(body.email, 'email');
    }

    response.json(
      await passengerService.updatePassenger(
        readRouteParam(request.params.id),
        input,
      ),
    );
  } catch (error) {
    next(error);
  }
}

export async function deletePassenger(
  request: Request,
  response: Response,
  next: NextFunction,
) {
  try {
    await passengerService.deletePassenger(readRouteParam(request.params.id));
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
  return value === undefined
    ? undefined
    : readRequiredString(value, 'query parameter');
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
