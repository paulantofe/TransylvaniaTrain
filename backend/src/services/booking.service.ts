import { DepartureStatus, Prisma, ReservationStatus } from '@prisma/client';
import { randomUUID } from 'node:crypto';
import { AppError } from '../errors/app-error.js';
import { prisma } from '../lib/prisma.js';

export type BookingFilters = {
  userId?: string;
};

export type CreateBookingInput = {
  userId?: string;
  reservations: {
    passengerId: string;
    departureId: string;
    seatId: string;
    expiresAt?: Date;
  }[];
};

const bookingDetails = {
  reservations: {
    include: {
      passenger: true,
      departure: {
        include: {
          train: {
            select: {
              id: true,
              name: true,
            },
          },
        },
      },
      seat: true,
    },
    orderBy: { createdAt: 'asc' as const },
  },
};

export async function listBookings(filters: BookingFilters = {}) {
  return prisma.booking.findMany({
    where: filters.userId ? { userId: filters.userId } : {},
    include: bookingDetails,
    orderBy: { createdAt: 'desc' },
  });
}

export async function getBookingById(id: string) {
  const booking = await prisma.booking.findUnique({
    where: { id },
    include: bookingDetails,
  });

  if (!booking) {
    throw new AppError('Booking not found.', 404);
  }

  return booking;
}

export async function createBooking(input: CreateBookingInput) {
  if (input.reservations.length === 0) {
    throw new AppError('At least one reservation is required.', 400);
  }

  const requestedSeats = input.reservations.map(
    ({ departureId, seatId }) => `${departureId}:${seatId}`,
  );
  if (new Set(requestedSeats).size !== requestedSeats.length) {
    throw new AppError(
      'A seat can only be reserved once per departure.',
      409,
    );
  }

  try {
    return await prisma.$transaction(async (transaction) => {
      if (input.userId) {
        const user = await transaction.user.findUnique({
          where: { id: input.userId },
          select: { id: true },
        });
        if (!user) {
          throw new AppError('User not found.', 404);
        }
      }

      const reservations = [];
      for (const reservation of input.reservations) {
        const [passenger, departure, seat] = await Promise.all([
          transaction.passenger.findUnique({
            where: { id: reservation.passengerId },
            select: { id: true },
          }),
          transaction.departure.findUnique({
            where: { id: reservation.departureId },
            select: {
              id: true,
              trainId: true,
              arrivalTime: true,
              status: true,
            },
          }),
          transaction.seat.findUnique({
            where: { id: reservation.seatId },
            select: { id: true, trainId: true },
          }),
        ]);

        if (!passenger) {
          throw new AppError('Passenger not found.', 404);
        }
        if (!departure) {
          throw new AppError('Departure not found.', 404);
        }
        if (departure.status !== DepartureStatus.SCHEDULED) {
          throw new AppError(
            'Reservations can only be made for scheduled departures.',
            400,
          );
        }
        if (!seat) {
          throw new AppError('Seat not found.', 404);
        }
        if (seat.trainId !== departure.trainId) {
          throw new AppError(
            'The selected seat does not belong to the departure train.',
            400,
          );
        }

        const expiresAt =
          reservation.expiresAt ??
          new Date(departure.arrivalTime.getTime() + 15 * 60 * 1000);
        if (expiresAt <= new Date()) {
          throw new AppError('Reservation expiration must be in the future.', 400);
        }

        reservations.push({
          passenger: { connect: { id: reservation.passengerId } },
          departure: { connect: { id: reservation.departureId } },
          seat: { connect: { id: reservation.seatId } },
          qrToken: randomUUID(),
          expiresAt,
        });
      }

      const data: Prisma.BookingCreateInput = {
        ...(input.userId
          ? { user: { connect: { id: input.userId } } }
          : {}),
        reservations: { create: reservations },
      };

      return transaction.booking.create({
        data,
        include: bookingDetails,
      });
    });
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === 'P2002'
    ) {
      throw new AppError('One or more selected seats are already reserved.', 409);
    }

    throw error;
  }
}

export async function cancelReservation(id: string) {
  try {
    return await prisma.reservation.update({
      where: { id, status: ReservationStatus.CONFIRMED },
      data: { status: ReservationStatus.CANCELLED },
      include: {
        passenger: true,
        departure: true,
        seat: true,
      },
    });
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === 'P2025'
    ) {
      throw new AppError('Confirmed reservation not found.', 404);
    }

    throw error;
  }
}
