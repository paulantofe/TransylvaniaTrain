import { Prisma, ReservationStatus } from '@prisma/client';
import { AppError } from '../errors/app-error.js';
import { prisma } from '../lib/prisma.js';

export type SeatFilters = {
  trainId?: string;
  departureId?: string;
};

export type CreateSeatInput = {
  trainId: string;
  seatNumber: string;
};

export async function listSeats(filters: SeatFilters = {}) {
  let trainId = filters.trainId;

  if (filters.departureId) {
    const departure = await prisma.departure.findUnique({
      where: { id: filters.departureId },
      select: { trainId: true },
    });

    if (!departure) {
      throw new AppError('Departure not found.', 404);
    }
    if (trainId && trainId !== departure.trainId) {
      throw new AppError(
        'Departure does not belong to the selected train.',
        400,
      );
    }

    trainId = departure.trainId;
  }

  const seats = await prisma.seat.findMany({
    where: trainId ? { trainId } : {},
    include: {
      reservations: filters.departureId
        ? {
            where: {
              departureId: filters.departureId,
              status: {
                in: [ReservationStatus.CONFIRMED, ReservationStatus.USED],
              },
            },
            select: { id: true, status: true },
          }
        : false,
    },
    orderBy: { seatNumber: 'asc' },
  });

  return seats.map(({ reservations, ...seat }) => ({
    ...seat,
    ...(filters.departureId
      ? {
          occupied: reservations.length > 0,
          reservationStatus: reservations[0]?.status ?? null,
        }
      : {}),
  }));
}

export async function createSeat(input: CreateSeatInput) {
  const seatNumber = input.seatNumber.trim();
  if (!seatNumber) {
    throw new AppError('Seat number is required.', 400);
  }

  try {
    return await prisma.seat.create({
      data: { trainId: input.trainId, seatNumber },
    });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError) {
      if (error.code === 'P2003') {
        throw new AppError('Train not found.', 404);
      }
      if (error.code === 'P2002') {
        throw new AppError('This train already has that seat number.', 409);
      }
    }

    throw error;
  }
}

export async function updateSeat(id: string, seatNumber: string) {
  const normalizedSeatNumber = seatNumber.trim();
  if (!normalizedSeatNumber) {
    throw new AppError('Seat number is required.', 400);
  }

  try {
    return await prisma.seat.update({
      where: { id },
      data: { seatNumber: normalizedSeatNumber },
    });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError) {
      if (error.code === 'P2025') {
        throw new AppError('Seat not found.', 404);
      }
      if (error.code === 'P2002') {
        throw new AppError('This train already has that seat number.', 409);
      }
    }

    throw error;
  }
}

export async function deleteSeat(id: string) {
  try {
    return await prisma.seat.delete({ where: { id } });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError) {
      if (error.code === 'P2025') {
        throw new AppError('Seat not found.', 404);
      }
      if (error.code === 'P2003') {
        throw new AppError(
          'Seats linked to reservations cannot be deleted.',
          409,
        );
      }
    }

    throw error;
  }
}
