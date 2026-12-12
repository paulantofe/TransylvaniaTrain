import type { NextFunction, Request, Response } from 'express';
import { DepartureStatus } from '@prisma/client';
import { AppError } from '../errors/app-error.js';
import * as departureService from '../services/departure.service.js';

const departureStatuses = new Set(Object.values(DepartureStatus));

export async function getDepartures(
  request: Request,
  response: Response,
  next: NextFunction,
) {
  try {
    const departures = await departureService.listDepartures({
      trainId: readOptionalString(request.query.trainId),
      status: readOptionalStatus(request.query.status),
      from: readOptionalDate(request.query.from, 'from'),
      to: readOptionalDate(request.query.to, 'to'),
    });

    response.json(departures);
  } catch (error) {
    next(error);
  }
}

export async function getDepartureById(
  request: Request,
  response: Response,
  next: NextFunction,
) {
  try {
    const departure = await departureService.getDepartureById(
      readRouteParam(request.params.id),
    );
    response.json(departure);
  } catch (error) {
    next(error);
  }
}

export async function createDeparture(
  request: Request,
  response: Response,
  next: NextFunction,
) {
  try {
    const body = asRecord(request.body);
    const departure = await departureService.createDeparture({
      trainId: readRequiredString(body.trainId, 'trainId'),
      departureTime: readRequiredDate(body.departureTime, 'departureTime'),
      arrivalTime: readRequiredDate(body.arrivalTime, 'arrivalTime'),
    });

    response.status(201).json(departure);
  } catch (error) {
    next(error);
  }
}

export async function updateDeparture(
  request: Request,
  response: Response,
  next: NextFunction,
) {
  try {
    const body = asRecord(request.body);
    const input: departureService.UpdateDepartureInput = {};

    if (body.departureTime !== undefined) {
      input.departureTime = readRequiredDate(
        body.departureTime,
        'departureTime',
      );
    }

    if (body.arrivalTime !== undefined) {
      input.arrivalTime = readRequiredDate(body.arrivalTime, 'arrivalTime');
    }

    if (body.status !== undefined) {
      input.status = readStatus(body.status, 'status');
    }

    const departure = await departureService.updateDeparture(
      readRouteParam(request.params.id),
      input,
    );
    response.json(departure);
  } catch (error) {
    next(error);
  }
}

export async function deleteDeparture(
  request: Request,
  response: Response,
  next: NextFunction,
) {
  try {
    await departureService.deleteDeparture(readRouteParam(request.params.id));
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

function readOptionalDate(value: unknown, field: string) {
  if (value === undefined) {
    return undefined;
  }

  return readRequiredDate(value, field);
}

function readRequiredDate(value: unknown, field: string) {
  if (typeof value !== 'string' || Number.isNaN(Date.parse(value))) {
    throw new AppError(`${field} must be a valid ISO date.`, 400);
  }

  return new Date(value);
}

function readOptionalStatus(value: unknown) {
  if (value === undefined) {
    return undefined;
  }

  return readStatus(value, 'status');
}

function readStatus(value: unknown, field: string) {
  if (
    typeof value !== 'string' ||
    !departureStatuses.has(value as DepartureStatus)
  ) {
    throw new AppError(
      `${field} must be one of: ${Object.values(DepartureStatus).join(', ')}.`,
      400,
    );
  }

  return value as DepartureStatus;
}
