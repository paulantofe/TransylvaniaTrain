import type { NextFunction, Request, Response } from 'express';
import { TrainStatus } from '@prisma/client';
import * as trainService from '../services/train.service.js';
import { AppError } from '../errors/app-error.js';

const trainStatuses = new Set(Object.values(TrainStatus));

export async function getTrains(
  request: Request,
  response: Response,
  next: NextFunction,
) {
  try {
    const name = readOptionalString(request.query.name);
    const status = readOptionalStatus(request.query.status);

    const trains = await trainService.listTrains({ name, status });
    response.json(trains);
  } catch (error) {
    next(error);
  }
}

export async function getTrainById(
  request: Request,
  response: Response,
  next: NextFunction,
) {
  try {
    const train = await trainService.getTrainById(
      readRouteParam(request.params.id),
    );
    response.json(train);
  } catch (error) {
    next(error);
  }
}

export async function createTrain(
  request: Request,
  response: Response,
  next: NextFunction,
) {
  try {
    const body = asRecord(request.body);
    const train = await trainService.createTrain({
      name: readRequiredString(body.name, 'name'),
      seatNumbers: readRequiredStringArray(body.seatNumbers, 'seatNumbers'),
    });

    response.status(201).json(train);
  } catch (error) {
    next(error);
  }
}

export async function updateTrain(
  request: Request,
  response: Response,
  next: NextFunction,
) {
  try {
    const body = asRecord(request.body);
    const input: trainService.UpdateTrainInput = {};

    if (body.name !== undefined) {
      input.name = readRequiredString(body.name, 'name');
    }

    if (body.status !== undefined) {
      input.status = readStatus(body.status, 'status');
    }

    if (body.seatCount !== undefined) {
      input.seatCount = readPositiveInteger(body.seatCount, 'seatCount');
    }

    const train = await trainService.updateTrain(
      readRouteParam(request.params.id),
      input,
    );
    response.json(train);
  } catch (error) {
    next(error);
  }
}

export async function deactivateTrain(
  request: Request,
  response: Response,
  next: NextFunction,
) {
  try {
    const train = await trainService.deactivateTrain(
      readRouteParam(request.params.id),
    );
    response.json(train);
  } catch (error) {
    next(error);
  }
}

export async function activateTrain(
  request: Request,
  response: Response,
  next: NextFunction,
) {
  try {
    const train = await trainService.activateTrain(
      readRouteParam(request.params.id),
    );
    response.json(train);
  } catch (error) {
    next(error);
  }
}

export async function deleteTrain(
  request: Request,
  response: Response,
  next: NextFunction,
) {
  try {
    await trainService.deleteTrain(readRouteParam(request.params.id));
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

function readRequiredStringArray(value: unknown, field: string) {
  if (!Array.isArray(value) || value.some((item) => typeof item !== 'string')) {
    throw new AppError(`${field} must be an array of strings.`, 400);
  }

  return value;
}

function readPositiveInteger(value: unknown, field: string) {
  if (typeof value !== 'number' || !Number.isInteger(value) || value < 1) {
    throw new AppError(`${field} must be a positive whole number.`, 400);
  }

  return value;
}

function readOptionalStatus(value: unknown) {
  if (value === undefined) {
    return undefined;
  }

  return readStatus(value, 'status');
}

function readStatus(value: unknown, field: string) {
  if (typeof value !== 'string' || !trainStatuses.has(value as TrainStatus)) {
    throw new AppError(
      `${field} must be one of: ${Object.values(TrainStatus).join(', ')}.`,
      400,
    );
  }

  return value as TrainStatus;
}
