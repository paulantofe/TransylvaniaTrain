import type { NextFunction, Request, Response } from 'express';
import { AppError } from '../errors/app-error.js';
import * as seatService from '../services/seat.service.js';

export async function getSeats(
  request: Request,
  response: Response,
  next: NextFunction,
) {
  try {
    response.json(
      await seatService.listSeats({
        trainId: readOptionalString(request.query.trainId),
        departureId: readOptionalString(request.query.departureId),
      }),
    );
  } catch (error) {
    next(error);
  }
}

export async function createSeat(
  request: Request,
  response: Response,
  next: NextFunction,
) {
  try {
    const body = asRecord(request.body);
    const seat = await seatService.createSeat({
      trainId: readRequiredString(body.trainId, 'trainId'),
      seatNumber: readRequiredString(body.seatNumber, 'seatNumber'),
    });

    response.status(201).json(seat);
  } catch (error) {
    next(error);
  }
}

export async function updateSeat(
  request: Request,
  response: Response,
  next: NextFunction,
) {
  try {
    const body = asRecord(request.body);
    response.json(
      await seatService.updateSeat(
        readRouteParam(request.params.id),
        readRequiredString(body.seatNumber, 'seatNumber'),
      ),
    );
  } catch (error) {
    next(error);
  }
}

export async function deleteSeat(
  request: Request,
  response: Response,
  next: NextFunction,
) {
  try {
    await seatService.deleteSeat(readRouteParam(request.params.id));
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
