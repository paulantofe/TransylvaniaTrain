import { UserRole } from '@prisma/client';
import type { NextFunction, Request, Response } from 'express';
import { AppError } from '../errors/app-error.js';
import * as reservationService from '../services/reservation.service.js';

export async function getReservationById(
  request: Request,
  response: Response,
  next: NextFunction,
) {
  try {
    const reservation = await reservationService.getReservationById(
      readRouteParam(request.params.id),
    );
    assertReservationOwner(request, reservation.booking.userId);
    response.json(reservation);
  } catch (error) {
    next(error);
  }
}

export async function getReservationQr(
  request: Request,
  response: Response,
  next: NextFunction,
) {
  try {
    const reservation = await reservationService.getReservationById(
      readRouteParam(request.params.id),
    );
    assertReservationOwner(request, reservation.booking.userId);
    const svg = await reservationService.getReservationQrSvg(reservation.id);

    response.type('image/svg+xml').send(svg);
  } catch (error) {
    next(error);
  }
}

export async function getReservationQrByToken(
  request: Request,
  response: Response,
  next: NextFunction,
) {
  try {
    const body = asRecord(request.body);
    const svg = await reservationService.getReservationQrSvgByToken(
      readRequiredString(body.qrToken, 'qrToken'),
    );

    response.type('image/svg+xml').send(svg);
  } catch (error) {
    next(error);
  }
}

export async function cancelReservation(
  request: Request,
  response: Response,
  next: NextFunction,
) {
  try {
    const id = readRouteParam(request.params.id);
    const current = await reservationService.getReservationById(id);
    assertReservationOwner(request, current.booking.userId);
    response.json(await reservationService.cancelReservation(id));
  } catch (error) {
    next(error);
  }
}

export async function validateReservation(
  request: Request,
  response: Response,
  next: NextFunction,
) {
  try {
    const body = asRecord(request.body);
    response.json(
      await reservationService.validateReservationQr(
        readRequiredString(body.qrToken, 'qrToken'),
      ),
    );
  } catch (error) {
    next(error);
  }
}

function assertReservationOwner(request: Request, userId: string | null) {
  if (
    request.authUser &&
    (request.authUser.role === UserRole.ADMIN || request.authUser.id === userId)
  ) {
    return;
  }

  throw new AppError('You cannot access this reservation.', 403);
}

function asRecord(value: unknown): Record<string, unknown> {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) {
    throw new AppError('Request body must be a JSON object.', 400);
  }

  return value as Record<string, unknown>;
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
