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
    throw new AppError('A seat can only be reserved once per departure.', 409);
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
          throw new AppError(
            'Reservation expiration must be in the future.',
            400,
          );
        }

        reservations.push({
          passengerId: reservation.passengerId,
          departureId: reservation.departureId,
          seatId: reservation.seatId,
          qrToken: randomUUID(),
          expiresAt,
        });
      }

      const booking = await transaction.booking.create({
        data: {
          ...(input.userId ? { user: { connect: { id: input.userId } } } : {}),
        },
      });

      for (const reservation of reservations) {
        const existing = await transaction.reservation.findUnique({
          where: {
            departureId_seatId: {
              departureId: reservation.departureId,
              seatId: reservation.seatId,
            },
          },
          select: { id: true, status: true },
        });

        if (
          existing &&
          (existing.status === ReservationStatus.CONFIRMED ||
            existing.status === ReservationStatus.USED)
        ) {
          throw new AppError(
            'One or more selected seats are already reserved.',
            409,
          );
        }

        if (existing) {
          await transaction.reservation.update({
            where: { id: existing.id },
            data: {
              bookingId: booking.id,
              passengerId: reservation.passengerId,
              qrToken: reservation.qrToken,
              expiresAt: reservation.expiresAt,
              status: ReservationStatus.CONFIRMED,
              usedAt: null,
            },
          });
        } else {
          await transaction.reservation.create({
            data: { ...reservation, bookingId: booking.id },
          });
        }
      }

      return transaction.booking.findUniqueOrThrow({
        where: { id: booking.id },
        include: bookingDetails,
      });
    });
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      (error.code === 'P2002' || error.code === 'P2034')
    ) {
      throw new AppError(
        'One or more selected seats are already reserved.',
        409,
      );
    }

    throw error;
  }
}
