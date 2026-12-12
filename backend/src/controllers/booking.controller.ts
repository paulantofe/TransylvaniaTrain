import type { NextFunction, Request, Response } from 'express';
import { AppError } from '../errors/app-error.js';
import * as bookingService from '../services/booking.service.js';

export async function getBookings(
  request: Request,
  response: Response,
  next: NextFunction,
) {
  try {
    const userId = readOptionalString(request.query.userId);
    const bookings = await bookingService.listBookings({ userId });
    response.json(bookings);
  } catch (error) {
    next(error);
  }
}

export async function getBookingById(
  request: Request,
  response: Response,
  next: NextFunction,
) {
  try {
    const booking = await bookingService.getBookingById(
      readRouteParam(request.params.id),
    );
    response.json(booking);
  } catch (error) {
    next(error);
  }
}

export async function createBooking(
  request: Request,
  response: Response,
  next: NextFunction,
) {
  try {
    const body = asRecord(request.body);
    const reservations = readReservations(body.reservations);
    const booking = await bookingService.createBooking({
      userId: readOptionalString(body.userId),
      reservations,
    });

    response.status(201).json(booking);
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
    const reservation = await bookingService.cancelReservation(
      readRouteParam(request.params.id),
    );
    response.json(reservation);
  } catch (error) {
    next(error);
  }
}

function readReservations(value: unknown): bookingService.CreateBookingInput['reservations'] {
  if (!Array.isArray(value) || value.length === 0) {
    throw new AppError('reservations must be a non-empty array.', 400);
  }

  return value.map((item) => {
    const reservation = asRecord(item);
    return {
      passengerId: readRequiredString(reservation.passengerId, 'passengerId'),
      departureId: readRequiredString(reservation.departureId, 'departureId'),
      seatId: readRequiredString(reservation.seatId, 'seatId'),
      expiresAt:
        reservation.expiresAt === undefined
          ? undefined
          : readRequiredDate(reservation.expiresAt, 'expiresAt'),
    };
  });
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

  return readRequiredString(value, 'string value');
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

function readRequiredDate(value: unknown, field: string) {
  if (typeof value !== 'string' || Number.isNaN(Date.parse(value))) {
    throw new AppError(`${field} must be a valid ISO date.`, 400);
  }

  return new Date(value);
}
